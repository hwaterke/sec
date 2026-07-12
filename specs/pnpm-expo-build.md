# pnpm + Expo: why `babel-preset-expo` and `@babel/plugin-transform-react-jsx` are direct devDependencies

## TL;DR

`package.json` lists two devDependencies that look redundant — both are already
transitive dependencies of `expo` / `nativewind`:

```json
"@babel/plugin-transform-react-jsx": "^7.29.7",
"babel-preset-expo": "~57.0.2",
```

**Do not remove them.** Without them, EAS iOS builds
(`eas build --platform ios --local` and cloud builds alike) fail during the
Xcode phases with the misleading error:

```
❌ Metro encountered an error:
Cannot read properties of undefined (reading 'transformFile')
```

Dev workflows (`expo start`, `npx expo export`) keep working, so the breakage is
invisible until a build runs. Added 2026-07-11 after the SDK 57 / pnpm migration
broke `eas build --local`.

## Root cause

Since the migration from npm to pnpm (commit `7cc687e`), `node_modules` uses
pnpm's default **isolated** layout: the root `node_modules/` only contains
symlinks for _direct_ dependencies; everything transitive lives in the hidden
store `node_modules/.pnpm/`.

Babel resolves presets/plugins that are written as **strings** relative to the
project root. Two strings in our Babel setup name packages that were not direct
dependencies:

- `babel.config.js` → `presets: [['babel-preset-expo', ...]]`
- nativewind's preset (`nativewind/babel` → `react-native-css-interop/babel`) →
  `plugins: ['@babel/plugin-transform-react-jsx', ...]`

Under npm's hoisted layout both packages sat in the root `node_modules`, so this
was never a problem. Under pnpm isolation the resolution fails — but only in the
code path the Xcode build phases use:

- Xcode invokes `node` directly (no `npx`), for both the
  `[CP-User] Generate updates resources for expo-updates` phase and the
  `Bundle React Native code and images` phase.
- Expo SDK 57's Metro config enables `transformer.unstable_workerThreads`, so
  transforms run in worker threads, where
  `require.resolve(name, {paths: [projectRoot]})` finds nothing beyond
  root-level symlinks.

When invoked via `npx expo ...` the resolution happens to succeed, which is why
local dev never surfaces the issue.

The error message is misleading because Metro's `Bundler` swallows the real
exception: it logs
`Failed to construct transformer: Error: Cannot find module 'babel-preset-expo'`
to stderr (buried in the raw xcodebuild log, which fastlane doesn't surface),
leaves its transformer `undefined`, and later crashes with the `transformFile`
message that EAS shows.

## When to update these deps

- **`babel-preset-expo`**: versioned in lockstep with the Expo SDK (SDK 57 →
  `~57.0.2`). Bump it together with every SDK upgrade —
  `npx expo install babel-preset-expo` picks the matching version.
- **`@babel/plugin-transform-react-jsx`**: must stay on the **`^7` line**,
  matching `@babel/core` 7.x used by the toolchain. A bare
  `pnpm add -D @babel/plugin-transform-react-jsx` grabs v8 (the Babel 8 line,
  which peers with `@babel/core` ^8) — pin `^7.x` explicitly. Revisit if the
  React Native / Expo toolchain moves to Babel 8, or drop it entirely if
  nativewind stops naming the plugin as a string (check
  `node_modules/react-native-css-interop/babel.js` after upgrades).

## If this ever resurfaces

Any `Cannot find module '<babel-something>'` (or the `transformFile` error) that
appears **only in EAS builds**:

1. Get the real error. Locally, the fastest repro (~30 s, no full build) is the
   expo-updates manifest step:

   ```sh
   node node_modules/expo-updates/utils/build/createUpdatesResources.js \
     ios "$PWD" /tmp/manifest-out all
   ```

   Or keep the EAS working dir and read the raw Xcode log:

   ```sh
   EAS_LOCAL_BUILD_SKIP_CLEANUP=1 npx eas-cli build -p ios --profile preview --local
   grep -A5 "Failed to construct transformer" <workingdir>/logs/*.log
   ```

2. Add the missing package as a direct devDependency (this is also what Babel's
   own error text recommends).

3. Nuclear option if the whack-a-mole doesn't converge: add
   `node-linker=hoisted` to `.npmrc` for an npm-style flat `node_modules`. Costs
   pnpm's isolation guarantees, so prefer explicit deps first.
