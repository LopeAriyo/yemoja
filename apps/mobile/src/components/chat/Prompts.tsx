import { Pressable, ScrollView, Text, View } from 'react-native';

interface PromptsProps {
  prompts: { id: string; label: string }[];
  onPick: (prompt: { id: string; label: string }) => void;
}

/** Things to say next, in a row that scrolls sideways above the message box. */
export function Prompts({ prompts, onPick }: PromptsProps) {
  if (prompts.length === 0) return null;
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      className="w-full max-w-[560px] shrink-0 grow-0 self-center">
      <View className="flex-row gap-2 px-5 pt-3">
        {prompts.map((prompt) => (
          <Pressable
            key={prompt.id}
            role="button"
            onPress={() => onPick(prompt)}
            className="min-h-11 justify-center rounded-full bg-chip px-5 active:opacity-80">
            <Text className="type-small-strong text-ink">{prompt.label}</Text>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
