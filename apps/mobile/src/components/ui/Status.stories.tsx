import type { Meta, StoryObj } from '@storybook/react-native-web-vite';

import { DemoNote } from './Screen';
import { ErrorText } from './Status';

const meta = { title: 'Atoms/Messages' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const ErrorMessage: Story = {
  render: () => <ErrorText error={new Error('I couldn’t save that. Please try again.')} />,
};
/** Sits under the header, so nobody mistakes this for real advice. */
export const Demo: Story = { render: () => <DemoNote /> };
