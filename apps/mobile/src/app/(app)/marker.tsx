import type { Marker, MarkerInput } from '@yemoja/contract';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chips } from '@/components/ui/Chips';
import { DateField } from '@/components/ui/DateField';
import { ModalScreen, useClose } from '@/components/ui/Screen';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { TextField } from '@/components/ui/TextField';
import { toIsoDate } from '@/lib/format';
import { useCalendar, useSend } from '@/lib/queries';

interface MarkerFormProps {
  marker?: Marker;
  date: string;
}

function MarkerForm({ marker, date }: MarkerFormProps) {
  const close = useClose();
  const send = useSend();
  const [draft, setDraft] = useState<MarkerInput>(
    () => marker ?? { date, kind: 'medication', action: 'start', name: '' },
  );
  const change = (update: Partial<MarkerInput>) => setDraft((current) => ({ ...current, ...update }));

  return (
    <ModalScreen
      title="Change"
      onDelete={
        marker &&
        (() => send.mutate({ method: 'DELETE', path: `/markers/${marker.id}` }, { onSuccess: close }))
      }
      footer={
        <>
          <ErrorText error={send.error} />
          <Button
            label={send.isPending ? 'Saving' : 'Save'}
            disabled={!draft.name.trim() || send.isPending}
            onPress={() =>
              send.mutate(
                {
                  method: marker ? 'PUT' : 'POST',
                  path: marker ? `/markers/${marker.id}` : '/markers',
                  body: draft,
                },
                { onSuccess: close },
              )
            }
          />
        </>
      }>
      <Chips
        label="What changed?"
        pick="one"
        options={[
          { id: 'medication', label: 'Medication' },
          { id: 'contraception', label: 'Contraception' },
        ]}
        selected={[draft.kind]}
        onToggle={(kind) => change({ kind })}
      />
      <Chips
        label="Did you start or stop?"
        pick="one"
        options={[
          { id: 'start', label: 'Started' },
          { id: 'stop', label: 'Stopped' },
        ]}
        selected={[draft.action]}
        onToggle={(action) => change({ action })}
      />
      <TextField label="What is it called?" value={draft.name} onChangeText={(name) => change({ name })} />
      <DateField label="When?" value={draft.date} onChange={(next) => change({ date: next })} />
    </ModalScreen>
  );
}

export default function MarkerScreen() {
  const { id, date } = useLocalSearchParams<{ id?: string; date?: string }>();
  const today = toIsoDate(new Date());
  const query = useCalendar();

  if (!id) return <MarkerForm date={date ?? today} />;
  return (
    <View className="flex-1 bg-page">
      <Loaded query={query}>
        {({ markers }) => {
          const marker = markers.find((item) => item.id === id);
          return <MarkerForm key={marker?.id ?? 'new'} marker={marker} date={today} />;
        }}
      </Loaded>
    </View>
  );
}
