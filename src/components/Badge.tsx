import {Text} from 'react-native'

export const Badge = ({text}: {text: string}) => {
  return (
    <Text className="text-xs text-label bg-card border border-separator rounded-md p-1">
      {text}
    </Text>
  )
}
