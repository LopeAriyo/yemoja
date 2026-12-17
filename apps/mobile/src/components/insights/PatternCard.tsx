import type { Pattern } from '@yemoja/contract';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { ErrorText } from '@/components/ui/Status';
import { TextButton } from '@/components/ui/TextButton';
import { formatShort } from '@/lib/format';
import { useSend } from '@/lib/queries';

export function PatternCard({ pattern }: { pattern: Pattern }) {
  const { key, title, evidence, cycles, isMuted } = pattern;
  const send = useSend();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Card>
      <Text role="heading" aria-level={3} className="type-body-strong text-ink">
        {title}
      </Text>
      <Text className="type-small mt-1 text-ink">{evidence}.</Text>
      {isOpen &&
        cycles.map(({ startDate, dates }) => (
          <Text key={startDate} className="type-small mt-2 text-ink">
            Cycle from {formatShort(startDate)}, logged {dates.map(formatShort).join(', ')}
          </Text>
        ))}
      <View className="flex-row flex-wrap gap-x-6">
        <TextButton
          label={isOpen ? 'Hide the dates' : 'Show the dates'}
          hint={`${isOpen ? 'Hide' : 'Show'} the dates for ${title}`}
          onPress={() => setIsOpen(!isOpen)}
        />
        <TextButton
          label={isMuted ? 'Use this again' : 'Mute'}
          hint={isMuted ? `Use ${title} again` : `Mute ${title}`}
          onPress={() =>
            send.mutate({
              method: isMuted ? 'DELETE' : 'POST',
              path: `/patterns/${encodeURIComponent(key)}/mute`,
            })
          }
        />
      </View>
      {isMuted && (
        <Text className="type-caption text-ink">Muted. It won’t show up on Home, in Chat or in reports.</Text>
      )}
      <ErrorText error={send.error} />
    </Card>
  );
}
