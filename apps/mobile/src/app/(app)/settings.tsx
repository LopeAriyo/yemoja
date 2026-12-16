import { Text } from 'react-native';

import { Panel } from '@/components/ui/Panel';
import { ModalScreen } from '@/components/ui/Screen';
import { Segments } from '@/components/ui/Segments';
import { useAppearance, type Appearance } from '@/theme/ThemeProvider';

const OPTIONS: { id: Appearance; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'device', label: 'Same as device' },
];

export default function SettingsScreen() {
  const { appearance, setAppearance } = useAppearance();
  return (
    <ModalScreen title="Settings">
      <Panel>
        <Text role="heading" aria-level={2} className="type-body-strong text-ink">
          Light or dark
        </Text>
        <Segments
          label="Light or dark"
          isInset
          options={OPTIONS}
          selected={appearance}
          onSelect={setAppearance}
        />
      </Panel>
    </ModalScreen>
  );
}
