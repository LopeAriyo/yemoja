import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';

import { useColours } from '@/theme/ThemeProvider';

import { Button } from './Button';

interface LoadedProps<Data> {
  query: UseQueryResult<Data>;
  children: (data: Data) => ReactNode;
}

/** The wait, the failure and the content, handled the same on every screen. */
export function Loaded<Data>({ query, children }: LoadedProps<Data>) {
  const colours = useColours();
  if (query.data !== undefined) return children(query.data);
  if (query.error) {
    return (
      <View className="items-center gap-5 px-6 py-16" role="alert">
        <Text className="type-body text-center text-ink">{query.error.message}</Text>
        <Button size="small" label="Try again" onPress={() => void query.refetch()} />
      </View>
    );
  }
  return (
    <View className="items-center py-16">
      <ActivityIndicator color={colours.primary} size="large" accessibilityLabel="Loading" />
    </View>
  );
}

export function ErrorText({ error }: { error: Error | null }) {
  if (!error) return null;
  return (
    <Text role="alert" className="type-small-strong text-center text-error">
      {error.message}
    </Text>
  );
}
