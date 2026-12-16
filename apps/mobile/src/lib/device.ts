import type { Task } from '@yemoja/contract';
import { addDays, isFuture, parseISO, setHours } from 'date-fns';
import { createEventInCalendarAsync } from 'expo-calendar/legacy';
import { Platform } from 'react-native';

/** Reminders and calendar events belong to the phone, so the web goes without. */
export const HAS_DEVICE_FEATURES = Platform.OS !== 'web';

const REMINDER_HOUR = 9;

/** Returns what to tell the person, whichever way it went. */
export async function remindMe(task: Task): Promise<string> {
  const date = setHours(parseISO(task.dueDate), REMINDER_HOUR);
  if (!isFuture(date)) return 'That date has already passed, so there’s nothing to remind you about.';

  // Loaded on first use, because it complains on platforms without push.
  const Notifications = await import('expo-notifications');
  const { granted } = await Notifications.requestPermissionsAsync();
  if (!granted) return 'Turn on notifications for this app in your phone’s settings first.';

  await Notifications.scheduleNotificationAsync({
    // Using the task's id means a second tap replaces the reminder.
    identifier: task.id,
    content: { title: task.title, body: 'You asked me to remind you about this today.' },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date },
  });
  return 'I’ll remind you at 9am on the day.';
}

export async function addToPhoneCalendar({ title, notes, dueDate }: Task) {
  const startDate = parseISO(dueDate);
  // Android counts an all-day event up to its end date, and iOS counts it in.
  const endDate = Platform.OS === 'android' ? addDays(startDate, 1) : startDate;
  await createEventInCalendarAsync({ title, notes, startDate, endDate, allDay: true });
}
