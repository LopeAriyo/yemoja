import type { DayLog, Task } from '@yemoja/contract';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Text, View } from 'react-native';

import { DayLogCard } from '@/components/calendar/DayLogCard';
import { Legend } from '@/components/calendar/Legend';
import { MonthCalendar, type CalendarMode } from '@/components/calendar/MonthCalendar';
import { TaskRow } from '@/components/calendar/TaskRow';
import { TabScreen } from '@/components/ui/Screen';
import { SearchField } from '@/components/ui/SearchField';
import { Segments } from '@/components/ui/Segments';
import { Loaded } from '@/components/ui/Status';
import { toIsoDate } from '@/lib/format';
import { useCalendar, useHistory, useUpcoming } from '@/lib/queries';

type ListId = 'past' | 'upcoming';
type Row = { kind: 'past'; log: DayLog } | { kind: 'upcoming'; task: Task };

const MODES: { id: CalendarMode; label: string }[] = [
  { id: 'period', label: 'Period' },
  { id: 'mood', label: 'Mood' },
];
const LISTS: { id: ListId; label: string }[] = [
  { id: 'past', label: 'Past entries' },
  { id: 'upcoming', label: 'Upcoming' },
];

function Months() {
  const router = useRouter();
  const calendar = useCalendar();
  // Kept in the address, so Insights can open the calendar on moods.
  const { show } = useLocalSearchParams<{ show?: string }>();
  const mode: CalendarMode = show === 'mood' ? 'mood' : 'period';

  return (
    <View className="gap-5">
      <Segments
        label="Show on the calendar"
        options={MODES}
        selected={mode}
        onSelect={(next) => router.setParams({ show: next })}
      />
      <Loaded query={calendar}>
        {({ days, prediction }) => (
          <>
            <MonthCalendar
              days={days}
              mode={mode}
              today={toIsoDate(new Date())}
              onSelect={(date) => router.push({ pathname: '/day', params: { date } })}
            />
            {mode === 'period' && (
              <View className="gap-3">
                {prediction && (
                  <Text className="type-small-strong text-ink">Next period due {prediction.label}</Text>
                )}
                <Legend />
              </View>
            )}
          </>
        )}
      </Loaded>
    </View>
  );
}

export default function CalendarScreen() {
  const [search, setSearch] = useState('');
  const [list, setList] = useState<ListId>('past');
  const history = useHistory(search);
  const upcoming = useUpcoming(search);
  const query = list === 'past' ? history : upcoming;

  const rows: Row[] =
    list === 'past'
      ? (history.data ?? []).map((log) => ({ kind: 'past', log }))
      : (upcoming.data ?? []).map((task) => ({ kind: 'upcoming', task }));
  const nothing = list === 'past' ? 'Nothing logged yet.' : 'Nothing coming up.';

  return (
    <TabScreen title="Calendar" isFixed>
      {/* One list for the whole page, so months of entries scroll without drawing them all. */}
      <FlatList
        className="flex-1"
        contentContainerStyle={{ gap: 12, paddingHorizontal: 20, paddingVertical: 20 }}
        keyboardShouldPersistTaps="handled"
        data={rows}
        keyExtractor={(row) => (row.kind === 'past' ? row.log.date : row.task.id)}
        renderItem={({ item }) =>
          item.kind === 'past' ? <DayLogCard log={item.log} /> : <TaskRow task={item.task} />
        }
        ListHeaderComponent={
          <View className="gap-8 pb-2">
            <Months />
            <View className="gap-3">
              <SearchField
                label={list === 'past' ? 'Search past entries' : 'Search what’s coming up'}
                value={search}
                onChangeText={setSearch}
              />
              <Segments label="Show in the list" options={LISTS} selected={list} onSelect={setList} />
            </View>
          </View>
        }
        ListEmptyComponent={
          <Loaded<unknown> query={query}>
            {() => (
              <Text className="type-body py-8 text-center text-ink">
                {search.trim() ? 'Nothing matches that.' : nothing}
              </Text>
            )}
          </Loaded>
        }
      />
    </TabScreen>
  );
}
