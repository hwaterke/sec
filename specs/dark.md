# Complete dark-mode support with iOS semantic colors

## Context

The recent "native iOS look" refactor made the app's chrome dark-mode-correct:
native Stack headers (`DarkTheme`/`DefaultTheme` via `useColorScheme` in the
root layout), `NativeTabs`, status bar, and the SwiftUI (`@expo/ui`) Settings
screens all adapt. But **all screen content is still hardcoded light-only** —
every row, card, form input, and the History calendar uses NativeWind classes
like `bg-white`, `bg-light-bg`, `text-gray-*`, `border-gray-*` (zero `dark:`
variants exist). In dark mode the app shows dark nav bars wrapping blinding
white content (see user screenshots).

**Fix approach (user-confirmed):** map all content styling onto **iOS semantic
system colors** (`systemGroupedBackground`, `label`, `secondaryLabel`,
`separator`, …) exposed as NativeWind tokens via `platformColor()` from
`nativewind/theme`. These are native dynamic colors — they adapt to dark mode
automatically (no `dark:` variants) and match the native iOS palette exactly,
which also serves the "prioritize iOS native look" project rule. Verified:
installed nativewind 4.2.6 exports `platformColor`/`hairlineWidth`, and
react-native-css-interop parses/resolves them into real `PlatformColor` at
runtime.

**User decisions:** keep `react-native-calendars` and theme it (keeps
workout-day markers); restyle the existing form inputs rather than rewriting
them as SwiftUI forms.

## Step 1 — Semantic tokens in `tailwind.config.js` (+ early smoke test)

Replace the `theme.extend` block (removing `'light-bg'` entirely):

```js
const {hairlineWidth, platformColor} = require('nativewind/theme')
// theme.extend:
colors: {
  'grouped-bg': platformColor('systemGroupedBackground'),   // screen bg (light #F2F2F7 / dark #000)
  card: platformColor('secondarySystemGroupedBackground'),  // rows, cards, inputs (white / #1C1C1E)
  label: platformColor('label'),
  'secondary-label': platformColor('secondaryLabel'),
  'tertiary-label': platformColor('tertiaryLabel'),
  separator: platformColor('separator'),
  tint: platformColor('systemBlue'),
  destructive: platformColor('systemRed'),
},
borderWidth: {hairline: hairlineWidth()},
```

- After editing, **restart Metro with cache clear** (`npx expo start -c`) —
  token changes silently no-op otherwise.
- **Smoke test before the sweep:** apply `bg-grouped-bg` to one screen, toggle
  `xcrun simctl ui booted appearance dark`, confirm it flips. (Fallback if it
  doesn't: `DynamicColorIOS` constants via `style` props — not expected to be
  needed.)
- Note: Tailwind opacity modifiers (`bg-label/50`) don't work on these tokens —
  don't use any.

## Step 2 — `src/theming/theme.ts` cleanup + dark-aware editing highlight

Final shape (prunes grep-verified dead tokens: `background.secondary/row`,
`border`, `text.primary/secondary`, `button.*`, `borderWidth`):

```ts
import {DynamicColorIOS, PlatformColor} from 'react-native'

export const theme = {
  colors: {
    background: {editing: DynamicColorIOS({light: '#E9D460', dark: '#5C4A00'})},
    text: {link: PlatformColor('systemBlue')},
  },
}
export type Theme = typeof theme
```

- `DynamicColorIOS` keeps light mode pixel-identical and fixes the edit-mode
  highlight in `history/[date].tsx` with **zero changes at the call site** (tune
  the dark olive value on screenshots).
- `text.link` stays — used by `TextButton.tsx` and the `(exercises)/_layout.tsx`
  "+" icon.

## Step 3 — Shared components (`src/components/`)

Class replacement map used everywhere: `bg-light-bg → bg-grouped-bg`,
`bg-white → bg-card`,
`border(-b) border-gray-200/300 → border(-b)-hairline border-separator`,
`text-gray-900/700 → text-label` (700 for Label → `text-secondary-label`),
`text-gray-500 → text-secondary-label`, `text-red-500 → text-destructive`, plain
`<Text>` → add `text-label`.

