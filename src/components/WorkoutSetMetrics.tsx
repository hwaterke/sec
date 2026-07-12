import React from 'react'
import {Text, View} from 'react-native'

type Props = {
  repetitions?: number | null
  weight?: number | null
  distance?: number | null
  time?: string | null
}

export const WorkoutSetMetrics = ({
  repetitions,
  weight,
  distance,
  time,
}: Props) => {
  return (
    <View className="flex-row">
      {repetitions != null && (
        <>
          <Text className="text-label">{repetitions}</Text>
          <Text className="text-secondary-label"> x </Text>
        </>
      )}

      {weight != null && (
        <>
          <Text className="text-label">{weight}</Text>
          <Text className="text-secondary-label"> kg</Text>
        </>
      )}

      {time != null && <Text className="text-label">{time} </Text>}

      {distance != null && (
        <>
          <Text className="text-label">{distance}</Text>
          <Text className="text-secondary-label"> m</Text>
        </>
      )}
    </View>
  )
}
