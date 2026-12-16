import type { ReviewItem } from '@yemoja/contract';
import { fireEvent, render, screen } from '@testing-library/react-native';

import { ReviewForm } from '@/components/chat/ReviewForm';
import { ThemeProvider } from '@/theme/ThemeProvider';

const DETAILS = { type: 'cervical_screening', notes: '', status: 'to_do' } as const;
const ITEMS: ReviewItem[] = [
  { ...DETAILS, id: 'a', title: 'Book smear test', dueDate: '2026-12-20', isIncluded: true },
  { ...DETAILS, id: 'b', title: 'Buy pads', dueDate: '2026-12-21', isIncluded: true },
];

async function open() {
  const onConfirm = jest.fn();
  await render(<ReviewForm items={ITEMS} isSaving={false} onConfirm={onConfirm} />, {
    wrapper: ThemeProvider,
  });
  return onConfirm;
}
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));

describe('CHT-2: nothing reaches Calendar without a check', () => {
  test('sends what was renamed, and leaves out what was unticked', async () => {
    const onConfirm = await open();
    await fireEvent.changeText(screen.getAllByLabelText('Name')[0]!, 'Smear test at 9am');
    await fireEvent.press(screen.getAllByRole('checkbox', { name: 'Add this' })[1]!);
    await press('Add to my calendar');
    expect(onConfirm).toHaveBeenCalledWith([{ ...ITEMS[0], title: 'Smear test at 9am' }]);
  });

  test('will not save something with no name', async () => {
    const onConfirm = await open();
    await fireEvent.changeText(screen.getAllByLabelText('Name')[0]!, ' ');
    expect(screen.getByRole('button', { name: 'Add to my calendar' })).toBeDisabled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  test('saves nothing when asked not to', async () => {
    const onConfirm = await open();
    await press('Don’t save anything');
    expect(onConfirm).toHaveBeenCalledWith([]);
  });
});
