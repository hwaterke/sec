import React, {PropsWithChildren} from 'react'
import {GestureResponderEvent, Text, TouchableOpacity} from 'react-native'

type Props = {
  onPress: (event: GestureResponderEvent) => void
  variant?: 'primary' | 'destructive'
  className?: string
}

export const Button = ({
  onPress,
  children,
  variant = 'primary',
  className,
}: PropsWithChildren<Props>) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`flex items-center justify-center ${variant === 'destructive' ? 'bg-destructive' : 'bg-tint'} rounded-xl p-4 ${className ?? ''}`}
    >
      <Text className="text-white text-base font-bold">{children}</Text>
    </TouchableOpacity>
  )
}
