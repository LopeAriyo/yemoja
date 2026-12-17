import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { Image, View } from 'react-native';

import { Mark, Wordmark } from '@/components/ui/Logo';
import { useColours } from '@/theme/ThemeProvider';

import { Group, Row, Specimen } from './Sheet';

const meta = {
  title: 'Atoms/Logos',
  // The pale mark is a logo, which the contrast rules leave out.
  parameters: { isWide: true, a11y: { config: { rules: [{ id: 'color-contrast', enabled: false }] } } },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function AllLogosSheet() {
  const colours = useColours();
  return (
    <>
      <Group title="Stacked" note="The two together, as they are on the welcome screen.">
        <Specimen name="stacked / surface and ink">
          <View className="items-center">
            <Mark size={160} color={colours.surface} />
            <Wordmark size={56} />
          </View>
        </Specimen>
      </Group>
      <Group title="Wordmark" note="Always lower case, and always with the full stop.">
        <Row>
          <Specimen name="wordmark / on page">
            <Wordmark size={56} />
          </Specimen>
          <Specimen name="wordmark / on primary">
            <View className="rounded-3xl bg-primary px-6 py-3">
              <Wordmark size={56} color={colours['on-primary']} />
            </View>
          </Specimen>
        </Row>
      </Group>
      <Group title="Mark" note="For where the name is already there, such as below an app icon.">
        <Row>
          <Specimen name="mark / on page">
            <Mark size={96} />
          </Specimen>
          <Specimen name="mark / on primary">
            <View className="rounded-3xl bg-primary px-6">
              <Mark size={96} color={colours['on-primary']} />
            </View>
          </Specimen>
          <Specimen name="app icon">
            <Image
              // Relative, so it still loads when Storybook is served from /storybook.
              source={{ uri: './images/icon.png' }}
              accessibilityLabel="Yemoja app icon"
              style={{ width: 112, height: 112, borderRadius: 25 }}
            />
          </Specimen>
        </Row>
      </Group>
    </>
  );
}

/** The colours follow the mode. Switch it in the toolbar to see the others. */
export const AllLogos: Story = { render: () => <AllLogosSheet /> };
