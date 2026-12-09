import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

import { seedMeals, seedWorkouts } from './data';
import { todayKey } from './format';
import type { Meal, Workout, WorkoutBlock } from './types';

type WorkoutInput = {
  title: string;
  blocks: WorkoutBlock[];
};

type MealInput = {
  name: string;
  kcal: number;
  protein: number;
};

type GymStore = {
  workouts: Workout[];
  meals: Meal[];
  addWorkout: (input: WorkoutInput) => void;
  addMeal: (input: MealInput) => void;
};

const GymContext = createContext<GymStore | null>(null);

export function GymProvider({ children }: { children: ReactNode }) {
  const [workouts, setWorkouts] = useState<Workout[]>(seedWorkouts);
  const [meals, setMeals] = useState<Meal[]>(seedMeals);

  const addWorkout = useCallback((input: WorkoutInput) => {
    setWorkouts((current) => [
      {
        id: `w-${Date.now()}`,
        title: input.title.trim() || 'Session',
        date: todayKey(),
        blocks: input.blocks,
      },
      ...current,
    ]);
  }, []);

  const addMeal = useCallback((input: MealInput) => {
    setMeals((current) => [
      {
        id: `m-${Date.now()}`,
        name: input.name.trim(),
        kcal: Math.round(input.kcal),
        protein: Math.round(input.protein),
        date: todayKey(),
      },
      ...current,
    ]);
  }, []);

  const value = useMemo(
    () => ({ workouts, meals, addWorkout, addMeal }),
    [workouts, meals, addWorkout, addMeal],
  );

  return <GymContext.Provider value={value}>{children}</GymContext.Provider>;
}

export function useGym() {
  const store = useContext(GymContext);
  if (!store) {
    throw new Error('useGym must be used within GymProvider');
  }
  return store;
}
