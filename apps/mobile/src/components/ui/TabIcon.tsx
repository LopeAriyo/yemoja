import { View } from 'react-native';

import { Icon, type IconName } from './Icon';

export interface Tab {
  name: string;
  title: string;
  icon: IconName;
}

/** In the order they sit. Home is in the middle, and is still where the app opens. */
export const TABS: Tab[] = [
  { name: 'calendar', title: 'Calendar', icon: 'calendar' },
  { name: 'journal', title: 'Journal', icon: 'book' },
  { name: 'home', title: 'Home', icon: 'home' },
  { name: 'insights', title: 'Insights', icon: 'chart' },
  { name: 'chat', title: 'Chat', icon: 'chat' },
];

export const TAB_LABEL = { fontFamily: 'Montserrat_600SemiBold', fontSize: 10, lineHeight: 14 };

interface TabIconProps {
  icon: IconName;
  isCurrent: boolean;
  color: string;
}

/** A dot marks the current tab, so it does not rest on colour alone. */
export function TabIcon({ icon, isCurrent, color }: TabIconProps) {
  return (
    <View className="items-center">
      <View className={`absolute -top-1.5 h-1 w-1 rounded-full ${isCurrent ? 'bg-ink' : ''}`} />
      <Icon name={icon} size={20} color={color} />
    </View>
  );
}
