import { Directory, File, Paths } from 'expo-file-system';

import type { WeekStartsOn } from './format';
import { defaultMuscleTargets, type MuscleTargets } from './muscles';
import type { Meal, MealTemplate, NutritionGoals, Session, WorkoutTemplate } from './types';

export type UserProfile = {
  startDate: string;
  heightCm: number;
  weightKg: number;
};

export type PersistedData = {
  version: 1;
  profile: UserProfile;
  goals: NutritionGoals;
  selectedDate: string;
  templates: WorkoutTemplate[];
  mealTemplates: MealTemplate[];
  sessions: Session[];
  meals: Meal[];
  muscleTargets?: MuscleTargets;
  weekStartsOn?: WeekStartsOn;
  restDays?: string[];
};

export function normalizeWeekStartsOn(raw?: number | null): WeekStartsOn {
  if (raw === 0 || raw === 1 || raw === 2 || raw === 3 || raw === 4 || raw === 5 || raw === 6) {
    return raw;
  }
  return 1;
}

export function normalizeRestDays(raw?: string[] | null): string[] {
  if (!Array.isArray(raw)) return [];
  return [...new Set(raw.filter((key) => /^\d{4}-\d{2}-\d{2}$/.test(key)))];
}

export function normalizeMuscleTargets(raw?: Partial<MuscleTargets> | null): MuscleTargets {
  const defaults = defaultMuscleTargets(2);
  if (!raw) return defaults;
  return Object.fromEntries(
    Object.entries(defaults).map(([id, fallback]) => {
      const value = raw[id as keyof MuscleTargets];
      return [id, value === 1 || value === 2 || value === 3 ? value : fallback];
    }),
  ) as MuscleTargets;
}

const FOLDER = 'gymbro';
const FILE = 'gymbro-data.json';

function dataDir() {
  return new Directory(Paths.document, FOLDER);
}

function dataFile() {
  return new File(Paths.document, FOLDER, FILE);
}

export function storagePathLabel() {
  return `${FOLDER}/${FILE}`;
}

export async function loadPersistedData(): Promise<PersistedData | null> {
  try {
    const file = dataFile();
    if (!file.exists) return null;
    const raw = await file.text();
    const parsed = JSON.parse(raw) as PersistedData;
    if (!parsed || parsed.version !== 1) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function savePersistedData(data: PersistedData): Promise<void> {
  const dir = dataDir();
  if (!dir.exists) {
    dir.create({ intermediates: true, idempotent: true });
  }

  const file = dataFile();
  const payload = JSON.stringify(data);

  if (!file.exists) {
    file.create({ intermediates: true });
  }

  await file.write(payload);
}
