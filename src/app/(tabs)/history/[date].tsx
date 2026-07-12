import {
  Stack,
  useFocusEffect,
  useLocalSearchParams,
  useRouter,
} from 'expo-router'
import React, {useCallback, useEffect, useState} from 'react'
import {SectionList, Text, TouchableOpacity, View} from 'react-native'
import {groupBy, isNullish} from 'remeda'
import {SectionHeader} from '../../../components/SectionHeader'
import {TimeSince} from '../../../components/TimeSince'
import {WorkoutSetRow} from '../../../components/WorkoutSetRow'
import {WorkoutSetWithExercise} from '../../../database/schema'
import {WorkoutSetService} from '../../../services/WorkoutSetService'
import {theme} from '../../../theming/theme'
import {
  formatDate,
  formatEpochTime,
  formatTimeBetween,
} from '../../../utils/formatters'
import {TextButton} from '../../../components/TextButton'

export default function HistoryDayScreen() {
  const router = useRouter()
  const params = useLocalSearchParams<{date: string; isEditing?: string}>()
  const date = params.date
  const isEditing = params.isEditing === 'true'

  const [workoutSets, setWorkoutSets] = useState<WorkoutSetWithExercise[]>([])

  const [setByExercise, setSetByExercise] = useState<
    {
      title: string
      data: WorkoutSetWithExercise[]
    }[]
  >([])

  useFocusEffect(
    useCallback(() => {
      const main = async () => {
        const data = await WorkoutSetService.workoutSetsForDay({
          date,
        })
        setWorkoutSets(data)
      }
      void main()
    }, [date])
  )

  useEffect(() => {
    const byExercise = groupBy(workoutSets, (ws) => ws.exerciseId)

    setSetByExercise(
      Object.entries(byExercise).map(([_, workoutSets]) => ({
        title: workoutSets[0].exercise.name,
        data: workoutSets,
      }))
    )
  }, [workoutSets])

  if (workoutSets.length === 0) {
    return (
      <View className="flex-1 bg-grouped-bg">
        <Text className="text-label">Nothing on that day</Text>
      </View>
    )
  }

  const firstWorkoutSet = workoutSets[0]
  const lastWorkoutSet = workoutSets[workoutSets.length - 1]
  const startTime = isNullish(firstWorkoutSet.time)
    ? firstWorkoutSet.executedAt
    : firstWorkoutSet.executedAt -
      firstWorkoutSet.time
        .split(':')
        .map(Number)
        .reduce((acc, curr) => acc * 60 + curr, 0)

  return (
    <>
      <Stack.Screen
        options={{
          title: date,
          headerRight: () => (
            <TextButton
              title={isEditing ? 'Done' : 'Edit'}
              onPress={() => {
                router.setParams({isEditing: isEditing ? 'false' : 'true'})
              }}
            />
          ),
        }}
      />
      <SectionList
        style={{
          backgroundColor: isEditing
            ? theme.colors.background.editing
            : undefined,
        }}
        ListHeaderComponent={() => {
          return (
            <View className="px-4 py-2 bg-card gap-2">
              <Text className="text-xl font-bold text-label">
                {formatDate(date)}
              </Text>
              <View className="flex-row justify-between">
                <View className="flex-row">
                  <Text className="text-secondary-label">Total time: </Text>
                  <Text className="font-bold text-label">
                    {formatTimeBetween(startTime, lastWorkoutSet.executedAt)}
                  </Text>
                </View>
                <View className="flex-row">
                  <Text className="text-secondary-label">From </Text>
                  <Text className="font-bold text-label">
                    {formatEpochTime(startTime)}
                  </Text>
                  <Text className="text-secondary-label"> to </Text>
                  <Text className="font-bold text-label">
                    {formatEpochTime(lastWorkoutSet.executedAt)}
                  </Text>
                </View>
              </View>

              <View className="items-center justify-around">
                <Text className="text-2xl font-bold text-label">
                  <TimeSince timestamp={lastWorkoutSet.executedAt} />
                </Text>
                <Text className="text-secondary-label">
                  Time since last exercise
                </Text>
              </View>
            </View>
          )
        }}
        sections={setByExercise}
        renderItem={({item}) => (
          <TouchableOpacity
            key={item.id}
            onPress={() => {
              router.navigate(
                isEditing
                  ? {
                      pathname: '/workout-set/[id]/edit',
                      params: {
                        id: item.id,
                      },
                    }
                  : {
                      pathname: '/workout-set/[exerciseid]/add',
                      params: {
                        exerciseid: item.exerciseId,
                        repetitions: item.repetitions ?? undefined,
                        weight: item.weight ?? undefined,
                        distance: item.distance ?? undefined,
                        time: item.time ?? undefined,
                      },
                    }
              )
            }}
          >
            <WorkoutSetRow value={item} />
          </TouchableOpacity>
        )}
        renderSectionHeader={(i) => (
          <SectionHeader>{i.section.title}</SectionHeader>
        )}
        keyExtractor={(item) => item.id}
      />
    </>
  )
}
