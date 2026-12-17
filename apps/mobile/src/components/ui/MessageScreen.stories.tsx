import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { MessageScreen } from './MessageScreen';

const meta = {
  title: 'Templates/Message screen',
  component: MessageScreen,
  args: {
    title: 'I can’t find that page',
    body: 'It may have moved, or the link could be wrong.',
    action: 'Go to the start',
    onPress: () => undefined,
  },
} satisfies Meta<typeof MessageScreen>;
export default meta;

export const NotFound: StoryObj<typeof meta> = {};
