import 'react-native-reanimated'
import {useMigrations} from 'drizzle-orm/expo-sqlite/migrator'
import {useDrizzleStudio} from 'expo-drizzle-studio-plugin'
import {DarkTheme, DefaultTheme, Stack, ThemeProvider} from 'expo-router'
import {StatusBar} from 'expo-status-bar'
import {Text, useColorScheme} from 'react-native'
import {SafeAreaView} from 'react-native-safe-area-context'
import {isNullish} from 'remeda'
import {db, expoDb} from '../database/datasource'
import migrations from '../database/drizzle/migrations'
import '../global.css'

export default function RootLayout() {
  const colorScheme = useColorScheme()
  const {success, error} = useMigrations(db, migrations)
  useDrizzleStudio(expoDb)

  if (!isNullish(error)) {
    return (
      <SafeAreaView>
        <Text>Migration error: {error.message}</Text>
      </SafeAreaView>
    )
  }

  if (!success) {
    return (
      <SafeAreaView>
        <Text>Database not ready</Text>
      </SafeAreaView>
    )
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{headerShown: false}} />
        <Stack.Screen
          name="workout-set/[exerciseid]/add"
          options={{title: 'New Set', presentation: 'modal'}}
        />
        <Stack.Screen
          name="workout-set/[id]/edit"
          options={{title: 'Edit Set', presentation: 'modal'}}
        />
        <Stack.Screen name="+not-found" />
      </Stack>
      <StatusBar style="auto" />
    </ThemeProvider>
  )
}
