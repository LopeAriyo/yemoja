import type { Home } from '@yemoja/contract';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { IconChoices } from '@/components/ui/IconChoices';
import { ModalScreen, useClose } from '@/components/ui/Screen';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { TextField } from '@/components/ui/TextField';
import { useHome, useSend } from '@/lib/queries';

type Field = 'mood' | 'energy' | 'pain';

function CheckInForm({ groups, mood }: { groups: Home['checkIn']['groups']; mood: string | null }) {
  const close = useClose();
  const send = useSend();
  const [answers, setAnswers] = useState<Record<Field, string | null>>({ mood, energy: null, pain: null });
  const [note, setNote] = useState('');
  const isEmpty = !Object.values(answers).some(Boolean) && !note.trim();

  return (
    <ModalScreen
      title="Check-in"
      footer={
        <>
          <ErrorText error={send.error} />
          <Button
            label={send.isPending ? 'Saving' : 'Save check-in'}
            disabled={isEmpty || send.isPending}
            onPress={() =>
              send.mutate(
                { method: 'POST', path: '/check-ins', body: { ...answers, note } },
                { onSuccess: close },
              )
            }
          />
        </>
      }>
      {groups.map(({ id, label, options }) => {
        const field = id as Field;
        return (
          <IconChoices
            key={id}
            label={label}
            pick="one"
            options={options}
            selected={[answers[field] ?? '']}
            onToggle={(option) =>
              setAnswers((current) => ({ ...current, [field]: current[field] === option ? null : option }))
            }
          />
        );
      })}
      <TextField label="Anything else?" isLong value={note} onChangeText={setNote} />
    </ModalScreen>
  );
}

export default function CheckInScreen() {
  const { mood } = useLocalSearchParams<{ mood?: string }>();
  const home = useHome();
  return (
    <View className="flex-1 bg-page">
      <Loaded query={home}>
        {({ checkIn }) => <CheckInForm groups={checkIn.groups} mood={mood ?? null} />}
      </Loaded>
    </View>
  );
}
