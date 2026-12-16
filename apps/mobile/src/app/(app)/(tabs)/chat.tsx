import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { ChatInput } from '@/components/chat/ChatInput';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Section } from '@/components/ui/Panel';
import { TabScreen } from '@/components/ui/Screen';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { TextButton } from '@/components/ui/TextButton';
import { formatShort } from '@/lib/format';
import { useConversations, useSend, useSendToChat } from '@/lib/queries';

export default function ChatScreen() {
  const router = useRouter();
  const conversations = useConversations();
  const chat = useSendToChat();
  const clear = useSend();
  const [isClearing, setIsClearing] = useState(false);

  const open = (id: string) => router.push({ pathname: '/conversation/[id]', params: { id } });
  const start = (body: { text?: string }) =>
    chat.mutate({ path: '/conversations', body }, { onSuccess: ({ id }) => open(id) });

  return (
    <TabScreen
      title="Chat"
      footer={<ChatInput isSending={chat.isPending} onSend={(text) => start({ text })} />}>
      <View className="items-center gap-4">
        <Text className="type-body text-center text-ink">
          I can help you book your smear test, get ready for an appointment, or plan for your next period.
        </Text>
        <Button
          label={chat.isPending ? 'Opening' : 'Start a chat'}
          disabled={chat.isPending}
          onPress={() => start({})}
        />
        <ErrorText error={chat.error ?? clear.error} />
      </View>
      <Loaded query={conversations}>
        {(all) =>
          all.length > 0 && (
            <Section
              title="Past chats"
              action={
                isClearing ? (
                  <View className="flex-row gap-5">
                    <TextButton
                      label="Yes, clear them"
                      isDanger
                      onPress={() =>
                        clear.mutate(
                          { method: 'DELETE', path: '/conversations' },
                          { onSuccess: () => setIsClearing(false) },
                        )
                      }
                    />
                    <TextButton label="Keep them" onPress={() => setIsClearing(false)} />
                  </View>
                ) : (
                  <TextButton label="Clear" hint="Clear all past chats" onPress={() => setIsClearing(true)} />
                )
              }>
              {all.map(({ id, title, preview, date }) => (
                <Card key={id} label={`Open chat, ${title}, ${formatShort(date)}`} onPress={() => open(id)}>
                  <View className="flex-row justify-between gap-3">
                    <Text className="type-small-strong shrink text-ink" numberOfLines={1}>
                      {title}
                    </Text>
                    <Text className="type-caption text-ink">{formatShort(date)}</Text>
                  </View>
                  <Text className="type-small mt-1 text-ink" numberOfLines={2}>
                    {preview}
                  </Text>
                </Card>
              ))}
            </Section>
          )
        }
      </Loaded>
    </TabScreen>
  );
}
