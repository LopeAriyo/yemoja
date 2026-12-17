import type { Month } from '@yemoja/contract';
import { useLocalSearchParams, useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

import { FlowTracker } from '@/components/calendar/FlowTracker';
import { TaskRow } from '@/components/calendar/TaskRow';
import { EntryCard } from '@/components/journal/EntryCard';
import { Card } from '@/components/ui/Card';
import { Drawer } from '@/components/ui/Drawer';
import { Glyph } from '@/components/ui/Glyph';
import type { GlyphName } from '@/components/ui/glyphs';
import { IconTile } from '@/components/ui/IconChoices';
import { useClose } from '@/components/ui/Screen';
import { Loaded } from '@/components/ui/Status';
import { TextButton } from '@/components/ui/TextButton';
import { formatWeekday, toIsoDate } from '@/lib/format';
import { describeMarker } from '@/lib/labels';
import { useCalendar } from '@/lib/queries';

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-3">
      <Text role="heading" aria-level={2} className="type-body-strong text-ink">
        {title}
      </Text>
      {children}
    </View>
  );
}

function Add({ date, isFuture }: { date: string; isFuture: boolean }) {
  const router = useRouter();
  const choices: { label: string; glyph: GlyphName; isPastOnly?: boolean; open: () => void }[] = [
    {
      label: 'Write an entry',
      glyph: 'keyboard',
      isPastOnly: true,
      open: () => router.push({ pathname: '/entry', params: { date } }),
    },
    {
      label: 'Say an entry',
      glyph: 'mic',
      isPastOnly: true,
      open: () => router.push({ pathname: '/voice', params: { date } }),
    },
    {
      label: 'Appointment',
      glyph: 'clinic',
      open: () => router.push({ pathname: '/task', params: { date, type: 'gp_visit' } }),
    },
    {
      label: 'Medication reminder',
      glyph: 'medication',
      open: () => router.push({ pathname: '/task', params: { date, type: 'medication' } }),
    },
    {
      label: 'Medication change',
      glyph: 'change',
      isPastOnly: true,
      open: () => router.push({ pathname: '/marker', params: { date } }),
    },
  ];
  return (
    <Group title="Add to this day">
      <View className="flex-row flex-wrap gap-x-2 gap-y-4">
        {choices
          .filter(({ isPastOnly }) => !isFuture || !isPastOnly)
          .map(({ label, glyph, open }) => (
            <IconTile key={label} label={label} onPress={open}>
              <Glyph name={glyph} size={28} />
            </IconTile>
          ))}
      </View>
    </Group>
  );
}

function DayContent({ date, data }: { date: string; data: Month }) {
  const router = useRouter();
  const isFuture = date > toIsoDate(new Date());
  const day = data.days.find((item) => item.date === date);
  const period = data.periods.find(({ days }) => days.some((item) => item.date === date));
  const entries = data.entries.filter((entry) => entry.date === date);
  const tasks = data.tasks.filter(({ dueDate }) => dueDate === date);
  const markers = data.markers.filter((marker) => marker.date === date);

  return (
    <>
      {day?.isPredicted && <Text className="type-body text-ink">Your period is likely around now.</Text>}
      {!isFuture && (
        <View className="gap-2">
          <FlowTracker
            key={date}
            date={date}
            logged={period?.days.find((item) => item.date === date) ?? null}
          />
          {period && (
            <TextButton
              label="Change this whole period"
              onPress={() => router.push({ pathname: '/period', params: { id: period.id } })}
            />
          )}
        </View>
      )}
      {entries.length > 0 && (
        <Group title="Journal">
          {entries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </Group>
      )}
      {markers.length > 0 && (
        <Group title="Medication changes">
          {markers.map((marker) => (
            <Card
              key={marker.id}
              label={`Edit ${describeMarker(marker)}`}
              onPress={() => router.push({ pathname: '/marker', params: { id: marker.id } })}>
              <Text className="type-body-strong text-ink">{describeMarker(marker)}</Text>
            </Card>
          ))}
        </Group>
      )}
      {tasks.length > 0 && (
        <Group title="Appointments and reminders">
          {tasks.map((task) => (
            <TaskRow key={task.id} task={task} />
          ))}
        </Group>
      )}
      <Add date={date} isFuture={isFuture} />
    </>
  );
}

export default function DayScreen() {
  const { date = toIsoDate(new Date()) } = useLocalSearchParams<{ date?: string }>();
  const close = useClose();
  const calendar = useCalendar();
  const cycleDay = calendar.data?.days.find((day) => day.date === date)?.cycleDay;

  return (
    <Drawer
      title={formatWeekday(date)}
      subtitle={cycleDay ? `Cycle day ${cycleDay}` : undefined}
      onClose={close}>
      <Loaded query={calendar}>{(data) => <DayContent date={date} data={data} />}</Loaded>
    </Drawer>
  );
}
