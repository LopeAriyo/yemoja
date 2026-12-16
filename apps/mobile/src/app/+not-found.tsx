import { useRouter } from 'expo-router';

import { MessageScreen } from '@/components/ui/MessageScreen';

export default function NotFoundScreen() {
  const router = useRouter();
  return (
    <MessageScreen
      title="I can’t find that page"
      body="It may have moved, or the link could be wrong."
      action="Go to the start"
      onPress={() => router.replace('/')}
    />
  );
}
