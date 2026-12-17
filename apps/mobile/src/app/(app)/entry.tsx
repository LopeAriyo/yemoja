import type { Entry, EntryInput, Journal, Moment, MomentCard } from '@yemoja/contract';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { OptionPicker } from '@/components/journal/OptionPicker';
import { Button } from '@/components/ui/Button';
import { Chips } from '@/components/ui/Chips';
import { DateField } from '@/components/ui/DateField';
import { Panel } from '@/components/ui/Panel';
import { ModalScreen, useClose } from '@/components/ui/Screen';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { TextButton } from '@/components/ui/TextButton';
import { TextField } from '@/components/ui/TextField';
import { toIsoDate } from '@/lib/format';
import { getFirstJournal, getMomentGroups, MOMENT_TITLES } from '@/lib/journals';
import { useEntry, useJournals, useMoments, useSend } from '@/lib/queries';
import { useReadAloud } from '@/lib/speech';

interface EntryFormProps {
  entry?: Entry;
  journals: Journal[];
  journalId: string;
  date: string;
  /** Set when this is the morning or evening entry. */
  moment?: MomentCard;
}

function EntryForm({ entry, journals, journalId: firstJournal, date, moment }: EntryFormProps) {
  const close = useClose();
  const router = useRouter();
  const send = useSend<{ id?: string }>();
  const { playing, toggle } = useReadAloud();
  const [draft, setDraft] = useState<EntryInput>(() =>
    entry
      ? {
          date: entry.date,
          journalId: entry.journalId,
          selections: entry.selections,
          measures: entry.measures,
          moment: entry.moment,
          note: entry.note,
          voice: entry.voice,
        }
      : {
          date,
          journalId: firstJournal,
          selections: [],
          measures: {},
          moment: moment?.id ?? null,
          note: '',
          voice: null,
        },
  );
  const change = (update: Partial<EntryInput>) => setDraft((current) => ({ ...current, ...update }));
  const journal = journals.find(({ id }) => id === draft.journalId);
  const [isShowingAll, setIsShowingAll] = useState(false);
  const isEmpty =
    draft.selections.length === 0 &&
    Object.keys(draft.measures).length === 0 &&
    !draft.note.trim() &&
    !draft.voice &&
    !entry?.voice;
  // The morning and evening start with what suits them, plus anything already logged.
  const groups = journal ? getMomentGroups(journal.groups, moment, entry) : [];
  const others = journal?.groups.filter((group) => !groups.includes(group)) ?? [];

  return (
    <ModalScreen
      title={moment ? MOMENT_TITLES[moment.id] : entry ? 'Entry' : 'New entry'}
      onDelete={
        entry && (() => send.mutate({ method: 'DELETE', path: `/entries/${entry.id}` }, { onSuccess: close }))
      }
      footer={
        <>
          <ErrorText error={send.error} />
          <Button
            label={send.isPending ? 'Saving' : 'Save'}
            disabled={isEmpty || send.isPending}
            onPress={() =>
              send.mutate(
                {
                  method: entry ? 'PUT' : 'POST',
                  path: entry ? `/entries/${entry.id}` : '/entries',
                  body: draft,
                },
                {
                  // A new entry gets a moment of its own. An edit does not need one.
                  onSuccess: ({ id }) =>
                    id ? router.replace({ pathname: '/finish', params: { id } }) : close(),
                },
              )
            }
          />
        </>
      }>
      {moment && (
        <Text role="heading" aria-level={2} className="type-h1 text-center text-ink">
          {moment.question}
        </Text>
      )}
      {entry ? (
        <Text className="type-small-strong text-center text-muted">
          {entry.journalName} journal{entry.cycleDay ? `, cycle day ${entry.cycleDay}` : ''}
        </Text>
      ) : moment ? null : (
        <Chips
          label="Which journal?"
          pick="one"
          options={journals
            .filter(({ id, isActive }) => isActive || id === draft.journalId)
            .map(({ id, name }) => ({ id, label: name }))}
          selected={[draft.journalId]}
          // Each journal has its own options, so the choices start again.
          onToggle={(journalId) =>
            journalId !== draft.journalId && change({ journalId, selections: [], measures: {} })
          }
        />
      )}
      <DateField label="Day" value={draft.date} onChange={(next) => change({ date: next })} />
      {draft.voice && (
        <Panel>
          <Text className="type-small-strong text-ink">Voice note</Text>
          <Text className="type-body italic text-ink">{draft.voice.transcript}</Text>
          <View className="flex-row gap-6">
            <TextButton
              label={playing === draft.voice.transcript ? 'Stop' : 'Listen'}
              hint={playing === draft.voice.transcript ? 'Stop the voice note' : 'Listen to the voice note'}
              onPress={() => void toggle(draft.voice!.transcript)}
            />
            <TextButton label="Remove" hint="Remove the voice note" onPress={() => change({ voice: null })} />
          </View>
        </Panel>
      )}
      {journal && (
        <OptionPicker
          // Each journal opens at its own first categories.
          key={journal.id}
          groups={isShowingAll ? [...groups, ...others] : groups}
          hiddenOptions={journal.hiddenOptions}
          selections={draft.selections}
          measures={draft.measures}
          onChange={change}
        />
      )}
      {others.length > 0 && !isShowingAll && (
        <TextButton label="Show every category" onPress={() => setIsShowingAll(true)} />
      )}
      <TextField label="Notes" isLong value={draft.note} onChangeText={(note) => change({ note })} />
    </ModalScreen>
  );
}

export default function EntryScreen() {
  const { id, date, journalId, moment } = useLocalSearchParams<{
    id?: string;
    date?: string;
    journalId?: string;
    moment?: Moment;
  }>();
  const journals = useJournals();
  const entry = useEntry(id);
  const moments = useMoments();

  return (
    <View className="flex-1 bg-page">
      <Loaded query={moments}>
        {(cards) => (
          <Loaded query={journals}>
            {(all) =>
              id ? (
                <Loaded query={entry}>
                  {(data) => (
                    <EntryForm
                      key={data.id}
                      entry={data}
                      journals={all}
                      journalId={data.journalId}
                      date={data.date}
                      moment={cards.find((card) => card.id === data.moment)}
                    />
                  )}
                </Loaded>
              ) : (
                <EntryForm
                  journals={all}
                  journalId={journalId ?? getFirstJournal(all)}
                  date={date ?? toIsoDate(new Date())}
                  moment={cards.find((card) => card.id === moment)}
                />
              )
            }
          </Loaded>
        )}
      </Loaded>
    </View>
  );
}
