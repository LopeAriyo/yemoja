import { useState } from 'react';

import { Loaded } from '@/components/ui/Status';
import { formatShort } from '@/lib/format';
import { useCycleView } from '@/lib/queries';
import { getCycleTitle } from '@/lib/stretch';

import { MostLogged } from './MostLogged';
import { Stepper } from './Stepper';
import { TrendCard } from './TrendCard';

/** What was logged in one cycle. The arrows at the top change everything under them. */
export function CycleOverview() {
  const [back, setBack] = useState(0);
  const cycle = useCycleView(back);
  return (
    <Loaded query={cycle}>
      {(view) =>
        view && (
          <>
            <Stepper
              title={getCycleTitle(back)}
              dates={`${formatShort(view.from)} to ${formatShort(view.to)}`}
              back={back}
              hasEarlier={view.hasEarlier}
              onStep={setBack}
            />
            <MostLogged view={view} />
            {view.trends.map((trend) => (
              <TrendCard key={trend.id} trend={trend} isCurrent={view.today !== null} />
            ))}
          </>
        )
      }
    </Loaded>
  );
}
