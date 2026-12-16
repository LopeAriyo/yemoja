import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

/** The small click of passing from one day to the next. */
export function tick() {
  if (Platform.OS !== 'web') void Haptics.selectionAsync();
}
