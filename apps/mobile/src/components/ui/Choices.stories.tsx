import type { Meta, StoryObj } from '@storybook/react-native-web-vite';
import { useState } from 'react';

import { FLOW_LABELS, toOptions } from '@/lib/labels';

import { DateField } from './DateField';
import { IconChoices } from './IconChoices';

const meta = { title: 'Molecules/Pickers' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const SYMPTOMS = [
  { id: 'bloating', label: 'Bloating' },
  { id: 'headache', label: 'Headache' },
  { id: 'acne', label: 'Acne' },
  { id: 'back_pain', label: 'Back pain' },
];

function Symptoms() {
  const [selected, setSelected] = useState(['headache']);
  return (
    <IconChoices
      label="Symptoms"
      pick="many"
      options={SYMPTOMS}
      selected={selected}
      onToggle={(id) =>
        setSelected(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id])
      }
    />
  );
}

function FlowPicker() {
  const [flow, setFlow] = useState('medium');
  return (
    <IconChoices
      label="Flow"
      pick="one"
      options={toOptions(FLOW_LABELS)}
      selected={[flow]}
      onToggle={setFlow}
    />
  );
}

function Day() {
  const [date, setDate] = useState('2026-12-16');
  return <DateField label="Date" value={date} onChange={setDate} />;
}

export const PickMany: Story = { render: () => <Symptoms /> };
export const PickOne: Story = { render: () => <FlowPicker /> };
/** Opens a month to pick from. */
export const PickADate: Story = { render: () => <Day /> };
