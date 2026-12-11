import type { WorkoutBlock } from './types';

function pad(value: number) {
  return String(value).padStart(2, '0');
}

export function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function todayKey() {
  return dateKey(new Date());
}

export function shiftKey(days: number, from = new Date()) {
  const date = new Date(from);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

export function parseKey(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day);
}

/** JS weekday: 0 = Sunday … 6 = Saturday. Default Monday. */
export type WeekStartsOn = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const WEEKDAY_OPTIONS: { value: WeekStartsOn; label: string }[] = [
  { value: 0, label: 'Sun' },
  { value: 1, label: 'Mon' },
  { value: 2, label: 'Tue' },
  { value: 3, label: 'Wed' },
  { value: 4, label: 'Thu' },
  { value: 5, label: 'Fri' },
  { value: 6, label: 'Sat' },
];

export function weekKeys(anchor = new Date(), weekStartsOn: WeekStartsOn = 1) {
  const date = new Date(anchor);
  const day = date.getDay();
  const offset = (day - weekStartsOn + 7) % 7;
  date.setDate(date.getDate() - offset);
  return Array.from({ length: 7 }, (_, index) => {
    const item = new Date(date);
    item.setDate(date.getDate() + index);
    return dateKey(item);
  });
}

export function weekStartKey(anchor = new Date(), weekStartsOn: WeekStartsOn = 1) {
  return weekKeys(anchor, weekStartsOn)[0];
}

/** Short range label, e.g. "3–9 Mar 2026". */
export function formatWeekRange(startKey: string) {
  const start = parseKey(startKey);
  const end = parseKey(shiftDateKey(startKey, 6));
  const sameMonth =
    start.getMonth() === end.getMonth() && start.getFullYear() === end.getFullYear();
  if (sameMonth) {
    return `${start.getDate()}–${end.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })}`;
  }
  const startLabel = start.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
  const endLabel = end.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  return `${startLabel} – ${endLabel}`;
}

export function shiftDateKey(key: string, days: number) {
  return shiftKey(days, parseKey(key));
}

export function monthKeys(anchor = new Date()) {
  const year = anchor.getFullYear();
  const month = anchor.getMonth();
  const days = new Date(year, month + 1, 0).getDate();
  return Array.from({ length: days }, (_, index) => dateKey(new Date(year, month, index + 1)));
}

export function monthLabel(anchor = new Date()) {
  return anchor.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

export function weekdayShort(key: string) {
  return parseKey(key).toLocaleDateString('en-GB', { weekday: 'short' });
}

export function formatDay(key: string) {
  if (key === todayKey()) return 'Today';
  return parseKey(key).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatLong(key: string) {
  return parseKey(key).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
  });
}

export function formatLoad(load: number) {
  return load === 0 ? 'bodyweight' : `${load} kg`;
}

export function formatBlock(block: WorkoutBlock, name: string) {
  return `${name} · ${block.sets}×${block.reps} · ${formatLoad(block.load)}`;
}

/** Inclusive journey day number (start date = day 1). */
export function journeyDay(startDate: string, onDate = todayKey()) {
  const start = parseKey(startDate).getTime();
  const end = parseKey(onDate).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return 1;
  return Math.floor((end - start) / 86400000) + 1;
}

export function daysBetween(startDate: string, endDate = todayKey()) {
  return Math.max(0, journeyDay(startDate, endDate) - 1);
}
