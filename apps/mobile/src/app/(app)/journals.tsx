import type { Journal, JournalUpdate } from '@yemoja/contract';
import { useState } from 'react';
import { Text } from 'react-native';

import { Chips } from '@/components/ui/Chips';
import { Disclosure } from '@/components/ui/Disclosure';
import { Panel } from '@/components/ui/Panel';
import { ModalScreen } from '@/components/ui/Screen';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { TextButton } from '@/components/ui/TextButton';
import { useJournals, useSend } from '@/lib/queries';

function JournalPanel({ journal }: { journal: Journal }) {
  const { id, name, description, isActive, groups } = journal;
  const send = useSend();
  const [isTailoring, setIsTailoring] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  // Kept here too, so quick taps build on each other and not on the last save.
  const [hidden, setHidden] = useState(journal.hiddenOptions);
  const update = (body: JournalUpdate) => send.mutate({ method: 'PATCH', path: `/journals/${id}`, body });

  const toggleOption = (option: string) => {
    const hiddenOptions = hidden.includes(option)
      ? hidden.filter((item) => item !== option)
      : [...hidden, option];
    setHidden(hiddenOptions);
    update({ hiddenOptions });
  };

  return (
    <Panel>
      <Text role="heading" aria-level={2} className="type-h3 text-ink">
        {name}
      </Text>
      <Text className="type-small text-ink">{description}</Text>
      <TextButton
        label={isActive ? 'Archive, and keep its entries' : 'Add this journal'}
        hint={isActive ? `Archive ${name}, and keep its entries` : `Add ${name}`}
        onPress={() => update({ isActive: !isActive })}
      />
      {isActive && (
        <TextButton
          label={isTailoring ? 'Done' : 'Choose what it shows'}
          hint={isTailoring ? `Done with ${name}` : `Choose what ${name} shows`}
          onPress={() => setIsTailoring(!isTailoring)}
        />
      )}
      {isTailoring &&
        groups
          .filter(({ options }) => options.length > 0)
          .map(({ id: groupId, label, options }) => {
            const shown = options.map((option) => option.id).filter((option) => !hidden.includes(option));
            return (
              <Disclosure
                key={groupId}
                id={groupId}
                label={label}
                summary={`${shown.length} of ${options.length} showing`}
                isOpen={openGroup === groupId}
                onToggle={() => setOpenGroup(openGroup === groupId ? null : groupId)}>
                <Chips
                  isLabelHidden
                  label={label}
                  pick="many"
                  options={options}
                  selected={shown}
                  onToggle={toggleOption}
                />
              </Disclosure>
            );
          })}
      <ErrorText error={send.error} />
    </Panel>
  );
}

export default function JournalsScreen() {
  const journals = useJournals();
  return (
    <ModalScreen title="Journals">
      <Loaded query={journals}>
        {(all) => all.map((journal) => <JournalPanel key={journal.id} journal={journal} />)}
      </Loaded>
    </ModalScreen>
  );
}
