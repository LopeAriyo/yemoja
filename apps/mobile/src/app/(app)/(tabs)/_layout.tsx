import { Tabs } from 'expo-router/js-tabs';

import { TAB_LABEL, TabIcon, TABS } from '@/components/ui/TabIcon';
import { useColours } from '@/theme/ThemeProvider';

export const unstable_settings = { initialRouteName: 'home' };

export default function TabsLayout() {
  const colours = useColours();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: colours.page },
        tabBarStyle: { backgroundColor: colours.surface, borderTopWidth: 0 },
        tabBarActiveTintColor: colours.ink,
        tabBarInactiveTintColor: colours.muted,
        tabBarLabelStyle: TAB_LABEL,
        tabBarLabelPosition: 'below-icon',
      }}>
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ focused, color }) => (
              <TabIcon icon={icon} isCurrent={focused} color={color as string} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}
