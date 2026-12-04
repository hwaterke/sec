import {Stack} from 'expo-router'

export default function SettingsLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="index"
        options={{title: 'Settings', headerLargeTitleEnabled: true}}
      />
      <Stack.Screen name="database" options={{title: 'Database'}} />
      <Stack.Screen name="version" options={{title: 'Version'}} />
    </Stack>
  )
}
