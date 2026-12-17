import { addMonths, format, isSameYear, parseISO } from 'date-fns';

export const toIsoDate = (date: Date) => format(date, 'yyyy-MM-dd');
/** 8 May, or 8 May 2025 in another year. */
export const formatDay = (date: string) =>
  format(parseISO(date), isSameYear(parseISO(date), new Date()) ? 'd MMMM' : 'd MMMM yyyy');
/** Friday, 8 May */
export const formatWeekday = (date: string) => format(parseISO(date), 'EEEE, d MMMM');
export const formatShort = (date: string) => format(parseISO(date), 'd MMM');
export const formatMonth = (month: string) => format(parseISO(`${month}-01`), 'MMMM yyyy');
export const shiftMonth = (month: string, by: number) =>
  format(addMonths(parseISO(`${month}-01`), by), 'yyyy-MM');
