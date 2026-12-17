import { Text, View } from 'react-native';

import { TAB_LABEL, TabIcon, TABS } from '@/components/ui/TabIcon';
import { useColours } from '@/theme/ThemeProvider';

/**
 * The navigator draws the real bar and needs a whole app around it. This lays
 * out the same parts, so a screen can be shown with its tabs.
 */
export function TabBar({ current }: { current: string }) {
  const colours = useColours();
  return (
    <View className="h-[49px] flex-row bg-surface">
      {TABS.map(({ name, title, icon }) => {
        const isCurrent = name === current;
        const color = isCurrent ? colours.ink : colours.muted;
        return (
          <View key={name} className="flex-1 items-center justify-center gap-1">
            <TabIcon icon={icon} isCurrent={isCurrent} color={color} />
            <Text style={[TAB_LABEL, { color }]}>{title}</Text>
          </View>
        );
      })}
    </View>
  );
}
