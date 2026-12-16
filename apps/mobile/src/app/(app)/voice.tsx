import type { EntryInput, Journal, Moment, VoiceDraft } from '@yemoja/contract';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { OptionPicker } from '@/components/journal/OptionPicker';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chips } from '@/components/ui/Chips';
import { Panel, Section } from '@/components/ui/Panel';
import { ModalScreen } from '@/components/ui/Screen';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { TextButton } from '@/components/ui/TextButton';
import { TextField } from '@/components/ui/TextField';
import { toIsoDate } from '@/lib/format';
import { getFirstJournal } from '@/lib/journals';
import { useJournals, useMoments, useSend, useVoiceScripts } from '@/lib/queries';
import { useDictation, useReadAloud } from '@/lib/speech';

interface Recording {
  date: string;
  transcript: string;
  scriptId: string | null;
  journal: Journal;
  moment: Moment | null;
}

interface ReviewProps {
  recording: Recording;
  draft: VoiceDraft;
  onBack: () => void;
}

function Review({ recording, draft, onBack }: ReviewProps) {
  const { date, transcript, scriptId, journal, moment } = recording;
  const router = useRouter();
  const send = useSend<{ id: string }>();
  const [selections, setSelections] = useState(draft.selections);
  const [measures, setMeasures] = useState(draft.measures);
  const [note, setNote] = useState('');
  const foundSome = draft.selections.length > 0 || Object.keys(draft.measures).length > 0;

  const save = () => {
    const body: EntryInput = {
      date,
      journalId: journal.id,
      selections,
      measures,
      moment,
      note,
      voice: { transcript, scriptId },
    };
    send.mutate(
      { method: 'POST', path: '/entries', body },
      { onSuccess: ({ id }) => router.replace({ pathname: '/finish', params: { id } }) },
    );
  };

  return (
    <ModalScreen
      title="Check it"
      footer={
        <>
          <ErrorText error={send.error} />
          <Button label={send.isPending ? 'Saving' : 'Save entry'} disabled={send.isPending} onPress={save} />
          <TextButton label="Go back and change it" onPress={onBack} />
        </>
      }>
      <Panel>
        <Text className="type-small-strong text-ink">What you said</Text>
        <Text className="type-body italic text-ink">{transcript}</Text>
      </Panel>
      <Text className="type-body text-ink">
        {foundSome
          ? 'Here’s what I picked up. Nothing is saved yet, so change anything that’s wrong.'
          : 'I couldn’t match that to anything in this journal. Pick what fits, or save it as a voice note.'}
      </Text>
      {draft.unmatched.length > 0 && (
        <Panel>
          <Text className="type-small-strong text-ink">Not matched, but kept in your voice note</Text>
          {draft.unmatched.map((text) => (
            <Text key={text} className="type-small text-ink">
              {text}
            </Text>
          ))}
        </Panel>
      )}
      <OptionPicker
        groups={journal.groups}
        hiddenOptions={journal.hiddenOptions}
        selections={selections}
        measures={measures}
        onChange={(next) => {
          if (next.selections) setSelections(next.selections);
          if (next.measures) setMeasures(next.measures);
        }}
      />
      <TextField label="Notes" isLong value={note} onChangeText={setNote} />
    </ModalScreen>
  );
}

interface RecorderProps {
  journals: Journal[];
  firstJournal: string;
  date: string;
  moment: Moment | null;
  question: string;
}

function Recorder({ journals, firstJournal, date, moment, question }: RecorderProps) {
  const scripts = useVoiceScripts();
  const send = useSend<VoiceDraft>();
  const { playing, toggle } = useReadAloud();
  const [journalId, setJournalId] = useState(firstJournal);
  const [transcript, setTranscript] = useState('');
  const [scriptId, setScriptId] = useState<string | null>(null);
  const [draft, setDraft] = useState<VoiceDraft | null>(null);
  const write = (text: string) => {
    setTranscript(text);
    setScriptId(null);
  };
  const dictation = useDictation(write);
  const journal = journals.find(({ id }) => id === journalId);
  if (!journal) return null;

  if (draft) {
    return (
      <Review
        recording={{ date, transcript: transcript.trim(), scriptId, journal, moment }}
        draft={draft}
        onBack={() => setDraft(null)}
      />
    );
  }

  return (
    <ModalScreen
      title="Say it"
      footer={
        <>
          <ErrorText error={send.error} />
          <Button
            label={send.isPending ? 'Reading it back' : 'Check what I heard'}
            disabled={!transcript.trim() || send.isPending}
            onPress={() =>
              send.mutate(
                { method: 'POST', path: '/voice/drafts', body: { transcript: transcript.trim(), journalId } },
                { onSuccess: setDraft },
              )
            }
          />
        </>
      }>
      {!moment && (
        <Chips
          label="Which journal?"
          pick="one"
          options={journals.map(({ id, name }) => ({ id, label: name }))}
          selected={[journalId]}
          onToggle={setJournalId}
        />
      )}
      <View className="gap-3">
        <TextField label={question} isLong value={transcript} onChangeText={write} />
        {dictation.isSupported ? (
          <Button
            size="small"
            label={dictation.isListening ? 'Stop listening' : 'Start talking'}
            onPress={dictation.toggle}
          />
        ) : (
          <Text className="type-small text-ink">
            Tap the box, then the microphone on your keyboard, and talk.
          </Text>
        )}
      </View>
      <Section title="Try saying">
        <Loaded query={scripts}>
          {(all) =>
            all
              .filter((script) => script.journalId === journalId)
              .map(({ id, text }) => (
                <Card key={id}>
                  <Text className="type-body text-ink">{text}</Text>
                  <View className="mt-1 flex-row gap-6">
                    <TextButton
                      label={playing === text ? 'Stop' : 'Listen'}
                      hint={`${playing === text ? 'Stop' : 'Listen to'} the sample, ${text}`}
                      onPress={() => void toggle(text)}
                    />
                    <TextButton
                      label="Use this"
                      hint={`Use this, ${text}`}
                      onPress={() => {
                        setTranscript(text);
                        setScriptId(id);
                      }}
                    />
                  </View>
                </Card>
              ))
          }
        </Loaded>
      </Section>
    </ModalScreen>
  );
}

export default function VoiceScreen() {
  const { date, journalId, moment } = useLocalSearchParams<{
    date?: string;
    journalId?: string;
    moment?: Moment;
  }>();
  const moments = useMoments();
  const question = moments.data?.find(({ id }) => id === moment)?.question ?? 'How are you feeling?';
  const journals = useJournals();
  return (
    <View className="flex-1 bg-page">
      <Loaded query={journals}>
        {(all) => {
          const first = journalId ?? getFirstJournal(all);
          return (
            <Recorder
              journals={all.filter(({ id, isActive }) => isActive || id === first)}
              firstJournal={first}
              date={date ?? toIsoDate(new Date())}
              moment={moment ?? null}
              question={question}
            />
          );
        }}
      </Loaded>
    </View>
  );
}
