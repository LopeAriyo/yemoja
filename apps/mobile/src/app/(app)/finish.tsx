import type { Helpful } from '@yemoja/contract';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/Button';
import { Face } from '@/components/ui/Face';
import { Glyph } from '@/components/ui/Glyph';
import { IconTile } from '@/components/ui/IconChoices';
import { useClose } from '@/components/ui/Screen';
import { ErrorText } from '@/components/ui/Status';
import { useSend } from '@/lib/queries';
import { useColours } from '@/theme/ThemeProvider';

const ANSWERS: { id: Helpful; label: string }[] = [
  { id: 'no', label: 'No' },
  { id: 'a_little', label: 'A little' },
  { id: 'yes', label: 'Yes' },
];

/** The entry is already saved by now, so leaving without an answer loses nothing. */
export default function FinishScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const colours = useColours();
  const close = useClose();
  const send = useSend();
  const [answer, setAnswer] = useState<Helpful | null>(null);

  const finish = () =>
    answer
      ? send.mutate(
          { method: 'PATCH', path: `/entries/${id}`, body: { helpful: answer } },
          { onSuccess: close },
        )
      : close();

  return (
    <View
      className="flex-1 bg-page"
      style={{ paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }}>
      <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
        <View className="w-full max-w-[560px] items-center gap-12 self-center px-5 py-6">
          <View className="items-center gap-6">
            <Face mood="mood_great" size={120} />
            <Text role="heading" aria-level={1} className="text-center font-sans text-3xl text-ink">
              You got it down,{'\n'}
              <Text className="font-display">well done</Text>
            </Text>
          </View>
          <View role="radiogroup" aria-label="Did writing this help?" className="items-center gap-4">
            <Text className="type-body text-ink">Did writing this help?</Text>
            <View className="flex-row gap-4">
              {ANSWERS.map(({ id: choice, label }) => (
                <IconTile
                  key={choice}
                  label={label}
                  role="radio"
                  isSelected={answer === choice}
                  onPress={() => setAnswer(answer === choice ? null : choice)}>
                  <Glyph
                    name={choice}
                    size={28}
                    color={answer === choice ? colours['on-primary'] : colours.ink}
                  />
                </IconTile>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
      <View className="items-center gap-3 px-5">
        <ErrorText error={send.error} />
        <Button label={send.isPending ? 'Saving' : 'Finish'} disabled={send.isPending} onPress={finish} />
      </View>
    </View>
  );
}
