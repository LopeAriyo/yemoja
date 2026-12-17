import type { Home } from '@yemoja/contract';
import { useRouter } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Face, isMood } from '@/components/ui/Face';

/** The rest are one tap away, in the check-in itself. */
const MOODS_SHOWN = 6;

/** One tap on a face starts the check-in, with that mood already picked. */
export function CheckInCard({ groups, isDone }: Home['checkIn']) {
  const router = useRouter();
  const moods = groups.find(({ id }) => id === 'mood')?.options.slice(0, MOODS_SHOWN) ?? [];

  return (
    <Card tone="solid">
      {isDone ? (
        <View className="items-center gap-4 py-4">
          <Face mood="mood_great" size={56} />
          <Text className="text-center font-sans text-xl text-on-primary">
            You completed your{'\n'}
            <Text className="font-display">daily check-in</Text>
          </Text>
        </View>
      ) : (
        <View className="gap-5">
          <Text role="heading" aria-level={2} className="type-h2 text-center text-on-primary">
            How are you feeling today?
          </Text>
          <View className="flex-row flex-wrap justify-between gap-y-4">
            {moods.map(({ id, label }) => (
              <Pressable
                key={id}
                role="button"
                aria-label={`Check in, feeling ${label.toLowerCase()}`}
                onPress={() => router.push({ pathname: '/check-in', params: { mood: id } })}
                className="w-1/3 items-center gap-1.5 active:opacity-70">
                {isMood(id) && <Face mood={id} size={56} />}
                <Text className="type-small-strong text-on-primary">{label}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      )}
    </Card>
  );
}
