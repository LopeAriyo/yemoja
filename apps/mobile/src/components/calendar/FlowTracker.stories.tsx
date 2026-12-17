import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { FlowTracker } from './FlowTracker';

const meta = { title: 'Organisms/Flow tracker' } satisfies Meta;
export default meta;

export const NothingLogged: StoryObj<typeof meta> = {
  render: () => <FlowTracker date="2026-12-16" logged={null} />,
};
