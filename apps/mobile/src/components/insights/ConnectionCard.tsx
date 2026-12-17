import type { Connection } from '@yemoja/contract';
import * as Linking from 'expo-linking';
import { Text, View } from 'react-native';

import { Card } from '@/components/ui/Card';
import { TextButton } from '@/components/ui/TextButton';

interface ConnectionCardProps {
  connection: Connection;
  onShow: (example: Connection['example']) => void;
}

/** Two things that keep turning up together, what it can mean, and where that comes from. */
export function ConnectionCard({ connection, onShow }: ConnectionCardProps) {
  const { title, evidence, explanation, source, example } = connection;
  return (
    <Card>
      <Text role="heading" aria-level={3} className="type-body-strong text-ink">
        {title}
      </Text>
      <Text className="type-small mt-1 text-ink">{evidence}</Text>
      <Text className="type-small mt-3 text-ink">{explanation}</Text>
      <View className="mt-1 flex-row flex-wrap gap-x-6">
        <TextButton
          label="See it on the graph"
          hint={`See ${title.toLowerCase()} on the graph`}
          onPress={() => onShow(example)}
        />
        <TextButton
          label="Read more from the NHS"
          hint={source.label}
          onPress={() => void Linking.openURL(source.url)}
        />
      </View>
    </Card>
  );
}
