import type { Suggestion, SuggestionState } from '@yemoja/contract';
import { Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { ErrorText } from '@/components/ui/Status';
import { TextButton } from '@/components/ui/TextButton';
import { useSend } from '@/lib/queries';

const CHOICES: { state: SuggestionState; label: string; hint: string }[] = [
  { state: 'snoozed', label: 'Later', hint: 'Show me this later' },
  { state: 'dismissed', label: 'Not now', hint: 'Dismiss this one' },
  { state: 'muted', label: 'Stop showing', hint: 'Stop showing me this kind of card' },
];

export function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  const { key, title, body } = suggestion;
  const send = useSend();

  return (
    <Card>
      <Text role="heading" aria-level={3} className="type-h2 text-ink">
        {title}
      </Text>
      <Text className="type-body mt-1.5 text-ink">{body}</Text>
      <View className="mt-2 flex-row flex-wrap gap-x-6">
        {CHOICES.map(({ state, label, hint }) => (
          <TextButton
            key={state}
            label={label}
            hint={`${hint}, ${title}`}
            onPress={() =>
              send.mutate({
                method: 'POST',
                path: `/suggestions/${encodeURIComponent(key)}`,
                body: { state },
              })
            }
          />
        ))}
      </View>
      <ErrorText error={send.error} />
    </Card>
  );
}
