import type { Entry } from '@yemoja/contract';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { Face, isMood } from '@/components/ui/Face';
import { Glyph } from '@/components/ui/Glyph';
import { formatWeekday } from '@/lib/format';
import { useColours } from '@/theme/ThemeProvider';

export function EntryCard({ entry }: { entry: Entry }) {
  const colours = useColours();
  const router = useRouter();
  const { id, date, journalName, mood, tags, note, voice, selections } = entry;
  const moodId = selections.find(({ option }) => isMood(option))?.option ?? null;

  return (
    <Card
      label={`${journalName} entry, ${formatWeekday(date)}. ${[voice ? 'Voice note' : 'Typed', mood && `Mood ${mood}`, ...tags, note].filter(Boolean).join('. ')}`}
      onPress={() => router.push({ pathname: '/entry', params: { id } })}>
      <View className="flex-row items-center justify-between gap-3">
        <View className="shrink flex-row items-center gap-3">
          <Glyph name={voice ? 'mic' : 'keyboard'} size={22} color={colours.muted} />
          <Text className="type-body-strong shrink text-ink">{journalName}</Text>
        </View>
        {isMood(moodId) && <Face mood={moodId} size={28} />}
      </View>
      {tags.length > 0 && <Text className="type-small mt-2 text-ink">{tags.join('  ·  ')}</Text>}
      {note !== '' && (
        <Text className="type-small mt-2 italic text-ink" numberOfLines={3}>
          {note}
        </Text>
      )}
    </Card>
  );
}