- **SectionHeader.tsx** — `bg-light-bg → bg-grouped-bg`;
  `text-gray-500 → text-secondary-label`.
- **Badge.tsx** — `bg-white border-gray-300 → bg-card border-separator` + add
  `text-label`.
- **Text.tsx** — `Label`: `text-gray-700 → text-secondary-label`; `ErrorText`:
  `text-red-500 → text-destructive`.
- **TextInput.tsx** (`Input` + `Textarea`) —
  `bg-white border-gray-300 → bg-card border-separator`, **add `text-label`**
  (typed text is currently invisible-black on dark), and bake in
  `placeholderTextColor={PlatformColor('placeholderText')}` before the
  `{...props}` spread.
- **Button.tsx** — native prominent button:
  `bg-gray-600 rounded-lg → bg-tint rounded-xl`; add
  `variant?: 'primary' | 'destructive'` prop (`destructive` → `bg-destructive`);
  fix the `${className}` → `"undefined"` interpolation bug with `?? ''`.
  `text-white` stays (correct on filled tint in both modes).
- **WorkoutSetRow.tsx** — row
  `bg-white border-b border-gray-200 → bg-card border-b-hairline border-separator`;
  timestamp Text + `text-label`.
- **WorkoutSetMetrics.tsx** — value Texts + `text-label`; unit Texts
  `text-gray-500 → text-secondary-label`.

## Step 4 — Screens (apply the same map)

- **(tabs)/(exercises)/index.tsx** — row
  `bg-white border-b border-gray-200 → bg-card border-b-hairline border-separator`;
  name `text-gray-900 → text-label`.
- **(exercises)/exercises/[exerciseid]/index.tsx** —
  `bg-light-bg → bg-grouped-bg`; "No data" + name/description/Created-Updated
  texts get `text-label` / `text-secondary-label`.
- **(exercises)/exercises/[exerciseid]/edit.tsx** —
  `bg-light-bg → bg-grouped-bg`; style "Loading" text; **remove the leftover
  `<Text>EDITING</Text>` debug marker**; Delete button →
  `variant="destructive"`.
- **(exercises)/exercises/add.tsx** — `bg-light-bg → bg-grouped-bg`.
- **(tabs)/history/index.tsx** — both `bg-light-bg → bg-grouped-bg`; list row
  per map; date/count Texts + `text-label`; calendar → Step 6.
- **(tabs)/history/[date].tsx** — empty state `bg-light-bg → bg-grouped-bg` +
  style "Nothing on that day"; header card `bg-white → bg-card`; date
  title/value Texts + `text-label`; the 4×
  `text-gray-500 → text-secondary-label`. (Editing background: no change, fixed
  in Step 2.)
- **workout-set/[exerciseid]/add.tsx** + **workout-set/[id]/edit.tsx** —
  `bg-light-bg → bg-grouped-bg`; style "No data" texts; edit's Delete button →
  `variant="destructive"`.
- **+not-found.tsx** — texts get `text-label` / link `text-tint`; center content
  (`flex-1 items-center justify-center`).

## Step 5 — Forms (`src/modules/`)

- **exercises/ExerciseForm.tsx** — remove 3× `placeholderTextColor="grey"` (now
  baked into Input/Textarea); switch-row `<Text>` labels + `text-label`. RN
  `Switch` is native and already dark-correct.
- **workoutSet/WorkoutSetForm.tsx** — remove 7× `placeholderTextColor="grey"`;
  exercise-name heading + `text-label`.

## Step 6 — Calendar theming (`history/index.tsx`)

`react-native-calendars` types theme colors as strings and caches styles in a
ref on mount — so use **explicit hex pairs** (not PlatformColor) and **remount
on scheme change** via `key`:

