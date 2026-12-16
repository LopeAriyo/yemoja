import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import type { Measure } from '@yemoja/contract';
import { useState } from 'react';

import { NumberField } from './NumberField';
import { SearchField } from './SearchField';
import { TextField } from './TextField';

const SLEEP: Measure = {
  id: 'sleep_hours',
  label: 'How long did you sleep?',
  unit: 'hours',
  min: 0,
  max: 24,
  step: 0.5,
  start: 7,
};

const meta = { title: 'Molecules/Fields' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

function TextExample({ isLong }: { isLong?: boolean }) {
  const [value, setValue] = useState('');
  return <TextField label="Anything else?" isLong={isLong} value={value} onChangeText={setValue} />;
}
function NumberExample({ start }: { start?: number }) {
  const [value, setValue] = useState(start);
  return <NumberField measure={SLEEP} value={value} onChange={setValue} />;
}
function SearchExample() {
  const [value, setValue] = useState('blood clots');
  return <SearchField label="Search your history" value={value} onChangeText={setValue} />;
}

export const ShortText: Story = { render: () => <TextExample /> };
export const LongText: Story = { render: () => <TextExample isLong /> };
export const Number: Story = { render: () => <NumberExample start={7.5} /> };
/** The limits come from the API, and so does the message. */
export const NumberOutOfRange: Story = { render: () => <NumberExample start={30} /> };
export const Search: Story = { render: () => <SearchExample /> };
