import type { ReactNode } from 'react';
import { Text, View } from 'react-native';

interface GroupProps {
  title: string;
  note?: string;
  children: ReactNode;
}

/** One heading and the set below it, the same on every page here. */
export function Group({ title, note, children }: GroupProps) {
  return (
    <View className="mb-10 gap-4">
      <View className="gap-1">
        <Text role="heading" aria-level={2} className="type-h2 text-ink">
          {title}
        </Text>
        {note && <Text className="type-small max-w-[560px] text-ink">{note}</Text>}
      </View>
      {children}
    </View>
  );
}

interface SpecimenProps {
  /** What it is called in the code. */
  name: string;
  note?: string;
  children: ReactNode;
}

export function Specimen({ name, note, children }: SpecimenProps) {
  return (
    <View className="items-start gap-2">
      {children}
      <View>
        <Text className="type-caption-strong text-ink">{name}</Text>
        {note && <Text className="type-caption text-ink">{note}</Text>}
      </View>
    </View>
  );
}

export const Row = ({ children }: { children: ReactNode }) => (
  <View className="flex-row flex-wrap items-end gap-6">{children}</View>
);

/** The widths everything is checked at. */
export const SCREENS = [
  { name: 'Small phone', width: 320, height: 640 },
  { name: 'Phone', width: 390, height: 760 },
  { name: 'Tablet', width: 768, height: 900 },
  { name: 'Desktop', width: 1440, height: 900 },
] as const;

interface FrameProps {
  name: string;
  width: number;
  height?: number;
  children: ReactNode;
}

/** A screen of one size. Wider ones scroll sideways inside the page. */
export function Frame({ name, width, height, children }: FrameProps) {
  return (
    <View className="max-w-full gap-2">
      <Text className="type-small-strong text-ink">
        {name}, {width}
      </Text>
      <View role="region" aria-label={`${name} preview`} tabIndex={0} className="max-w-full overflow-scroll">
        <View className="bg-page" style={{ width, height }}>
          {children}
        </View>
      </View>
    </View>
  );
}
