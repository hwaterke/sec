import {PlatformColor, StyleSheet} from 'react-native'

export const theme = {
  colors: {
    background: {
      secondary: '#eee',
      editing: '#E9D460',
      row: 'white',
    },
    border: '#ddd',
    text: {
      primary: '#222',
      secondary: '#999',
      link: PlatformColor('systemBlue'),
    },
    button: {
      primary: {
        text: 'white',
        background: '#333',
      },
    },
  },

  borderWidth: StyleSheet.hairlineWidth,
}

export type Theme = typeof theme
