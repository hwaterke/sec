import {Link, Stack} from 'expo-router'
import {Text} from 'react-native'
import {SafeAreaView} from 'react-native-safe-area-context'

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{title: 'Oops!'}} />
      <SafeAreaView className="flex-1 items-center justify-center">
        <Text className="text-label">This screen doesn&apos;t exist.</Text>
        <Link href="/">
          <Text className="text-tint">Go to home screen!</Text>
        </Link>
      </SafeAreaView>
    </>
  )
}
