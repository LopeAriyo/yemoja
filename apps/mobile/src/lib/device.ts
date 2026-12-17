import type { ReportMonths, Task } from '@yemoja/contract';
import { addDays, isFuture, parseISO, setHours } from 'date-fns';
import { createEventInCalendarAsync } from 'expo-calendar/legacy';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

import { API_URL, getAuthHeaders } from './api';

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

async function sharePdf(path: string) {
  const url = `${API_URL}${path}`;

  if (Platform.OS === 'web') {
    const response = await fetch(url, { headers: getAuthHeaders() });
    if (!response.ok) throw new Error('The report could not be exported. Try again in a moment.');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(await response.blob());
    link.download = 'yemoja-doctor-report.pdf';
    link.click();
    URL.revokeObjectURL(link.href);
    return;
  }

  const file = await File.downloadFileAsync(url, new File(Paths.cache, 'yemoja-doctor-report.pdf'), {
    headers: getAuthHeaders(),
    idempotent: true,
  });
  await Sharing.shareAsync(file.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' });
}

export const shareReport = (reportId: string) => sharePdf(`/reports/${reportId}/pdf`);
export const shareRecentReport = (months: ReportMonths) => sharePdf(`/reports/last/${months}/pdf`);
