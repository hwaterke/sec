import {PlatformColor, TextInput, TextInputProps} from 'react-native'

export const Input = (props: TextInputProps) => {
  return (
    <TextInput
      className="h-10 px-2 text-label bg-card border border-separator rounded-md"
      placeholderTextColor={PlatformColor('placeholderText')}
      {...props}
    />
  )
}

export const Textarea = (props: TextInputProps) => {
  return (
    <TextInput
      className="h-20 px-2 text-label bg-card border border-separator rounded-md"
      placeholderTextColor={PlatformColor('placeholderText')}
      {...props}
      multiline
    />
  )
}
