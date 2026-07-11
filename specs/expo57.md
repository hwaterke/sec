# Upgrade Expo SDK 55 → 57

## Context

The app is on Expo SDK 55 (`expo ^55.0.23`, RN 0.83, React 19.2). The latest
stable SDK is **57** (`expo ~57.0.4`, RN 0.86, React 19.2 — verified via the
Expo versions API; `57.0.4` is the npm `latest` tag, not a preview). The jump
crosses SDK 56, which has two breaking changes that affect this codebase:

1. **expo-router no longer re-exports `@react-navigation/*`** — app code must
   not import from those packages.
2. **`expo-file-system` `File.copy()`/`move()` became async.**

SDK 57 itself is a non-breaking upgrade from 56. The project uses CNG (no
`ios/`/`android/` dirs), so no prebuild/pod steps apply.

## Findings from exploration

- `@react-navigation/*` imports exist in 5 files, but two of them
  (`src/modules/exercises/types.ts`, `src/modules/history/types.ts`) are **dead
  code — nothing imports them**.
- In expo-router 57, `ThemeProvider`, `DefaultTheme`, and `useFocusEffect` are
  exported **directly from `expo-router`**; the `expo-router/react-navigation`
  shim exports are marked `@deprecated`, so we import from `expo-router` instead
  of using the codemod's target.
- `expo-router/unstable-native-tabs` still exists in 57 with the same
  `NativeTabs.Trigger.Label/Icon` API — `src/app/(tabs)/_layout.tsx` needs **no
  change**.
- `src/database/database-service.ts:30` calls `sourceFile.copy(destFile)`
  synchronously inside an async function — needs `await` after the upgrade.
- `package.json` has `overrides: {"expo-sqlite": "~55.0.15"}` (dedupes
  transitive `expo-sqlite` peer ranges like `>=14.0.0` from
  drizzle/drizzle-studio) — must be bumped to the SDK 57 version.
- `expo-constants` is in dependencies but unused in `src/` (implicit via expo).
  `babel-preset-expo` is also implicit via expo.
- No `expo.install.exclude`, no `patches/` dir, no `sdkVersion` in app.json,
  React Compiler already enabled. `node_modules` is currently not installed.

## Steps

### 1. Upgrade dependencies

```bash
npx expo install expo@^57.0.0 --fix
```

This bumps `expo`, all `expo-*` packages, `react-native` (0.86),
`@expo/metro-runtime`,
`react-native-reanimated`/`worklets`/`safe-area-context`/`screens`, and
`@types/react` to SDK 57-compatible versions.

Then in [package.json](package.json):

- Update `overrides["expo-sqlite"]` to the same `~57.x` version `expo install`
  picked for the direct `expo-sqlite` dependency.
- Remove `@react-navigation/native` from dependencies (after step 2).
- Remove implicit packages: `expo-constants` (unused in src) and
  `babel-preset-expo` from devDependencies (provided by `expo`;
  `babel.config.js` still resolves it).

### 2. Migrate `@react-navigation/*` imports (SDK 56 breaking change)

Import directly from `expo-router` (the `expo-router/react-navigation` codemod
targets are deprecated shims):

- [src/app/_layout.tsx:2](src/app/_layout.tsx:2) — `ThemeProvider` from
  `expo-router`
- [src/theming/theme.ts:1](src/theming/theme.ts:1) — `DefaultTheme` from
  `expo-router`
- [src/hooks/useExercise.ts:1](src/hooks/useExercise.ts:1) — `useFocusEffect`
  from `expo-router`
- **Delete** dead files
  [src/modules/exercises/types.ts](src/modules/exercises/types.ts) and
  [src/modules/history/types.ts](src/modules/history/types.ts) (unused legacy
  react-navigation param-list types)

### 3. Fix expo-file-system async change (SDK 56 breaking change)

- [src/database/database-service.ts:30](src/database/database-service.ts:30) —
  `await sourceFile.copy(destFile)`. Let typecheck flag whether
  `create()`/`delete()`/`exists` also changed signatures and adjust similarly.

### 4. Reinstall clean and verify

```bash
rm -rf node_modules .expo
npm install
npx expo-doctor
npm run typecheck
npm run lint
npx expo export -p ios --clear   # verifies the bundle builds
```

Fix anything expo-doctor or typecheck surfaces (e.g., remaining version
mismatches, changed expo-file-system signatures).

## Explicitly out of scope

- NativeWind v5 / Tailwind v4 migration (current nativewind v4 + tailwind v3
  remains supported; `^4.1.23` resolves to 4.2.6)
- Hermes v1 opt-in (known 25–30% memory regression with reanimated in 56/57)
- Native tabs API changes (none needed)

## Progress

