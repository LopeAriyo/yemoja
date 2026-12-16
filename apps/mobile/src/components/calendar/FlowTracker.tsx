import type { Flow, PeriodDay } from '@yemoja/contract';
import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { Droplet } from '@/components/ui/Droplet';
import { IconChoices } from '@/components/ui/IconChoices';
import { ErrorText } from '@/components/ui/Status';
import { COLLECTION_LABELS, FLOW_LABELS, toOptions } from '@/lib/labels';
import { useSend } from '@/lib/queries';

const EXTRAS = [{ id: 'clots', label: 'Blood clots' }] as const;

/** Saves with every tap. Tapping the chosen flow again clears the day. */
export function FlowTracker({ date, logged }: { date: string; logged: PeriodDay | null }) {
  const send = useSend();
  // Kept here too, so quick taps build on each other and not on the last save.
  const [day, setDay] = useState(logged);

  const save = (next: PeriodDay | null) => {
    const before = day;
    setDay(next);
    send.mutate(
      next
        ? { method: 'POST', path: '/period-days', body: next }
        : { method: 'DELETE', path: `/period-days/${date}` },
      { onError: () => setDay(before) },
    );
  };
  const pick = (flow: Flow) =>
    save(day?.flow === flow ? null : { collections: [], clots: false, ...day, date, flow });

  return (
    <View className="gap-6">
      <View role="radiogroup" aria-label="Period flow" className="gap-3">
        <Text className="type-body-strong text-ink">Period flow</Text>
        <View className="flex-row gap-2">
          {toOptions(FLOW_LABELS).map(({ id, label }) => {
            const isSelected = day?.flow === id;
            return (
              <Pressable
                key={id}
                role="radio"
                aria-checked={isSelected}
                aria-label={label}
                onPress={() => pick(id)}
                className="flex-1 items-center gap-1.5 active:opacity-70">
                <View className={`h-24 w-full rounded-3xl p-1 ${isSelected ? 'bg-primary' : 'bg-field'}`}>
                  <View className="flex-1 items-center justify-center rounded-[20px] bg-field">
                    <Droplet flow={id} size={58} />
                  </View>
                </View>
                <Text
                  className={`text-center text-ink ${isSelected ? 'type-caption-strong' : 'type-caption'}`}
                  maxFontSizeMultiplier={1.4}>
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>
      {day && (
        <>
          <IconChoices
            label="What did you use?"
            pick="many"
            options={toOptions(COLLECTION_LABELS)}
            selected={day.collections}
            onToggle={(id) =>
              save({
                ...day,
                collections: day.collections.includes(id)
                  ? day.collections.filter((item) => item !== id)
                  : [...day.collections, id],
              })
            }
          />
          <IconChoices
            label="Anything else?"
            pick="many"
            options={[...EXTRAS]}
            selected={day.clots ? ['clots'] : []}
            onToggle={() => save({ ...day, clots: !day.clots })}
          />
        </>
      )}
      <ErrorText error={send.error} />
    </View>
  );
}
