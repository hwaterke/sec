import {Stack} from 'expo-router'
import React from 'react'

export default function ExercisesLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{
          title: 'Exercises',
          headerLargeTitleEnabled: true,
        }}
      />
      <Stack.Screen
        name="exercises/[exerciseid]/index"
        options={{
          title: 'Exercise',
        }}
      />
      <Stack.Screen
        name="exercises/[exerciseid]/edit"
        options={{
          title: 'Edit Exercise',
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name="exercises/add"
        options={{title: 'New Exercise', presentation: 'modal'}}
      />
    </Stack>
  )
}
