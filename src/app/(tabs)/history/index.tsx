import {router, Stack, useFocusEffect} from 'expo-router'
import React, {useCallback, useState} from 'react'
import {
  FlatList,
  ScrollView,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from 'react-native'
import {Calendar, DateData} from 'react-native-calendars'
import {TextButton} from '../../../components/TextButton'
import {WorkoutSetService} from '../../../services/WorkoutSetService'
import {formatDate} from '../../../utils/formatters'

export default function HistoryScreen() {
  const [showCalendar, setShowCalendar] = useState(true)
  const colorScheme = useColorScheme()
  const isDark = colorScheme === 'dark'
  const tint = isDark ? '#0A84FF' : '#007AFF' // systemBlue

  const [workoutDays, setWorkoutDays] = useState<
    {date: string; count: number}[]
  >([])

  useFocusEffect(
    useCallback(() => {
      const main = async () => {
        const data = await WorkoutSetService.workoutDays()
        setWorkoutDays(data)
      }
      void main()
    }, [])
  )

  return (
    <>
      <Stack.Screen
        options={{
          title: 'History',
          headerRight: () => (
            <TextButton
              onPress={() => {
                setShowCalendar(!showCalendar)
              }}
              title={showCalendar ? 'List' : 'Calendar'}
            />
          ),
        }}
      />
      {showCalendar ? (
        <ScrollView
          contentInsetAdjustmentBehavior="automatic"
          className="flex-1 bg-grouped-bg"
        >
          <Calendar
            key={colorScheme}
            theme={{
              calendarBackground: isDark ? '#000000' : '#F2F2F7', // blends with grouped-bg screen
              monthTextColor: isDark ? '#FFFFFF' : '#000000',
              dayTextColor: isDark ? '#FFFFFF' : '#000000',
              textSectionTitleColor: isDark
                ? 'rgba(235,235,245,0.6)'
                : 'rgba(60,60,67,0.6)', // weekday row
              textDisabledColor: isDark
                ? 'rgba(235,235,245,0.3)'
                : 'rgba(60,60,67,0.3)',
              selectedDayBackgroundColor: tint, // workout-day filled circles
              selectedDayTextColor: '#FFFFFF',
              todayTextColor: tint,
              arrowColor: tint,
            }}
            enableSwipeMonths
            firstDay={1}
            markedDates={workoutDays.reduce(
              (acc: Record<string, {selected: boolean}>, day) => {
                acc[day.date] = {selected: true}
                return acc
              },
              {}
            )}
            onDayPress={(day: DateData) => {
              const workoutDay = workoutDays.find(
                ({date}) => date === day.dateString
              )
              if (workoutDay) {
                router.navigate(`/history/${workoutDay.date}`)
              }
            }}
          />
        </ScrollView>
      ) : (
        <FlatList
          contentInsetAdjustmentBehavior="automatic"
          className="flex-1 bg-grouped-bg"
          data={workoutDays}
          renderItem={({item: {date, count}}) => (
            <TouchableOpacity
              onPress={() => {
                router.navigate(`/history/${date}`)
              }}
            >
              <View className="flex flex-row justify-between items-center p-4 bg-card border-b-hairline border-separator">
                <Text className="text-label">{formatDate(date)}</Text>
                <Text className="text-label">{count}</Text>
              </View>
            </TouchableOpacity>
          )}
          keyExtractor={(item) => item.date}
        />
      )}
    </>
  )
}
