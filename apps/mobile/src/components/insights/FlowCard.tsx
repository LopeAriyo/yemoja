import type { CycleBar, Flow } from '@yemoja/contract';
import { useState } from 'react';
import { Text, useWindowDimensions, View } from 'react-native';

import { Droplet } from '@/components/ui/Droplet';
import { Face, isMood, type MoodId } from '@/components/ui/Face';
import { Panel } from '@/components/ui/Panel';
import { Segments } from '@/components/ui/Segments';
import { TextButton } from '@/components/ui/TextButton';
import { formatShort } from '@/lib/format';
import { FLOW_LABELS } from '@/lib/labels';

import { Key } from './Key';

type FlowView = 'period' | 'mood';
const VIEWS: { id: FlowView; label: string }[] = [
  { id: 'period', label: 'Period flow' },
  { id: 'mood', label: 'Mood flow' },
];
const FLOWS = Object.keys(FLOW_LABELS) as Flow[];
const CYCLES_SHOWN = 4;
const LARGEST_MARK = 32;
const LABEL_WIDTH = 56;
/** The padding of the page and the panel, on both sides. */
const PADDING = 80;
const PAGE_WIDTH = 560;

const getMoodName = (mood: MoodId) => mood.slice('mood_'.length);
const capitalise = (text: string) => text.slice(0, 1).toUpperCase() + text.slice(1);

/** The days of each period side by side, as blood or as moods. */
export function FlowCard({ cycles }: { cycles: CycleBar[] }) {
  const [view, setView] = useState<FlowView>('period');
  const [isAll, setIsAll] = useState(false);
  const { width } = useWindowDimensions();
  const shown = isAll ? cycles : cycles.slice(0, CYCLES_SHOWN);
  const longest = Math.max(...shown.map(({ periodLength }) => periodLength));
  const size = Math.min(
    LARGEST_MARK,
    Math.floor((Math.min(width, PAGE_WIDTH) - PADDING - LABEL_WIDTH) / longest) - 2,
  );
  const moodsShown = [...new Set(shown.flatMap(({ moods }) => moods))].filter(isMood);

  const describe = ({ flows, moods }: CycleBar) =>
    flows.map((flow, index) => {
      const mood = moods[index] ?? null;
      const moodName = isMood(mood) ? getMoodName(mood) : null;
      const flowName = flow && FLOW_LABELS[flow].toLowerCase();
      return `Day ${index + 1}, ${(view === 'period' ? flowName : moodName) ?? 'not logged'}`;
    });

  return (
    <Panel>
      <Segments isInset label="Show each period as" options={VIEWS} selected={view} onSelect={setView} />
      <View className="gap-2">
        {shown.map((cycle) => (
          <View
            key={cycle.startDate}
            accessible
            role="img"
            aria-label={`Period from ${formatShort(cycle.startDate)}. ${describe(cycle).join('. ')}`}
            className="flex-row items-center">
            <Text className="type-caption text-ink" style={{ width: LABEL_WIDTH }}>
              {formatShort(cycle.startDate)}
            </Text>
            {Array.from({ length: longest }, (_, index) => {
              const flow = cycle.flows[index] ?? null;
              const mood = cycle.moods[index] ?? null;
              return (
                <View key={index} className="flex-1 items-center justify-center" style={{ height: size }}>
                  {view === 'period' && flow && <Droplet flow={flow} size={size} />}
                  {view === 'mood' && isMood(mood) && <Face mood={mood} size={size - 4} />}
                  {index < cycle.periodLength && !(view === 'period' ? flow : mood) && (
                    <View className="h-2 w-2 rounded-full bg-inset" />
                  )}
                </View>
              );
            })}
          </View>
        ))}
        <View className="flex-row" aria-hidden>
          <Text className="type-caption text-muted" style={{ width: LABEL_WIDTH }}>
            Day
          </Text>
          {Array.from({ length: longest }, (_, index) => (
            <Text
              key={index}
              className="type-caption flex-1 text-center text-muted"
              maxFontSizeMultiplier={1.2}>
              {index + 1}
            </Text>
          ))}
        </View>
      </View>
      <View className="flex-row flex-wrap items-center gap-x-4 gap-y-2">
        {view === 'period'
          ? FLOWS.map((flow) => (
              <Key key={flow} label={FLOW_LABELS[flow]}>
                <Droplet flow={flow} size={24} />
              </Key>
            ))
          : moodsShown.map((mood) => (
              <Key key={mood} label={capitalise(getMoodName(mood))}>
                <Face mood={mood} size={20} />
              </Key>
            ))}
        {view === 'mood' && moodsShown.length === 0 && (
          <Text className="type-small text-ink">No moods logged on these days.</Text>
        )}
      </View>
      {cycles.length > CYCLES_SHOWN && (
        <View className="-my-3">
          <TextButton
            label={isAll ? 'Show fewer' : `Show all ${cycles.length} periods`}
            onPress={() => setIsAll(!isAll)}
          />
        </View>
      )}
    </Panel>
  );
}
