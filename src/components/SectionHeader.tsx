import React from 'react'
import {Text, View} from 'react-native'

type Props = {
  children: string
}

export const SectionHeader: React.FC<Props> = ({children}) => {
  return (
    <View className="bg-grouped-bg px-4 pt-4 pb-1">
      <Text className="text-[13px] uppercase text-secondary-label">
        {children}
      </Text>
    </View>
  )
}
