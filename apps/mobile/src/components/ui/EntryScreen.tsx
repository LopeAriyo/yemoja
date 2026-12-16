import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Header } from './Header';
import { IconButton } from './IconButton';
import { DemoNote } from './Screen';

interface EntryScreenProps {
  title: string;
  onBack: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

/** The screens before the app itself, which go back and not close. */
export function EntryScreen({ title, onBack, children, footer }: EntryScreenProps) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView className="flex-1 bg-page" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header title={title} left={<IconButton icon="left" label="Back" onPress={onBack} />}>
        <DemoNote />
      </Header>
      <ScrollView
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: footer ? 0 : insets.bottom + 24 }}>
        <View className="w-full max-w-[560px] gap-4 self-center px-5 py-6">{children}</View>
      </ScrollView>
      {footer && (
        <View
          className="items-center gap-3 bg-surface px-5 pt-4"
          style={{ paddingBottom: insets.bottom + 16 }}>
          {footer}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
