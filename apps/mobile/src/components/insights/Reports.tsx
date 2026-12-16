import { useMutation } from '@tanstack/react-query';
import { REPORT_MONTHS, type ReportMonths } from '@yemoja/contract';
import { subMonths } from 'date-fns';
import { useRouter } from 'expo-router';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Section } from '@/components/ui/Panel';
import { ErrorText, Loaded } from '@/components/ui/Status';
import { TextButton } from '@/components/ui/TextButton';
import { shareRecentReport } from '@/lib/device';
import { formatDay, toIsoDate } from '@/lib/format';
import { useReports } from '@/lib/queries';

const getName = (months: ReportMonths) => (months === 1 ? 'Last month' : `Last ${months} months`);

function RecentReport({ months }: { months: ReportMonths }) {
  const share = useMutation({ mutationFn: shareRecentReport });
  const name = getName(months);
  return (
    <Card>
      <View className="flex-row items-center justify-between gap-3">
        <View className="flex-1">
          <Text className="type-body-strong text-ink">{name}</Text>
          <Text className="type-small text-ink">
            From {formatDay(toIsoDate(subMonths(new Date(), months)))} to today
          </Text>
        </View>
        <Button
          size="small"
          label={share.isPending ? 'Making it' : 'Download'}
          hint={`Download a report for the ${name.toLowerCase()}`}
          disabled={share.isPending}
          onPress={() => share.mutate(months)}
        />
      </View>
      <ErrorText error={share.error} />
    </Card>
  );
}

export function Reports() {
  const router = useRouter();
  const reports = useReports();
  return (
    <Section title="For your doctor">
      <Text className="type-body text-ink">
        Download what you’ve logged as a PDF you can take to an appointment.
      </Text>
      {REPORT_MONTHS.map((months) => (
        <RecentReport key={months} months={months} />
      ))}
      <TextButton label="Choose your own dates" onPress={() => router.push('/report')} />
      <Loaded query={reports}>
        {(all) =>
          all.length > 0 && (
            <>
              <Text role="heading" aria-level={3} className="type-body-strong text-ink">
                Reports you’ve saved
              </Text>
              {all.map(({ id, from, to }) => (
                <Card
                  key={id}
                  label={`Open report, ${formatDay(from)} to ${formatDay(to)}`}
                  onPress={() => router.push({ pathname: '/report', params: { id } })}>
                  <Text className="type-small-strong text-ink">
                    {formatDay(from)} to {formatDay(to)}
                  </Text>
                </Card>
              ))}
            </>
          )
        }
      </Loaded>
    </Section>
  );
}
