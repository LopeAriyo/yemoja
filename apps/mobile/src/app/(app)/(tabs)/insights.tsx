import { useRef } from 'react';
import { Text, View, type ScrollViewInstance } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { CycleOverview } from '@/components/insights/CycleOverview';
import { CycleStats } from '@/components/insights/CycleStats';
import { FlowCard } from '@/components/insights/FlowCard';
import { History } from '@/components/insights/History';
import { PatternCard } from '@/components/insights/PatternCard';
import { PhaseCard } from '@/components/insights/PhaseCard';
import { PhaseGrid } from '@/components/insights/PhaseGrid';
import { Reports } from '@/components/insights/Reports';
import { Panel, Section } from '@/components/ui/Panel';
import { TabScreen } from '@/components/ui/Screen';
import { Loaded } from '@/components/ui/Status';
import { formatShort } from '@/lib/format';
import { useInsights } from '@/lib/queries';

export default function InsightsScreen() {
  const insights = useInsights();
  const reducedMotion = useReducedMotion();
  const scroll = useRef<ScrollViewInstance>(null);
  const graphTop = useRef(0);

  return (
    <TabScreen title="Insights" scrollRef={scroll}>
      <Loaded query={insights}>
        {({ stats, statCycles, cycles, connections, symptoms, symptomsFrom, phases, patterns }) => (
          <>
            <Section title="Your averages">
              <CycleStats stats={stats} statCycles={statCycles} />
            </Section>
            {cycles.length > 0 && (
              <Section title="Flow">
                <FlowCard cycles={cycles} />
              </Section>
            )}
            {cycles.length > 0 && (
              <View
                onLayout={({ nativeEvent }) => {
                  graphTop.current = nativeEvent.layout.y;
                }}>
                <Section title="Cycle phase">
                  <PhaseCard
                    connections={connections}
                    onShowGraph={() =>
                      scroll.current?.scrollTo({ y: graphTop.current, animated: !reducedMotion })
                    }
                  />
                </Section>
              </View>
            )}
            {symptoms.length > 0 && (
              <Section title="Symptoms by phase">
                <Panel>
                  <Text className="type-small text-ink">
                    {statCycles > 0
                      ? `Your last ${statCycles} ${statCycles === 1 ? 'cycle' : 'cycles'} and this one added together, from ${formatShort(symptomsFrom)} to today.`
                      : `This cycle so far, from ${formatShort(symptomsFrom)} to today.`}{' '}
                    The number is how many days you logged the symptom in that phase.
                  </Text>
                  <PhaseGrid symptoms={symptoms} phases={phases} />
                </Panel>
              </Section>
            )}
            <Section title="Patterns">
              {patterns.length > 0 ? (
                patterns.map((pattern) => <PatternCard key={pattern.key} pattern={pattern} />)
              ) : (
                <Text className="type-body text-ink">
                  I need at least 3 logged cycles before I can spot a pattern.
                </Text>
              )}
            </Section>
            <Section title="History">
              <History cycles={cycles} />
            </Section>
            {cycles.length > 0 && (
              <Section title="At a glance">
                <CycleOverview />
              </Section>
            )}
          </>
        )}
      </Loaded>
      <Reports />
    </TabScreen>
  );
}