### 2026-07-11 — Step 1 done (dependencies upgraded)

- `expo install expo@^57.0.0 --fix` + fresh install (deleted stale
  `package-lock.json` — see Gotchas). All packages SDK 57-aligned;
  `npx expo install --check` reports "Dependencies are up to date".
- `overrides["expo-sqlite"]` bumped to `~57.0.0`; removed `expo-constants` and
  `babel-preset-expo` (implicit via `expo`); TypeScript bumped to `~6.0.3` (SDK
  57 expectation).
- **Added `react-dom@19.2.3`** (matches SDK 57 template) — required to resolve
  an npm peer conflict (see Gotchas).
- **Added `@expo/vector-icons@^15.0.2`** explicitly — SDK 56 removed it from
  `expo`'s dependencies and two files import `Ionicons` from it (not in the
  original plan; discovered via typecheck).
- Pulled forward from step 2: deleted dead
  `src/modules/{exercises,history}/types.ts` — their
  `@react-navigation/native-stack` import stopped resolving after the upgrade,
  and typecheck couldn't pass otherwise.
- Verification: typecheck clean for all `src/` code. Remaining `tools/*.ts`
  errors are pre-existing (untracked scratch scripts importing `@libsql/client`,
  never a project dependency) and fail identically on master.
- Remaining in step 2: migrate the 3 live `@react-navigation/native` imports and
  drop the package from `package.json`.

### 2026-07-11 — Step 2 done (react-navigation imports migrated)

- `ThemeProvider` (`src/app/_layout.tsx`), `DefaultTheme`
  (`src/theming/theme.ts`), and `useFocusEffect` (`src/hooks/useExercise.ts`)
  now import from `expo-router` directly.
- Removed `@react-navigation/native` from `package.json`; lockfile updated.
- Verification: zero `@react-navigation` references left in `src/`; typecheck
  clean for `src/` (only the pre-existing `tools/` errors remain).

### 2026-07-11 — Step 3 done (expo-file-system async copy)

- `await sourceFile.copy(destFile)` in `src/database/database-service.ts`.
- Confirmed against expo-file-system 57 types: only `copy()`/`move()` became
  async (`Promise<void>`); `create()`, `delete()`, and `exists` are unchanged —
  no other call sites need fixes.
- Verification: typecheck clean for `src/`.

### 2026-07-11 — Step 4 done (clean reinstall + full verification)

- Clean reinstall, then fixed two expo-doctor failures:
  - Top-level `splash` key is no longer valid in the SDK 57 app.json schema —
    moved into the `expo-splash-screen` config plugin.
  - Re-added `expo-constants` (peer of expo-router 57 — the "implicit package"
    removal from step 1 was wrong for SDK 57) and added `expo-font` (peer of the
    now-explicit `@expo/vector-icons`; also registered as config plugin).
- Fixed 11 lint errors surfaced by the floated toolchain (typescript-eslint
  8.43→8.63, TS 5.9→6.0) and by SDK 57 type changes (`File.delete()` is sync
  `void` — removed a stray `await`/`async` around `resetDatabase`). Async
  `onPress` handlers wrapped in the repo's `void innerFn()` idiom;
  `${String(error)}` in error templates. Added generated `src/database/drizzle`
  to `.eslintignore` (drizzle-kit regenerates it).
- Verification: expo-doctor 20/20, typecheck clean (`src/`), lint clean,
  `npx expo export -p ios --clear` bundles successfully (5.8MB hbc).
- Not done: simulator smoke test (spec item 5) — requires a native dev build
  (`expo run:ios`); left as manual follow-up.

## Gotchas

- **Stale lockfile breaks the SDK 57 npm resolution.** With the old SDK 55
  `package-lock.json` present, `npm install` fails ERESOLVE via expo-router's
  optional peer `react-server-dom-webpack` → wants `react-dom ^19.2.7` vs
  project react 19.2.3. Fix: delete `package-lock.json` + `node_modules` and
  fresh-install, and pin `react-dom@19.2.3` explicitly (the SDK 57 template does
  the same).
- `npm run typecheck` was already red on master due to untracked `tools/`
  scratch scripts; judge typecheck by `src/` errors only.

## Verification

1. `npx expo-doctor` passes.
2. `npm run typecheck` and `npm run lint` pass.
3. `npx expo export -p ios --clear` bundles successfully.
4. Grep confirms zero `@react-navigation/` references remain in `src/`.
5. If a simulator is available: launch with `npx expo start`, check the three
   native tabs render, header theming (teal `#80CBC4` headers) is intact,
   drizzle migrations run (app loads past the "Database not ready" gate), and
   the Settings DB export/import flow works (exercises the fixed `copy()` call).
