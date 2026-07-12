// eslint-disable-next-line @typescript-eslint/no-require-imports
const {hairlineWidth, platformColor} = require('nativewind/theme')

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        'grouped-bg': platformColor('systemGroupedBackground'),
        card: platformColor('secondarySystemGroupedBackground'),
        label: platformColor('label'),
        'secondary-label': platformColor('secondaryLabel'),
        'tertiary-label': platformColor('tertiaryLabel'),
        separator: platformColor('separator'),
        tint: platformColor('systemBlue'),
        destructive: platformColor('systemRed'),
      },
      borderWidth: {
        hairline: hairlineWidth(),
      },
    },
  },
  plugins: [],
}
