import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { FlatList, Text, View } from 'react-native';

import { DayLogCard } from '@/components/calendar/DayLogCard';
import { Legend } from '@/components/calendar/Legend';
import { MonthCalendar, type CalendarMode } from '@/components/calendar/MonthCalendar';
import { TabScreen } from '@/components/ui/Screen';
import { SearchField } from '@/components/ui/SearchField';
import { Segments } from '@/components/ui/Segments';
import { Loaded } from '@/components/ui/Status';
import { toIsoDate } from '@/lib/format';
import { useCalendar, useHistory } from '@/lib/queries';

const MODES: { id: CalendarMode; label: string }[] = [
  { id: 'period', label: 'Period' },
  { id: 'mood', label: 'Mood' },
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
  const history = useHistory(search);

  return (
    <TabScreen title="Calendar" isFixed>
      {/* One list for the whole page, so months of entries scroll without drawing them all. */}
      <FlatList
        className="flex-1"
        contentContainerStyle={{ gap: 12, paddingHorizontal: 20, paddingVertical: 20 }}
        keyboardShouldPersistTaps="handled"
        data={history.data ?? []}
        keyExtractor={({ date }) => date}
        renderItem={({ item }) => <DayLogCard log={item} />}
        ListHeaderComponent={
          <View className="gap-8 pb-2">
            <Months />
            <View className="gap-3">
              <SearchField label="Search past entries" value={search} onChangeText={setSearch} />
            </View>
          </View>
        }
        ListEmptyComponent={
          <Loaded query={history}>
            {() => (
              <Text className="type-body py-8 text-center text-ink">
                {search.trim() ? 'Nothing matches that.' : 'Nothing logged yet.'}
              </Text>
            )}
          </Loaded>
        }
      />
    </TabScreen>
  );
}
