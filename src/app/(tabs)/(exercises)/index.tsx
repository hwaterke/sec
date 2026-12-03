import {Stack, useFocusEffect, useRouter} from 'expo-router'
import React, {useCallback, useEffect, useState} from 'react'
import {SectionList, Text, TouchableOpacity, View} from 'react-native'
import {groupBy, sortBy} from 'remeda'
import {SectionHeader} from '../../../components/SectionHeader'
import {Exercise} from '../../../database/schema'
import {ExerciseService} from '../../../services/ExerciseService'

export default function ExerciseListScreen() {
  const router = useRouter()
  const [exercises, setExercises] = useState<Exercise[]>([])
  const [searchText, setSearchText] = useState('')
  const [exercisesByMuscle, setExercisesByMuscle] = useState<
    {title: string; data: Exercise[]}[]
  >([])

  useFocusEffect(
    useCallback(() => {
      const main = async () => {
        const data = await ExerciseService.getAll()
        setExercises(data)
      }
      void main()
    }, [])
  )

  // Group exercises by muscle and filter by search text
  useEffect(() => {
    const filteredExercises = exercises.filter((exercise) =>
      exercise.name.toLowerCase().includes(searchText.toLowerCase())
    )

    const byMuscle = groupBy(
      filteredExercises,
      (exercise) => exercise.muscle ?? ''
    )

    setExercisesByMuscle(
      sortBy(
        Object.entries(byMuscle).map(([muscle, exercises]) => ({
          title: muscle,
          data: exercises,
        })),
        (item) => item.title
      )
    )
  }, [exercises, searchText])

  return (
    <>
      <Stack.Screen
        options={{
          headerSearchBarOptions: {
            placeholder: 'Search exercises...',
            obscureBackground: false,
            onChangeText: (event) => {
              setSearchText(event.nativeEvent.text)
            },
            onCancelButtonPress: () => {
              setSearchText('')
            },
          },
        }}
      />
      <SectionList
        contentInsetAdjustmentBehavior="automatic"
        style={{flex: 1}}
        renderItem={({item}) => (
          <TouchableOpacity
            onPress={() => {
              router.navigate(`/exercises/${item.id}`)
            }}
          >
            <View className="flex flex-row items-center p-4 bg-card border-b-hairline border-separator">
              <Text className="text-label">{item.name}</Text>
            </View>
          </TouchableOpacity>
        )}
        renderSectionHeader={({section: {title}}) => (
          <SectionHeader>{title}</SectionHeader>
        )}
        keyExtractor={(item) => item.id}
        sections={exercisesByMuscle}
      />
      <Stack.Toolbar placement="right">
        <Stack.Toolbar.Button
          icon="plus"
          accessibilityLabel="Add exercise"
          onPress={() => {
            router.navigate('/exercises/add')
          }}
        />
      </Stack.Toolbar>
    </>
  )
}
