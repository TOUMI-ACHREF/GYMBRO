import { exerciseById } from './catalog';
import { weekKeys, type WeekStartsOn } from './format';
import type { Session } from './types';

export const MUSCLE_REGIONS = [
  'chest',
  'front_delts',
  'rear_delts',
  'biceps',
  'triceps',
  'forearms',
  'abs',
  'obliques',
  'traps',
  'lats',
  'lower_back',
  'glutes',
  'quads',
  'hamstrings',
  'adductors',
  'calves',
] as const;

export type MuscleRegionId = (typeof MUSCLE_REGIONS)[number];

export type MuscleTarget = 1 | 2 | 3;

export type MuscleTargets = Record<MuscleRegionId, MuscleTarget>;

export const MUSCLE_LABELS: Record<MuscleRegionId, string> = {
  chest: 'Chest',
  front_delts: 'Front delts',
  rear_delts: 'Rear delts',
  biceps: 'Biceps',
  triceps: 'Triceps',
  forearms: 'Forearms',
  abs: 'Abs',
  obliques: 'Obliques',
  traps: 'Traps',
  lats: 'Lats',
  lower_back: 'Lower back',
  glutes: 'Glutes',
  quads: 'Quads',
  hamstrings: 'Hamstrings',
  adductors: 'Adductors',
  calves: 'Calves',
};

const PRIMARY_TO_REGION: Record<string, MuscleRegionId> = {
  pectoralis_major: 'chest',
  anterior_deltoid: 'front_delts',
  lateral_deltoid: 'front_delts',
  posterior_deltoid: 'rear_delts',
  biceps_brachii: 'biceps',
  brachialis: 'biceps',
  triceps_brachii: 'triceps',
  brachioradialis: 'forearms',
  forearm_flexors: 'forearms',
  forearm_extensors: 'forearms',
  rectus_abdominis: 'abs',
  transverse_abdominis: 'abs',
  hip_flexors: 'abs',
  obliques: 'obliques',
  trapezius: 'traps',
  latissimus_dorsi: 'lats',
  rhomboids: 'lats',
  infraspinatus_teres_minor: 'rear_delts',
  erector_spinae: 'lower_back',
  quadratus_lumborum: 'lower_back',
  gluteus_maximus: 'glutes',
  gluteus_medius: 'glutes',
  hamstrings: 'hamstrings',
  quadriceps: 'quads',
  adductors: 'adductors',
  abductors: 'adductors',
  gastrocnemius: 'calves',
  soleus: 'calves',
  tibialis_anterior: 'calves',
};

export function defaultMuscleTargets(value: MuscleTarget = 2): MuscleTargets {
  return Object.fromEntries(MUSCLE_REGIONS.map((id) => [id, value])) as MuscleTargets;
}

export function regionsForExercise(exerciseId: string): MuscleRegionId[] {
  const exercise = exerciseById(exerciseId);
  if (!exercise) return [];
  const regions = new Set<MuscleRegionId>();
  for (const muscle of exercise.primaryMuscles) {
    const region = PRIMARY_TO_REGION[muscle];
    if (region) regions.add(region);
  }
  return [...regions];
}

export function regionsForSession(session: Session): Set<MuscleRegionId> {
  const regions = new Set<MuscleRegionId>();
  for (const block of session.blocks) {
    for (const region of regionsForExercise(block.exerciseId)) {
      regions.add(region);
    }
  }
  return regions;
}

/** Count distinct logged sessions this week that hit each muscle. */
export function weeklyMuscleHits(
  sessions: Session[],
  anchor = new Date(),
  weekStartsOn: WeekStartsOn = 1,
): Record<MuscleRegionId, number> {
  const week = weekKeys(anchor, weekStartsOn);
  const start = week[0];
  const end = week[week.length - 1];
  const hits = Object.fromEntries(MUSCLE_REGIONS.map((id) => [id, 0])) as Record<MuscleRegionId, number>;

  for (const session of sessions) {
    if (session.date < start || session.date > end) continue;
    for (const region of regionsForSession(session)) {
      hits[region] += 1;
    }
  }
  return hits;
}

export type MuscleHeat = 'idle' | 'yellow' | 'orange' | 'green';

export function muscleHeat(hits: number, target: MuscleTarget): MuscleHeat {
  if (hits <= 0) return 'idle';
  if (target === 1) return 'green';
  if (target === 2) return hits >= 2 ? 'green' : 'orange';
  // target === 3
  if (hits >= 3) return 'green';
  if (hits === 2) return 'orange';
  return 'yellow';
}

export const HEAT_COLORS: Record<MuscleHeat, string> = {
  idle: '#6E6B69',
  yellow: '#E8C56B',
  orange: '#E89A5C',
  green: '#8FDB9A',
};
