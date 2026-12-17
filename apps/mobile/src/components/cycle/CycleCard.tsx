import { Text, View } from 'react-native';

interface CycleCardProps {
  day: number;
  date: string;
  status: string;
  /** The circle's width. Everything inside is sized from it. */
  size: number;
}

/**
 * The text is held to the circle's size. The wheel reads it all out instead.
 * Phones crop a letter taller than its line, so every line is given more
 * height than its text, and a three digit day is set smaller.
 */
export function CycleCard({ day, date, status, size }: CycleCardProps) {
  const number = size * (day < 100 ? 0.36 : 0.26);
  const small = Math.max(11, size * 0.058);
  return (
    <View
      className="items-center justify-center rounded-full bg-primary"
      style={{ width: size, height: size }}>
      <Text
        className="font-sans text-on-primary"
        style={{ fontSize: size * 0.072, lineHeight: size * 0.11 }}
        allowFontScaling={false}>
        {date}
      </Text>
      <View className="flex-row items-center justify-center" style={{ width: size * 0.84 }}>
        <Text
          className="font-sans text-on-primary"
          style={{ fontSize: size * 0.1, lineHeight: size * 0.15, marginRight: size * 0.02 }}
          allowFontScaling={false}>
          Day
        </Text>
        <Text
          className="shrink font-display text-on-primary"
          style={{ fontSize: number, lineHeight: number * 1.3 }}
          numberOfLines={1}
          allowFontScaling={false}>
          {day}
        </Text>
      </View>
      <Text
        className="text-center font-sans text-on-primary"
        style={{ fontSize: small, lineHeight: small * 1.4, width: size * 0.66 }}
        allowFontScaling={false}>
        {status}
      </Text>
    </View>
  );
}
