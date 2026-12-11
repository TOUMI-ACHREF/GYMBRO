import type { WorkoutBlock } from './types';

export function defaultBlocks(exerciseIds: string[]): WorkoutBlock[] {
  return exerciseIds.map((exerciseId) => ({
    exerciseId,
    sets: 3,
    reps: 8,
    load: 0,
  }));
}
