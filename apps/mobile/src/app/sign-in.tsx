import { useMutation } from '@tanstack/react-query';
import type { Persona, SessionInput } from '@yemoja/contract';
import { useRouter } from 'expo-router';
import { Text } from 'react-native';

import { Card } from '@/components/ui/Card';
import { EntryScreen } from '@/components/ui/EntryScreen';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { useOwnAccounts, usePersonas } from '@/lib/queries';
import { useSession } from '@/lib/session';

interface PersonCardProps {
  persona: Persona;
  isStarting: boolean;
  onPress: () => void;
}

function PersonCard({ persona: { name, age, focus, story }, isStarting, onPress }: PersonCardProps) {
  return (
    <Card label={`Continue as ${name}. ${focus}. ${story}`} onPress={onPress}>
      <Text className="type-h3 text-ink">{isStarting ? 'Getting things ready' : `Continue as ${name}`}</Text>
      <Text className="type-small-strong mt-1 text-ink">
        {age}, {focus}
      </Text>
      <Text className="type-small mt-2 text-ink">{story}</Text>
    </Card>
  );
}

function GroupHeading({ children }: { children: string }) {
  return (
    <Text role="heading" aria-level={2} className="type-h2 mt-2 text-ink">
      {children}
    </Text>
  );
}

export default function SignInScreen() {
  const router = useRouter();
  const { start } = useSession();
  const personas = usePersonas();
  const own = useOwnAccounts().data ?? [];
  const signIn = useMutation({
    mutationFn: ({ input }: { id: string; input: SessionInput }) => start(input),
    onSuccess: () => {
      // Leaves no welcome screen behind Home for the back gesture to find.
      if (router.canDismiss()) router.dismissAll();
      router.replace('/home');
    },
  });
  const renderPerson = (persona: Persona, input: SessionInput) => (
    <PersonCard
      key={persona.id}
      persona={persona}
      isStarting={signIn.isPending && signIn.variables.id === persona.id}
      onPress={() => !signIn.isPending && signIn.mutate({ id: persona.id, input })}
    />
  );

  return (
    <EntryScreen title="Sign in" onBack={() => (router.canGoBack() ? router.back() : router.replace('/'))}>
      <Text className="type-body text-ink">Choose who to continue as. You don’t need a password.</Text>
      <ErrorText error={signIn.error} />
      {own.length > 0 && (
        <>
          <GroupHeading>Your accounts</GroupHeading>
          {own.map(({ persona, quiz }) => renderPerson(persona, { quiz }))}
          <GroupHeading>People to explore</GroupHeading>
        </>
      )}
      <Loaded query={personas}>
        {(people) => people.map((persona) => renderPerson(persona, { personaId: persona.id }))}
      </Loaded>
    </EntryScreen>
  );
}
