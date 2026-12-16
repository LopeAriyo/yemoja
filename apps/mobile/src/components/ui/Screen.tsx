import { useRouter } from 'expo-router';
import { useState, type ReactNode, type Ref } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from './Button';
import { Header } from './Header';
import { IconButton } from './IconButton';
import { TextButton } from './TextButton';

const CONTENT = 'w-full max-w-[560px] self-center gap-8 px-5 py-6';

/** The demo line sits on every tab, so nobody mistakes this for real advice. */
export function DemoNote() {
  return (
    <Text className="type-caption-strong bg-primary px-4 py-1.5 text-center text-on-primary">
      This is a demo and not medical advice.
    </Text>
  );
}

interface TabScreenProps {
  title: string;
  children: ReactNode;
  /** Stays put under the scrolling part, such as the month grid. */
  footer?: ReactNode;
  /** For a screen that scrolls its own list. */
  isFixed?: boolean;
  scrollRef?: Ref<ScrollViewInstance>;
}

export function TabScreen({ title, children, footer, isFixed = false, scrollRef }: TabScreenProps) {
  const router = useRouter();

  return (
    <View className="flex-1 bg-page">
      <Header
        title={title}
        right={
          <View className="flex-row">
            <IconButton isNarrow icon="settings" label="Settings" onPress={() => router.push('/settings')} />
            <IconButton isNarrow icon="user" label="Account" onPress={() => router.push('/account')} />
          </View>
        }>
        <DemoNote />
      </Header>
      {isFixed ? (
        <View className="w-full max-w-[560px] flex-1 self-center">{children}</View>
      ) : (
        <ScrollView ref={scrollRef} className="flex-1" keyboardShouldPersistTaps="handled">
          <View className={CONTENT}>{children}</View>
        </ScrollView>
      )}
      {footer}
    </View>
  );
}

interface ModalScreenProps {
  title: string;
  children: ReactNode;
  footer?: ReactNode;
  onDelete?: () => void;
}

export function useClose() {
  const router = useRouter();
  // On web a screen can be opened by its address, with nothing behind it.
  return () => (router.canGoBack() ? router.back() : router.replace('/home'));
}

export function ModalScreen({ title, children, footer, onDelete }: ModalScreenProps) {
  const insets = useSafeAreaInsets();
  const close = useClose();
  const [isDeleting, setIsDeleting] = useState(false);

  return (
    <KeyboardAvoidingView className="flex-1 bg-page" behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Header
        title={title}
        left={onDelete && <IconButton icon="trash" label="Delete" onPress={() => setIsDeleting(true)} />}
        right={<IconButton icon="close" label="Close" onPress={close} />}
      />
      <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
        <View className={CONTENT}>{children}</View>
      </ScrollView>
      {(footer || isDeleting) && (
        <View
          className="items-center gap-3 bg-surface px-5 pt-4"
          style={{ paddingBottom: insets.bottom + 16 }}>
          {isDeleting ? (
            <>
              <Text role="alert" className="type-body text-center text-ink">
                Delete this for good?
              </Text>
              <Button label="Yes, delete it" onPress={() => onDelete?.()} />
              <TextButton label="Keep it" onPress={() => setIsDeleting(false)} />
            </>
          ) : (
            footer
          )}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}
