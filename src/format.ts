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

export function shiftKey(days: number) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

export function formatDay(key: string) {
  if (key === todayKey()) return 'Today';
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
  });
}

export function formatLong(key: string) {
  const [year, month, day] = key.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-GB', {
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
