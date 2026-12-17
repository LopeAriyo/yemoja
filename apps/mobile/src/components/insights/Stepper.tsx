import { Text, View } from 'react-native';

import { IconButton } from '@/components/ui/IconButton';

interface StepperProps {
  title: string;
  dates: string;
  /** How far back it is. 0 is now. */
  back: number;
  hasEarlier: boolean;
  onStep: (back: number) => void;
}

/** Steps back through weeks or cycles. */
export function Stepper({ title, dates, back, hasEarlier, onStep }: StepperProps) {
  return (
    <View className="flex-row items-center justify-between">
      <IconButton
        isFilled
        icon="back"
        label="Earlier"
        disabled={!hasEarlier}
        onPress={() => onStep(back + 1)}
      />
      <View className="items-center" aria-live="polite">
        <Text className="type-body-strong text-ink">{title}</Text>
        <Text className="type-small text-ink">{dates}</Text>
      </View>
      <IconButton
        isFilled
        icon="arrow"
        label="Later"
        disabled={back === 0}
        onPress={() => onStep(back - 1)}
      />
    </View>
  );
}
