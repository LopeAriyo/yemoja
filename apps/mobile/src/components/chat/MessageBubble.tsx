import type { Card as CardData, Message } from '@yemoja/contract';
import * as Clipboard from 'expo-clipboard';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Glyph } from '@/components/ui/Glyph';
import type { GlyphName } from '@/components/ui/glyphs';
import { TextButton } from '@/components/ui/TextButton';
import { formatWeekday } from '@/lib/format';
import { useColours } from '@/theme/ThemeProvider';

const CARD_GLYPHS: Record<CardData['kind'], GlyphName> = {
  summary: 'appointment_prep',
  recipe: 'recipe',
  draft: 'pencil',
  task: 'calendar',
  report: 'report',
};

function CopyButton({ text, title }: { text: string; title: string }) {
  const [isCopied, setIsCopied] = useState(false);
  return (
    <TextButton
      isOnField
      label={isCopied ? 'Copied' : 'Copy'}
      hint={isCopied ? `${title}, copied` : `Copy ${title}`}
      onPress={() => void Clipboard.setStringAsync(text).then(() => setIsCopied(true))}
    />
  );
}

function CardContent({ card }: { card: CardData }) {
  const router = useRouter();
  switch (card.kind) {
    case 'summary':
    case 'recipe':
      return card.lines.map((line) => (
        <Text key={line} className="type-small text-on-field">
          {line}
        </Text>
      ));
    case 'draft':
      return (
        <>
          <Text selectable className="type-small text-on-field">
            {card.text}
          </Text>
          <CopyButton text={card.text} title={card.title} />
        </>
      );
    case 'task':
      return (
        <>
          <Text className="type-small text-on-field">{formatWeekday(card.date)}</Text>
          <TextButton
            isOnField
            label="Open task"
            hint={`Open task, ${card.title}`}
            onPress={() => router.push({ pathname: '/task', params: { id: card.taskId } })}
          />
        </>
      );
    case 'report':
      return (
        <TextButton
          isOnField
          label="Open report"
          onPress={() => router.push({ pathname: '/report', params: { id: card.reportId } })}
        />
      );
  }
}

export function MessageBubble({ message }: { message: Pick<Message, 'from' | 'text' | 'card'> }) {
  const { from, text, card } = message;
  const isUser = from === 'user';
  const colours = useColours();

  return (
    <View className={`max-w-[85%] gap-2 ${isUser ? 'self-end' : 'self-start'}`}>
      {text !== '' && (
        <View
          className={`rounded-3xl px-4 py-3 ${isUser ? 'rounded-tr-none bg-primary' : 'rounded-tl-none bg-field'}`}>
          <Text
            className={`type-body ${isUser ? 'text-on-primary' : 'text-on-field'}`}
            aria-label={`${isUser ? 'You' : 'Yemoja'} said, ${text}`}>
            {text}
          </Text>
        </View>
      )}
      {card && (
        <View className="flex-row gap-4 rounded-3xl rounded-tl-none bg-field p-4">
          <View className="h-14 w-14 items-center justify-center rounded-2xl bg-accent">
            <Glyph name={CARD_GLYPHS[card.kind]} size={28} color={colours.features} />
          </View>
          <View className="flex-1 gap-1.5">
            <Text className="type-body-strong text-on-field">{card.title}</Text>
            <CardContent card={card} />
          </View>
        </View>
      )}
    </View>
  );
}

/** Three dots while Yemoja answers. */
export function Thinking() {
  return (
    <View
      accessible
      role="status"
      aria-label="Yemoja is answering"
      className="flex-row gap-2 self-start rounded-3xl rounded-tl-none bg-field px-5 py-4">
      <View className="h-2.5 w-2.5 rounded-full bg-accent" />
      <View className="h-2.5 w-2.5 rounded-full bg-accent opacity-70" />
      <View className="h-2.5 w-2.5 rounded-full bg-accent opacity-40" />
    </View>
  );
}
