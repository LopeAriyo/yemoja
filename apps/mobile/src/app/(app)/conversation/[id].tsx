import type { Conversation, MessageInput } from '@yemoja/contract';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, View, type ScrollViewInstance } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ChatInput } from '@/components/chat/ChatInput';
import { MessageBubble, Thinking } from '@/components/chat/MessageBubble';
import { Prompts } from '@/components/chat/Prompts';
import { ReviewForm } from '@/components/chat/ReviewForm';
import { Header } from '@/components/ui/Header';
import { IconButton } from '@/components/ui/IconButton';
import { DemoNote, useClose } from '@/components/ui/Screen';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { useConversation, useSendToChat } from '@/lib/queries';

function Thread({ conversation }: { conversation: Conversation }) {
  const { id, messages, chips, review } = conversation;
  const scroll = useRef<ScrollViewInstance>(null);
  const send = useSendToChat();
  const [said, setSaid] = useState('');
  const sizes = useRef({ turn: 0, content: 0, view: 0 });
  const lastSaid = messages.findLastIndex(({ from }) => from === 'user');

  // Opens on the start of the newest turn, so a long plan is read from the top.
  const showTurn = () => {
    const { turn, content, view } = sizes.current;
    scroll.current?.scrollTo({ y: Math.max(0, Math.min(turn, content - view)), animated: true });
  };

  const say = (text: string, body: MessageInput) => {
    setSaid(text);
    send.mutate({ path: `/conversations/${id}/messages`, body });
  };

  return (
    <>
      <ScrollView
        ref={scroll}
        className="flex-1"
        keyboardShouldPersistTaps="handled"
        onLayout={({ nativeEvent }) => {
          sizes.current.view = nativeEvent.layout.height;
          showTurn();
        }}
        onContentSizeChange={(_width, height) => {
          sizes.current.content = height;
          showTurn();
        }}>
        <View className="w-full max-w-[560px] gap-3 self-center px-5 py-6">
          <View role="log" aria-live="polite" className="gap-3">
            {messages.map((message, index) => (
              <View
                key={message.id}
                onLayout={
                  index === lastSaid
                    ? ({ nativeEvent }) => {
                        sizes.current.turn = nativeEvent.layout.y;
                        showTurn();
                      }
                    : undefined
                }>
                <MessageBubble message={message} />
              </View>
            ))}
            {send.isPending && said !== '' && (
              <MessageBubble message={{ from: 'user', text: said, card: null }} />
            )}
            {send.isPending && <Thinking />}
          </View>
          <ErrorText error={send.error} />
          {review && (
            <ReviewForm
              // A new offer starts a new form.
              key={messages.at(-1)?.id}
              items={review.items}
              isSaving={send.isPending}
              onConfirm={(items) => {
                setSaid('');
                send.mutate({ path: `/conversations/${id}/review`, body: { items } });
              }}
            />
          )}
        </View>
      </ScrollView>
      {!send.isPending && <Prompts prompts={chips} onPick={(chip) => say(chip.label, { chip: chip.id })} />}
      <ChatInput isSending={send.isPending} onSend={(text) => say(text, { text })} />
    </>
  );
}

export default function ConversationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const insets = useSafeAreaInsets();
  const close = useClose();
  const conversation = useConversation(id);

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-page"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      style={{ paddingBottom: insets.bottom }}>
      <Header title="Chat" left={<IconButton icon="left" label="Back" onPress={close} />}>
        <DemoNote />
      </Header>
      <Loaded query={conversation}>{(data) => <Thread conversation={data} />}</Loaded>
    </KeyboardAvoidingView>
  );
}
