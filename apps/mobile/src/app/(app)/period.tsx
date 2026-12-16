import type { Period, PeriodDay } from '@yemoja/contract';
import { addDays, parseISO } from 'date-fns';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chips } from '@/components/ui/Chips';
import { DateField } from '@/components/ui/DateField';
import { Panel, Section } from '@/components/ui/Panel';
import { ModalScreen, useClose } from '@/components/ui/Screen';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { formatShort, toIsoDate } from '@/lib/format';
import { COLLECTION_LABELS, FLOW_LABELS, toOptions } from '@/lib/labels';
import { useCalendar, useSend } from '@/lib/queries';

/** The server turns away anything longer, so the form stops there too. */
const MAX_DAYS = 14;

function listDates(from: string, to: string): string[] {
  const dates: string[] = [];
  for (let date = from; date <= to && dates.length < MAX_DAYS; date = toIsoDate(addDays(parseISO(date), 1))) {
    dates.push(date);
  }
  return dates;
}

interface PeriodFormProps {
  period?: Period;
  date: string;
}

function PeriodForm({ period, date }: PeriodFormProps) {
  const close = useClose();
  const send = useSend();
  const today = toIsoDate(new Date());
  const [startDate, setStartDate] = useState(period?.startDate ?? date);
  const [endDate, setEndDate] = useState(period ? period.endDate : null);
  const [days, setDays] = useState<Record<string, PeriodDay>>(() =>
    Object.fromEntries((period?.days ?? []).map((day) => [day.date, day])),
  );
  const dates = listDates(startDate, endDate ?? today);
  const [chosen, setChosen] = useState(period && date >= period.startDate ? date : startDate);
  const open = dates.includes(chosen) ? chosen : dates[0];
  const current = open ? days[open] : undefined;

  const change = (update: Partial<PeriodDay>) => {
    if (!open) return;
    setDays((all) => ({
      ...all,
      [open]: { flow: 'medium', collections: [], clots: false, ...all[open], ...update, date: open },
    }));
  };
  const clear = () => {
    if (open) setDays(({ [open]: _removed, ...rest }) => rest);
  };

  const save = () =>
    send.mutate(
      {
        method: period ? 'PUT' : 'POST',
        path: period ? `/periods/${period.id}` : '/periods',
        body: { startDate, endDate, days: dates.flatMap((item) => days[item] ?? []) },
      },
      { onSuccess: close },
    );

  return (
    <ModalScreen
      title="Period"
      onDelete={
        period &&
        (() => send.mutate({ method: 'DELETE', path: `/periods/${period.id}` }, { onSuccess: close }))
      }
      footer={
        <>
          <ErrorText error={send.error} />
          <Button label={send.isPending ? 'Saving' : 'Save'} disabled={send.isPending} onPress={save} />
        </>
      }>
      <DateField label="First day" value={startDate} onChange={setStartDate} />
      <Chips
        label="Has it finished?"
        pick="one"
        options={[
          { id: 'no', label: 'Still going' },
          { id: 'yes', label: 'It’s finished' },
        ]}
        selected={[endDate ? 'yes' : 'no']}
        onToggle={(id) => setEndDate(id === 'yes' ? (endDate ?? today) : null)}
      />
      {endDate && <DateField label="Last day" value={endDate} onChange={setEndDate} />}
      {open && (
        <Section title="Day by day">
          <Chips
            label="Which day?"
            pick="one"
            options={dates.map((item) => ({
              id: item,
              label: days[item]
                ? `${formatShort(item)}, ${FLOW_LABELS[days[item].flow].toLowerCase()}`
                : formatShort(item),
            }))}
            selected={[open]}
            onToggle={setChosen}
          />
          <Panel>
            <Chips
              label="Flow"
              pick="one"
              options={toOptions(FLOW_LABELS)}
              selected={current ? [current.flow] : []}
              onToggle={(flow) => (current?.flow === flow ? clear() : change({ flow }))}
            />
            {current ? (
              <>
                <Chips
                  label="What did you use?"
                  pick="many"
                  options={toOptions(COLLECTION_LABELS)}
                  selected={current.collections}
                  onToggle={(id) =>
                    change({
                      collections: current.collections.includes(id)
                        ? current.collections.filter((item) => item !== id)
                        : [...current.collections, id],
                    })
                  }
                />
                <Chips
                  label="Anything else?"
                  pick="many"
                  options={[{ id: 'clots', label: 'Blood clots' }]}
                  selected={current.clots ? ['clots'] : []}
                  onToggle={() => change({ clots: !current.clots })}
                />
              </>
            ) : (
              <Text className="type-small text-ink">Pick a flow to add more about this day.</Text>
            )}
          </Panel>
        </Section>
      )}
    </ModalScreen>
  );
}

export default function PeriodScreen() {
  const { id, date } = useLocalSearchParams<{ id?: string; date?: string }>();
  const today = toIsoDate(new Date());
  const query = useCalendar();

  if (!id) return <PeriodForm date={date ?? today} />;
  return (
    <View className="flex-1 bg-page">
      <Loaded query={query}>
        {({ periods }) => {
          const period = periods.find((item) => item.id === id);
          return <PeriodForm key={period?.id ?? 'new'} period={period} date={period?.startDate ?? today} />;
        }}
      </Loaded>
    </View>
  );
}
