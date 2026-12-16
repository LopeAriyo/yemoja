import type { Journal } from '@yemoja/contract';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { JournalTile, TileGrid } from '@/components/journal/JournalTile';
import { MomentCards } from '@/components/journal/MomentCards';
import { Button } from '@/components/ui/Button';
import { Section } from '@/components/ui/Panel';
import { TabScreen } from '@/components/ui/Screen';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { useJournals, useMoments, useSend } from '@/lib/queries';

/** What the Journal opens with until there is one to write in. */
function ChooseJournals({ journals }: { journals: Journal[] }) {
  const send = useSend();
  const [chosen, setChosen] = useState<string[]>([]);
  const toggle = (id: string) =>
    setChosen((all) => (all.includes(id) ? all.filter((item) => item !== id) : [...all, id]));

  const start = async () => {
    for (const id of chosen) {
      await send.mutateAsync({ method: 'PATCH', path: `/journals/${id}`, body: { isActive: true } });
    }
  };

  return (
    <>
      <View className="gap-2 pt-4">
        <Text role="heading" aria-level={2} className="type-h1 text-center text-ink">
          What would you like to keep track of?
        </Text>
        <Text className="type-body text-center text-ink">
          Pick as many as you like. You can change this later.
        </Text>
      </View>
      <TileGrid>
        {journals.map(({ id, name, description }) => (
          <JournalTile
            key={id}
            id={id}
            name={name}
            description={description}
            isSelected={chosen.includes(id)}
            onPress={() => toggle(id)}
          />
        ))}
      </TileGrid>
      <View className="items-center gap-3">
        <ErrorText error={send.error} />
        <Button
          hasArrow
          label={send.isPending ? 'Setting up' : 'Next'}
          disabled={chosen.length === 0 || send.isPending}
          // The error is shown above, from the mutation itself.
          onPress={() => void start().catch(() => undefined)}
        />
      </View>
    </>
  );
}

function MyJournals({ journals }: { journals: Journal[] }) {
  const router = useRouter();
  const moments = useMoments();
  return (
    <>
      <Loaded query={moments}>{(cards) => <MomentCards cards={cards} />}</Loaded>
      <Section title="Your journals">
        <TileGrid>
          {[
            ...journals.map(({ id, name }) => (
              <JournalTile
                key={id}
                id={id}
                name={name}
                hint={`Write in ${name}`}
                onPress={() => router.push({ pathname: '/entry', params: { journalId: id } })}
              />
            )),
            <JournalTile
              key="add"
              id="add"
              name="Add or edit"
              hint="Add or edit journals"
              onPress={() => router.push('/journals')}
            />,
          ]}
        </TileGrid>
      </Section>
    </>
  );
}

export default function JournalScreen() {
  const journals = useJournals();
  return (
    <TabScreen title="Journal">
      <Loaded query={journals}>
        {(all) => {
          const active = all.filter(({ isActive }) => isActive);
          return active.length > 0 ? <MyJournals journals={active} /> : <ChooseJournals journals={all} />;
        }}
      </Loaded>
    </TabScreen>
  );
}
