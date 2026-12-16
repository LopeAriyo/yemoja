import { Text } from 'react-native';

import { TabScreen } from '@/components/ui/Screen';
import { useSession } from '@/lib/session';

export default function HomeScreen() {
  const { session } = useSession();
  if (!session) return null;

  return (
    <TabScreen title="Home">
      <Text className="type-display text-center text-ink">{session.persona.name}</Text>
    </TabScreen>
  );
}