```tsx
const colorScheme = useColorScheme()
const isDark = colorScheme === 'dark'
const tint = isDark ? '#0A84FF' : '#007AFF' // systemBlue

<Calendar
  key={colorScheme}
  theme={{
    calendarBackground: isDark ? '#000000' : '#F2F2F7', // blends with grouped-bg screen
    monthTextColor: isDark ? '#FFFFFF' : '#000000',
    dayTextColor: isDark ? '#FFFFFF' : '#000000',
    textSectionTitleColor: isDark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)', // weekday row
    textDisabledColor: isDark ? 'rgba(235,235,245,0.3)' : 'rgba(60,60,67,0.3)',
    selectedDayBackgroundColor: tint, // workout-day filled circles (markedDates {selected:true})
    selectedDayTextColor: '#FFFFFF',
    todayTextColor: tint,
    arrowColor: tint,
  }}
  ...existing props unchanged
/>
```

Workout-day markers change from the library's default teal to iOS blue —
intentional, matches the app tint.

## Step 7 — Dark splash (`app.json`)

Add to the `expo-splash-screen` plugin options:
`"dark": {"image": "./assets/splash.png", "backgroundColor": "#000000"}`.
Config-plugin change → needs one `npx expo run:ios` rebuild (CNG) to take
effect; check the splash image reads OK on black.

## Verification (use the `verify` skill)

1. `pnpm typecheck` + `pnpm lint`.
2. Follow `.claude/skills/verify/SKILL.md`: Metro via launch.json (`-c` after
   the tailwind change), rebuild once at the end for the splash
   (`export LANG=en_US.UTF-8 LC_ALL=en_US.UTF-8 && npx expo run:ios --device <udid> --no-bundler`,
   backgrounded).
3. Screenshot every screen in **both** modes
   (`xcrun simctl ui booted appearance dark|light`,
   `xcrun simctl io booted screenshot`): Exercises list / detail / add / edit
   (red Delete), History calendar + list toggle, History day (+ Edit mode
   highlight), New/Edit Set modals (inputs, placeholders), Settings (regression
   only), not-found.
4. Light-mode regression pass — expect near-identical (only intended shifts:
   `#f5f5f5 → #F2F2F7`, blue buttons instead of gray, calendar markers teal →
   blue).
5. Live-toggle appearance on the calendar screen to confirm the
   `key={colorScheme}` remount works.

## Progress

- **2026-07-12 — Step 1 done.** Semantic tokens + `borderWidth.hairline` added
  to `tailwind.config.js` (`light-bg` removed). Smoke test passed on iPhone 16
  Pro sim: applied `bg-grouped-bg` to both containers in
  `(tabs)/history/index.tsx` (that file's Step 4 bg change is therefore already
  done), cleared Metro cache, toggled dark — background flips white→black
  correctly, no DynamicColorIOS fallback needed. `pnpm lint` clean;
  `pnpm typecheck` only fails on pre-existing errors in untracked `tools/`
  (unrelated). Note: other `bg-light-bg` usages now resolve to nothing until
  Steps 3–4 replace them.

