import { useRef, useState } from 'react';
import { Pressable, TextInput, View, type TextInputInstance } from 'react-native';

import { Glyph } from '@/components/ui/Glyph';
import { Icon } from '@/components/ui/Icon';
import { useDictation } from '@/lib/speech';
import { useColours } from '@/theme/ThemeProvider';

interface ChatInputProps {
  onSend: (text: string) => void;
  isSending: boolean;
}

export function ChatInput({ onSend, isSending }: ChatInputProps) {
  const colours = useColours();
  const [text, setText] = useState('');
  const input = useRef<TextInputInstance>(null);
  const dictation = useDictation(setText);
  const isEmpty = !text.trim();

  const send = () => {
    if (isEmpty || isSending) return;
    if (dictation.isListening) dictation.toggle();
    onSend(text.trim());
    setText('');
  };

  // Expo Go cannot listen, so there it opens the keyboard, which has its own microphone.
  const speak = () => (dictation.isSupported ? dictation.toggle() : input.current?.focus());

  return (
    <View className="w-full max-w-[560px] flex-row items-center gap-2 self-center px-4 py-3">
      <Pressable
        role="button"
        aria-label={dictation.isListening ? 'Stop listening' : 'Speak your message'}
        onPress={speak}
        className={`h-12 w-12 items-center justify-center rounded-full active:opacity-60 ${dictation.isListening ? 'bg-primary' : ''}`}>
        <Glyph name="mic" size={26} color={dictation.isListening ? colours['on-primary'] : colours.ink} />
      </Pressable>
      <View className="flex-1 justify-center">
        <TextInput
          ref={input}
          aria-label="Message Yemoja"
          placeholder="Type your message"
          placeholderTextColor={colours.placeholder}
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          submitBehavior="submit"
          returnKeyType="send"
          maxLength={500}
          className="type-body h-14 rounded-full bg-field pl-5 pr-16 text-on-field"
        />
        <Pressable
          role="button"
          aria-label="Send"
          aria-disabled={isEmpty || isSending}
          onPress={send}
          className={`absolute right-1.5 h-11 w-11 items-center justify-center rounded-full active:opacity-80 ${isEmpty ? 'bg-chip' : 'bg-primary'}`}>
          <Icon name="up" size={20} color={isEmpty ? colours.ink : colours['on-primary']} />
        </Pressable>
      </View>
    </View>
  );
}
