import { useMutation } from '@tanstack/react-query';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Panel } from '@/components/ui/Panel';
import { ModalScreen } from '@/components/ui/Screen';
import { useSession } from '@/lib/session';

export default function AccountScreen() {
  const { session, signOut } = useSession();
  const leave = useMutation({ mutationFn: signOut });
  if (!session) return null;
  const { name, age, focus, story } = session.persona;

  return (
    <ModalScreen title="Account">
      <Panel>
        <Text className="type-h2 text-ink">
          {name}, {age}
        </Text>
        <Text className="type-small-strong text-muted">{focus}</Text>
        <Text className="type-body text-ink">{story}</Text>
      </Panel>
      <Text className="type-body text-ink">
        This is a demo that starts with example data. Anything you add is only seen by you, and it’s deleted
        when you sign out or after a day.
      </Text>
      <View className="items-center">
        <Button label="Sign Out" disabled={leave.isPending} onPress={() => leave.mutate()} />
      </View>
    </ModalScreen>
  );
}
