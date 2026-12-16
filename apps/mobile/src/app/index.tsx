import { Redirect, useRouter } from 'expo-router';
import { Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Mark, Wordmark } from '@/components/ui/Logo';
import { useSession } from '@/lib/session';
import { useColours } from '@/theme/ThemeProvider';

export default function WelcomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const colours = useColours();

  const { session } = useSession();

  // A demo that is still running opens where it was left.
  if (session) return <Redirect href="/home" />;

  return (
    <View
      className="flex-1 items-center justify-evenly bg-page"
      style={{ paddingTop: insets.top, paddingBottom: insets.bottom }}>
      <View className="h-[60%] w-full items-center">
        <View className="my-8 items-center">
          <Mark size={160} color={colours.surface} />
          <Wordmark size={56} />
        </View>
        <Text className="type-body text-center text-ink">Your new favourite period tracker</Text>
      </View>
      <View className="h-[20%] w-full items-center gap-4 pt-2">
        <Button label="Sign Up" onPress={() => router.push('/sign-up')} />
        <Button label="Sign In" variant="secondary" onPress={() => router.push('/sign-in')} />
      </View>
    </View>
  );
}
