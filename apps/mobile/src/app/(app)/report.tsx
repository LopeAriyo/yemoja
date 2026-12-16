import { useMutation } from '@tanstack/react-query';
import type { Report, ReportInput } from '@yemoja/contract';
import { subMonths } from 'date-fns';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Chips } from '@/components/ui/Chips';
import { DateField } from '@/components/ui/DateField';
import { Section } from '@/components/ui/Panel';
import { ModalScreen, useClose } from '@/components/ui/Screen';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { shareReport } from '@/lib/device';
import { toIsoDate } from '@/lib/format';
import { SECTION_LABELS, toOptions } from '@/lib/labels';
import { useReport, useSend } from '@/lib/queries';

const DEFAULT_MONTHS = 3;

interface ReportFormProps {
  report?: Report;
}

function ReportForm({ report }: ReportFormProps) {
  const router = useRouter();
  const close = useClose();
  const send = useSend<Report>();
  const remove = useSend();
  const share = useMutation({ mutationFn: shareReport });
  const [draft, setDraft] = useState<ReportInput>(() =>
    report
      ? { from: report.from, to: report.to, sections: report.sections }
      : {
          from: toIsoDate(subMonths(new Date(), DEFAULT_MONTHS)),
          to: toIsoDate(new Date()),
          sections: ['periods', 'symptoms', 'patterns', 'changes'],
        },
  );
  const change = (update: Partial<ReportInput>) => setDraft((current) => ({ ...current, ...update }));
  const isChanged =
    !report ||
    report.from !== draft.from ||
    report.to !== draft.to ||
    report.sections.join() !== draft.sections.join();

  const save = () =>
    send.mutate(
      { method: report ? 'PUT' : 'POST', path: report ? `/reports/${report.id}` : '/reports', body: draft },
      { onSuccess: ({ id }) => router.setParams({ id }) },
    );

  return (
    <ModalScreen
      title="Report"
      onDelete={
        report &&
        (() => remove.mutate({ method: 'DELETE', path: `/reports/${report.id}` }, { onSuccess: close }))
      }
      footer={
        <>
          <ErrorText error={send.error ?? remove.error ?? share.error} />
          {isChanged ? (
            <Button
              variant={report ? 'secondary' : 'primary'}
              label={send.isPending ? 'Putting it together' : report ? 'Update preview' : 'Preview report'}
              disabled={draft.sections.length === 0 || send.isPending}
              onPress={save}
            />
          ) : (
            <Button
              label={share.isPending ? 'Making your PDF' : 'Share as a PDF'}
              disabled={share.isPending}
              onPress={() => share.mutate(report.id)}
            />
          )}
        </>
      }>
      <DateField label="From" value={draft.from} onChange={(from) => change({ from })} />
      <DateField label="To" value={draft.to} onChange={(to) => change({ to })} />
      <Chips
        label="What should it include?"
        pick="many"
        options={toOptions(SECTION_LABELS)}
        selected={draft.sections}
        onToggle={(id) =>
          change({
            // Kept in the report's own order, whichever order they were tapped in.
            sections: toOptions(SECTION_LABELS)
              .map((section) => section.id)
              .filter((section) => (section === id) !== draft.sections.includes(section)),
          })
        }
      />
      {report && !isChanged && (
        <Section title="Preview">
          <View className="gap-4 rounded-2xl bg-surface p-5">
            <Text className="type-h3 text-ink">{report.title}</Text>
            {report.content.map(({ title, lines }) => (
              <View key={title} className="gap-1.5">
                <Text role="heading" aria-level={3} className="type-body-strong text-ink">
                  {title}
                </Text>
                {lines.map((line, index) => (
                  <Text key={index} className="type-small text-ink">
                    {line}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        </Section>
      )}
    </ModalScreen>
  );
}

export default function ReportScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const report = useReport(id);

  if (!id) return <ReportForm />;
  return (
    <View className="flex-1 bg-page">
      <Loaded query={report}>{(data) => <ReportForm key={data.id} report={data} />}</Loaded>
    </View>
  );
}
