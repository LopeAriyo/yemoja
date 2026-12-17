import type { Connection, CycleView } from '@yemoja/contract';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Face, isMood } from '@/components/ui/Face';
import { Panel } from '@/components/ui/Panel';
import { Loaded } from '@/components/ui/Status';
import { formatShort, formatWeekday } from '@/lib/format';
import { FLOW_LABELS } from '@/lib/labels';
import { useCycleView } from '@/lib/queries';
import { getCycleTitle } from '@/lib/stretch';

import { ConnectionCard } from './ConnectionCard';
import { CycleChart, type LayerId } from './CycleChart';
import { LayerKeys } from './LayerKeys';
import { Stepper } from './Stepper';

const FACE = 48;

/** What was logged on one day, in a sentence. */
function describeDay({ days }: CycleView, day: number): string {
  const { mood, flow, logged, isFuture } = days[day - 1]!;
  if (isFuture) return 'Still to come';
  const parts = [
    ...(isMood(mood) ? [`Felt ${mood.slice('mood_'.length)}`] : []),
    ...(flow ? [`${FLOW_LABELS[flow]} flow`] : []),
    ...logged,
  ];
  return parts.length > 0 ? parts.join(', ') : 'Nothing logged';
}

interface ExplorerProps {
  view: CycleView;
  day: number;
  onSelectDay: (day: number) => void;
}

function Explorer({ view, day, onSelectDay }: ExplorerProps) {
  const [hidden, setHidden] = useState<LayerId[]>([]);
  const { date, mood } = view.days[day - 1]!;
  const band = view.bands.find(({ from, to }) => day >= from && day <= to);
  const title = `Day ${day}${day === view.today ? ', today' : ''}`;
  const description = describeDay(view, day);

  return (
    <>
      {/* Tall enough for a busy day, so the graph stays still under the finger. */}
      <View className="min-h-[112px] flex-row items-center gap-4">
        {isMood(mood) ? (
          <Face mood={mood} size={FACE} />
        ) : (
          <View className="rounded-full bg-inset" style={{ width: FACE, height: FACE }} />
        )}
        <View className="flex-1">
          <Text className="type-h2 text-ink">{title}</Text>
          <Text className="type-small text-ink">
            {formatShort(date)}
            {band && `, ${band.phase.toLowerCase()} phase`}
          </Text>
          <Text className="type-small-strong text-ink" numberOfLines={3}>
            {description}
          </Text>
        </View>
      </View>
      <CycleChart
        view={view}
        hidden={hidden}
        phase={band?.phase}
        day={day}
        onSelectDay={onSelectDay}
        valueText={[title, formatWeekday(date), band && `${band.phase} phase`, description]
          .filter(Boolean)
          .join('. ')}
      />
      <Text className="type-small text-ink">
        Drag across the graph to see any day. The higher the mood line, the brighter you felt.
      </Text>
      <LayerKeys
        hormones={view.hormones}
        hidden={hidden}
        onToggle={(id) =>
          setHidden(hidden.includes(id) ? hidden.filter((item) => item !== id) : [...hidden, id])
        }
      />
      {band && (
        <View className="min-h-[84px] gap-1">
          <Text role="heading" aria-level={3} className="type-body-strong text-ink">
            {band.phase} phase
          </Text>
          <Text className="type-small text-ink">{band.summary}</Text>
        </View>
      )}
      <Text className="type-caption text-ink">
        The hormone lines are the usual pattern, not a measure of your own. Hormonal contraception changes it.
      </Text>
    </>
  );
}

interface PhaseCardProps {
  connections: Connection[];
  /** Brings the graph back into view. */
  onShowGraph: () => void;
}

export function PhaseCard({ connections, onShowGraph }: PhaseCardProps) {
  const [back, setBack] = useState(0);
  /** Kept while stepping, so the same day can be compared from cycle to cycle. */
  const [chosen, setChosen] = useState<number | null>(null);
  const cycle = useCycleView(back);

  return (
    <>
      <Panel>
        <Loaded query={cycle}>
          {(view) =>
            view && (
              <>
                <Stepper
                  title={getCycleTitle(back)}
                  dates={`${formatShort(view.from)} to ${formatShort(view.to)}`}
                  back={back}
                  hasEarlier={view.hasEarlier}
                  onStep={(next) => {
                    setChosen(chosen ?? view.today);
                    setBack(next);
                  }}
                />
                <Text className="type-small text-center text-ink">
                  {view.headline}. {view.comparison}.
                </Text>
                <Explorer
                  view={view}
                  day={Math.min(chosen ?? view.today ?? 1, view.days.length)}
                  onSelectDay={setChosen}
                />
              </>
            )
          }
        </Loaded>
      </Panel>
      {connections.map((connection) => (
        <ConnectionCard
          key={connection.id}
          connection={connection}
          onShow={(example) => {
            setBack(example.back);
            setChosen(example.day);
            onShowGraph();
          }}
        />
      ))}
    </>
  );
}
