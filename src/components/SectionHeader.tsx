import React from 'react'
import {Text, View} from 'react-native'

type Props = {
  children: string
}

export const SectionHeader: React.FC<Props> = ({children}) => {
  return (
    <View className="bg-light-bg px-4 pt-4 pb-1">
      <Text className="text-[13px] uppercase text-gray-500">{children}</Text>
    </View>
  )
}
