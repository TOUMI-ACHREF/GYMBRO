import type { MuscleRegionId } from '../../muscles';

/** Package SVG path ids → GYMBRO muscle regions. */
export const SVG_MUSCLE_TO_REGION: Record<string, MuscleRegionId> = {
  chest: 'chest',
  'front-shoulders': 'front_delts',
  'back-shoulders': 'rear_delts',
  biceps: 'biceps',
  triceps: 'triceps',
  forearms: 'forearms',
  abs: 'abs',
  traps: 'traps',
  lats: 'lats',
  'middle-back': 'lats',
  'lower-back': 'lower_back',
  glutes: 'glutes',
  quads: 'quads',
  hamstrings: 'hamstrings',
  calves: 'calves',
  tibialis: 'calves',
};

export type MuscleSvgProps = {
  width?: number | string;
  height?: number | string;
  /** Fill color keyed by SVG muscle id (`chest`, `lats`, …). */
  fills?: Partial<Record<string, string>>;
  idleColor?: string;
  outlineColor?: string;
  outlineWidth?: number;
};

export type MuscleSvgRegion = {
  id: string;
  d: string;
  baseFill: string;
  selectable: boolean;
  clip?: string;
};
