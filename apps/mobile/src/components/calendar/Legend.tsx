import { Text, View } from 'react-native';

import { Droplet } from '@/components/ui/Droplet';
import { FLOW_LABELS, toOptions } from '@/lib/labels';

const DOTS = [
  { label: 'Symptom', colour: 'bg-symptom' },
  { label: 'Task', colour: 'bg-task' },
  { label: 'Change', colour: 'bg-change' },
];

/** What the marks mean. The days themselves say the same to screen readers. */
export function Legend() {
  const drops = [...toOptions(FLOW_LABELS), { id: 'predicted', label: 'Predicted' } as const];
  return (
    <View aria-hidden className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
      {drops.map(({ id, label }) => (
        <View key={id} className="flex-row items-center gap-1">
          <Droplet flow={id} size={24} />
          <Text className="type-caption text-ink">{label}</Text>
        </View>
      ))}
      {DOTS.map(({ label, colour }) => (
        <View key={label} className="h-6 flex-row items-center gap-1.5">
          <View className={`h-2 w-2 rounded-full ${colour}`} />
          <Text className="type-caption text-ink">{label}</Text>
        </View>
      ))}
    </View>
  );
}
