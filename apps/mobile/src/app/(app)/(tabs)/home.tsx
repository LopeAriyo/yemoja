import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { CheckInCard } from '@/components/home/CheckInCard';
import { CycleSection } from '@/components/home/CycleSection';
import { SuggestionCard } from '@/components/home/SuggestionCard';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Panel';
import { TabScreen } from '@/components/ui/Screen';
import { Loaded } from '@/components/ui/Status';
import { formatWeekday } from '@/lib/format';
import { useHome } from '@/lib/queries';

export default function HomeScreen() {
  const router = useRouter();
  const home = useHome();

  return (
    <TabScreen title="Home">
      <Loaded query={home}>
        {({ greeting, name, date, cycle, suggestions, checkIn }) => (
          <>
            <View className="items-center">
              <Text className="type-display m-[5px] p-[5px] text-center text-ink">
                <Text className="text-muted">{greeting},</Text>
                {'\n'}
                {name}
              </Text>
              <Text className="type-h2 m-[5px] p-[5px] text-center leading-6 text-ink">
                {formatWeekday(date)}
              </Text>
              {cycle ? (
                // A new period moves today, so the wheel starts again from there.
                <CycleSection key={`${cycle.days[0]?.date}-${cycle.today}`} cycle={cycle} />
              ) : (
                <Button label="Log your first period" onPress={() => router.push('/period')} />
              )}
            </View>
            <CheckInCard {...checkIn} />
            {suggestions.length > 0 && (
              <Section title="For you">
                {suggestions.map((suggestion) => (
                  <SuggestionCard key={suggestion.key} suggestion={suggestion} />
                ))}
              </Section>
            )}
          </>
        )}
      </Loaded>
    </TabScreen>
  );
}
