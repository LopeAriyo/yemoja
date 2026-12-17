import { Text, View } from 'react-native';

import { Button } from './Button';

interface MessageScreenProps {
  title: string;
  body: string;
  action: string;
  onPress: () => void;
}

/** One message and one way on, for when there is nothing else to show. */
export function MessageScreen({ title, body, action, onPress }: MessageScreenProps) {
  return (
    <View className="flex-1 items-center justify-center gap-6 bg-page px-6" role="alert">
      <Text role="heading" aria-level={1} className="type-h1 text-center text-ink">
        {title}
      </Text>
      <Text className="type-body max-w-[420px] text-center text-ink">{body}</Text>
      <Button label={action} onPress={onPress} />
    </View>
  );
}
