export type Muscle = 'Push' | 'Pull' | 'Legs' | 'Core';

export type Exercise = {
  id: string;
  name: string;
  muscle: Muscle;
  equipment: string;
  cue: string;
};

export type WorkoutBlock = {
  exerciseId: string;
  sets: number;
  reps: number;
  load: number;
};

export type Workout = {
  id: string;
  title: string;
  date: string;
  blocks: WorkoutBlock[];
};

export type Meal = {
  id: string;
  name: string;
  kcal: number;
  protein: number;
  date: string;
};
