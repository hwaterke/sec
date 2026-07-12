import {DynamicColorIOS, PlatformColor} from 'react-native'

export const theme = {
  colors: {
    background: {
      editing: DynamicColorIOS({light: '#E9D460', dark: '#5C4A00'}),
    },
    text: {
      link: PlatformColor('systemBlue'),
    },
  },
}

export type Theme = typeof theme
