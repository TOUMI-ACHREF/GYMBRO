import { todayKey } from './format';
import type { Exercise, Meal, Workout } from './types';

export const EXERCISES: Exercise[] = [
  {
    id: 'bench',
    name: 'Bench press',
    muscle: 'Push',
    equipment: 'Barbell',
    cue: 'Feet planted. Touch the chest and lock out without bouncing.',
  },
  {
    id: 'ohp',
    name: 'Overhead press',
    muscle: 'Push',
    equipment: 'Barbell',
    cue: 'Ribs down. Keep the bar close to the face.',
  },
  {
    id: 'incline',
    name: 'Incline press',
    muscle: 'Push',
    equipment: 'Dumbbell',
    cue: 'Bench near 30°. Stop when the upper arms are parallel.',
  },
  {
    id: 'dip',
    name: 'Dip',
    muscle: 'Push',
    equipment: 'Bodyweight',
    cue: 'Lean slightly forward. Keep the shoulders down.',
  },
  {
    id: 'pullup',
    name: 'Pull-up',
    muscle: 'Pull',
    equipment: 'Bar',
    cue: 'Dead hang to chin over the bar. No kip.',
  },
  {
    id: 'row',
    name: 'Barbell row',
    muscle: 'Pull',
    equipment: 'Barbell',
    cue: 'Torso still. Pull toward the hip, not the neck.',
  },
  {
    id: 'pulldown',
    name: 'Lat pulldown',
    muscle: 'Pull',
    equipment: 'Cable',
    cue: 'Chest up. Bring the bar to the collarbone.',
  },
  {
    id: 'facepull',
    name: 'Face pull',
    muscle: 'Pull',
    equipment: 'Cable',
    cue: 'Hands finish beside the ears, elbows high.',
  },
  {
    id: 'squat',
    name: 'Back squat',
    muscle: 'Legs',
    equipment: 'Barbell',
    cue: 'Brace, sit between the heels, then stand tall.',
  },
  {
    id: 'rdl',
    name: 'Romanian deadlift',
    muscle: 'Legs',
    equipment: 'Barbell',
    cue: 'Soft knees, hips back, bar close to the legs.',
  },
  {
    id: 'lunge',
    name: 'Walking lunge',
    muscle: 'Legs',
    equipment: 'Dumbbell',
    cue: 'Short stride. Lower the back knee toward the floor.',
  },
  {
    id: 'legpress',
    name: 'Leg press',
    muscle: 'Legs',
    equipment: 'Machine',
    cue: 'Feet mid-plate. Do not slam the lockout.',
  },
  {
    id: 'plank',
    name: 'Plank',
    muscle: 'Core',
    equipment: 'Bodyweight',
    cue: 'Ribs and pelvis stacked. Glutes lightly on.',
  },
  {
    id: 'raise',
    name: 'Hanging leg raise',
    muscle: 'Core',
    equipment: 'Bar',
    cue: 'Posterior tilt first, then lift the knees.',
  },
  {
    id: 'crunch',
    name: 'Cable crunch',
    muscle: 'Core',
    equipment: 'Cable',
    cue: 'Round the spine. Keep the hips planted.',
  },
];

export const seedWorkouts: Workout[] = [
  {
    id: 'w-seed',
    title: 'Push',
    date: todayKey(),
    blocks: [
      { exerciseId: 'bench', sets: 4, reps: 6, load: 80 },
      { exerciseId: 'ohp', sets: 3, reps: 8, load: 40 },
    ],
  },
];

export const seedMeals: Meal[] = [
  { id: 'm-oats', name: 'Oats and whey', kcal: 480, protein: 36, date: todayKey() },
  { id: 'm-lunch', name: 'Chicken, rice, greens', kcal: 720, protein: 52, date: todayKey() },
];

export function exerciseById(id: string) {
  return EXERCISES.find((exercise) => exercise.id === id);
}