- **2026-07-12 — Step 2 done.** `theme.ts` rewritten to the spec's final shape
  (dead tokens pruned; grep re-confirmed only `text.link` ×2 and
  `background.editing` ×1 are referenced). Verified on sim: light edit mode
  unchanged (#E9D460), dark edit mode shows the #5C4A00 olive — looks good, no
  tuning needed. `src/` typecheck + lint clean.

- **2026-07-12 — Step 3 done.** All 7 components in `src/components/` updated
  per the map (SectionHeader, Badge, Text, TextInput incl. baked-in
  `placeholderText` PlatformColor, Button incl. `variant` prop + `?? ''` fix,
  WorkoutSetRow, WorkoutSetMetrics). Verified on sim (history day screen, both
  modes): dark rows are #1C1C1E with white labels + hairline separators; light
  unchanged. Button/inputs/badge render check deferred to the Step 4/5 screens
  that use them. `src/` typecheck + lint clean.

- **2026-07-12 — Step 4 done.** All 9 screens updated per the map (incl. EDITING
  marker removal, `variant="destructive"` on both Delete buttons, not-found
  centering). Grep confirms zero
  `bg-light-bg|bg-white|text-gray-*|border-gray-*|text-red-500` left in `src/`.
  Verified on sim in both modes: Exercises list/detail (dark cards, tint
  button), Edit Exercise modal (dark inputs + white text, red Delete, light
  regression clean), history day + list from earlier steps. Not-found and
  workout-set modals verified by code + typecheck only; Step 5/6 verification
  will drive the set modals. `src/` typecheck + lint clean.

- **2026-07-12 — Step 5 done.** Removed all 10 `placeholderTextColor="grey"`
  props (3 ExerciseForm, 7 WorkoutSetForm), added `text-label` to the 8
  switch-row labels and the WorkoutSetForm exercise heading. Verified on sim
  both modes: New Set modal (white heading, dark inputs, legible placeholder)
  and Edit Exercise switch labels now white in dark. Also confirmed the
  workout-set "No data" state renders white-on-dark (deferred from Step 4).
  `src/` typecheck + lint clean. Remaining: Step 6 (calendar), Step 7 (splash).

- **2026-07-12 — Step 6 done.** Calendar themed exactly per the spec snippet
  (`key={colorScheme}` + explicit hex pairs). Verified on sim: light calendar
  now blends with grouped bg, marker teal→blue as intended; live appearance
  toggle on the calendar screen remounts correctly in BOTH directions
  (light→dark→light, spec Verification #5 covered). `src/` typecheck + lint
  clean. Remaining: Step 7 (dark splash + rebuild) and the final full-app
  screenshot pass.

- **2026-07-12 — Step 7 done — ALL STEPS COMPLETE.** Dark splash added. Two
  deviations from the spec snippet: (1) `assets/splash.png` is opaque white (no
  alpha), so reusing it on black showed a white square — generated
  `assets/splash-dark.png` (white→black, gray dashed logo kept) and pointed
  `dark.image` at it; (2) `expo run:ios` does NOT re-run prebuild when `ios/`
  exists, so the config change needed an explicit
  `npx expo prebuild -p ios --clean` before the rebuild. Verified on sim: dark
  launch shows black splash with the logo, light splash unchanged, app boots
  fine after the clean prebuild, Settings regression clean in both modes. Full
  verification pass across steps: every screen checked in both modes; light-only
  intended shifts confirmed (#F2F2F7 bg, blue buttons, blue calendar markers).

## Gotchas

- `expo run:ios` skips prebuild when `ios/` already exists — after any
  config-plugin / `app.json` plugin change, run
  `npx expo prebuild -p ios --clean` first, then `expo run:ios`.
- `assets/splash.png` has no alpha channel (opaque white bg) — dark splash needs
  the separate `assets/splash-dark.png` (regenerate with a white→black pixel
  swap if the logo changes).

- `pnpm typecheck` fails on pre-existing untracked `tools/dump.ts` /
  `tools/migrate.ts` (missing node types) — ignore, verify only `src/` errors.
- Deep-linking the sim (`xcrun simctl openurl booted "sec:///history"`) shows an
  "Open in Sec?" alert that needs a tap (computer-use) before navigating.
- Metro cache was cleared via `rm -rf "$TMPDIR"/metro-* node_modules/.cache`
  (launch.json's `metro` config has no `-c`).

## Files touched

`tailwind.config.js`, `src/theming/theme.ts`, `app.json`, 7 files in
`src/components/`, 2 in `src/modules/`, 9 screens in `src/app/`.

## Risks

- `platformColor` classes on New Arch: pipeline verified in installed sources;
  smoke-tested in Step 1 before the sweep (fallback: DynamicColorIOS via style
  props).
- Metro cache after tailwind.config edits — always restart with `-c`.
- Dark olive editing highlight + calendar dark values may need visual tuning
  from screenshots.
