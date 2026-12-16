import type { ReviewItem } from '@yemoja/contract';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chips';
import { DateField } from '@/components/ui/DateField';
import { Panel } from '@/components/ui/Panel';
import { TextButton } from '@/components/ui/TextButton';
import { TextField } from '@/components/ui/TextField';

interface ReviewFormProps {
  items: ReviewItem[];
  isSaving: boolean;
  onConfirm: (items: ReviewItem[]) => void;
}

/** The last step of every automation. Nothing reaches Calendar without it. */
export function ReviewForm({ items, isSaving, onConfirm }: ReviewFormProps) {
  const [draft, setDraft] = useState(items);
  const change = (id: string, update: Partial<ReviewItem>) =>
    setDraft((all) => all.map((item) => (item.id === id ? { ...item, ...update } : item)));
  const included = draft.filter(({ isIncluded }) => isIncluded);
  const isUnnamed = included.some(({ title }) => !title.trim());

  return (
    <View className="gap-4">
      <Text className="type-h3 text-ink">Check before I save</Text>
      {draft.map(({ id, title, dueDate, isIncluded }) => (
        <Panel key={id}>
          {draft.length > 1 && (
            <View className="items-start">
              <Chip
                role="checkbox"
                label="Add this"
                isSelected={isIncluded}
                onPress={() => change(id, { isIncluded: !isIncluded })}
              />
            </View>
          )}
          {isIncluded ? (
            <>
              <TextField label="Name" value={title} onChangeText={(next) => change(id, { title: next })} />
              <DateField label="When?" value={dueDate} onChange={(next) => change(id, { dueDate: next })} />
            </>
          ) : (
            <Text className="type-small text-ink">{title}</Text>
          )}
        </Panel>
      ))}
      <View className="items-center">
        <Button
          label={isSaving ? 'Saving' : 'Add to my calendar'}
          disabled={isSaving || isUnnamed || included.length === 0}
          onPress={() => onConfirm(included)}
        />
        <TextButton label="Don’t save anything" onPress={() => onConfirm([])} />
      </View>
    </View>
  );
}
