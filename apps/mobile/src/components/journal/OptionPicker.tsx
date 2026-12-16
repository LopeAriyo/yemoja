import type { Measures, Option, OptionGroup, Selection } from '@yemoja/contract';
import { useState } from 'react';
import { View } from 'react-native';

import { Chips } from '@/components/ui/Chips';
import { Disclosure } from '@/components/ui/Disclosure';
import { isMood } from '@/components/ui/Face';
import { isGlyph } from '@/components/ui/glyphs';
import { IconChoices } from '@/components/ui/IconChoices';
import { NumberField } from '@/components/ui/NumberField';

interface Picked {
  selections: Selection[];
  measures: Measures;
}

interface OptionPickerProps extends Picked {
  groups: OptionGroup[];
  hiddenOptions?: string[];
  onChange: (picked: Partial<Picked>) => void;
}

/** Opened when nothing is picked yet, so there is somewhere to begin. */
const FIRST_OPEN = 2;

const hasIcon = ({ id }: Option) => isMood(id) || isGlyph(id);

export function OptionPicker({
  groups,
  hiddenOptions = [],
  selections,
  measures,
  onChange,
}: OptionPickerProps) {
  const isPicked = (id: string) => selections.some(({ option }) => option === id);
  const getSummary = ({ options, measure }: OptionGroup) => {
    const value = measure && measures[measure.id];
    return [
      ...(measure && value !== undefined && value !== null ? [`${value} ${measure.unit}`] : []),
      ...options.filter(({ id }) => isPicked(id)).map(({ label }) => label),
    ].join(', ');
  };

  const [open, setOpen] = useState<string[]>(() => {
    const used = groups.filter(getSummary);
    return (used.length > 0 ? used : groups.slice(0, FIRST_OPEN)).map(({ id }) => id);
  });

  const toggle = ({ pick, options }: OptionGroup, { id: option, isExclusive }: Option) => {
    if (isPicked(option)) {
      onChange({ selections: selections.filter((selection) => selection.option !== option) });
      return;
    }
    // "Pain free" clears the pains, and a pain clears "Pain free".
    const others = selections.filter((selection) => {
      const inGroup = options.find(({ id }) => id === selection.option);
      return !inGroup || !(pick === 'one' || isExclusive || inGroup.isExclusive);
    });
    onChange({ selections: [...others, { option, details: {} }] });
  };

  const setDetail = (option: string, detail: string, choice: string) => {
    onChange({
      selections: selections.map((selection) => {
        if (selection.option !== option) return selection;
        const { [detail]: current, ...rest } = selection.details;
        return { option, details: current === choice ? rest : { ...rest, [detail]: choice } };
      }),
    });
  };

  const setMeasure = (id: string, value: number | undefined) => {
    const { [id]: _, ...rest } = measures;
    onChange({ measures: value === undefined ? rest : { ...rest, [id]: value } });
  };

  return (
    <View className="gap-3">
      {groups.map((group) => {
        const { id: groupId, label, pick, measure } = group;
        // Something already logged stays visible, even if it was hidden later.
        const options = group.options.filter(({ id }) => !hiddenOptions.includes(id) || isPicked(id));
        if (options.length === 0 && !measure) return null;

        const choices = {
          label,
          pick,
          options,
          isLabelHidden: true,
          selected: selections.map(({ option }) => option),
          onToggle: (id: string) =>
            toggle(
              group,
              options.find((option) => option.id === id)!,
            ),
        };
        return (
          <Disclosure
            key={groupId}
            id={groupId}
            label={label}
            summary={getSummary(group)}
            isOpen={open.includes(groupId)}
            onToggle={() =>
              setOpen((all) =>
                all.includes(groupId) ? all.filter((item) => item !== groupId) : [...all, groupId],
              )
            }>
            {measure && (
              <NumberField
                measure={measure}
                value={measures[measure.id]}
                onChange={(value) => setMeasure(measure.id, value)}
              />
            )}
            {/* Parts of the body and long lists of names read better without icons. */}
            {options.length > 0 &&
              (options.every(hasIcon) ? <IconChoices {...choices} /> : <Chips {...choices} />)}
            {options.map(({ id, label: name, details }) => {
              const selection = selections.find(({ option }) => option === id);
              if (!selection || details.length === 0) return null;
              return (
                <View key={id} className="gap-5 rounded-2xl bg-inset p-4">
                  {details.map((detail) => (
                    <Chips
                      key={detail.id}
                      label={`${name}. ${detail.label}`}
                      pick="one"
                      options={detail.choices}
                      selected={[selection.details[detail.id] ?? '']}
                      onToggle={(choice) => setDetail(id, detail.id, choice)}
                    />
                  ))}
                </View>
              );
            })}
          </Disclosure>
        );
      })}
    </View>
  );
}
