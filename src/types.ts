export type ExerciseImages = {
  start: string | null;
};

export type Exercise = {
  id: string;
  name: string;
  description: string;
  category: string;
  difficulty: string | null;
  bodyPart: string | null;
  equipment: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  tips: string[];
  images: ExerciseImages;
};

/** Logged performance for one exercise in a session. */
export type WorkoutBlock = {
  exerciseId: string;
  sets: number;
  reps: number;
  load: number;
};

/** Saved workout plan: exercises only — sets/kg are filled when logging. */
export type WorkoutTemplate = {
  id: string;
  title: string;
  exerciseIds: string[];
};

export type Session = {
  id: string;
  title: string;
  date: string;
  templateId?: string;
  blocks: WorkoutBlock[];
};

export type Nutrition = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
  sugar: number;
  saturatedFat: number;
  salt: number;
};

export type Food = {
  id: string;
  name: string;
  category: string;
  /** Free-text notes used for search only. */
  ingredients: string;
  /** Gram basis for kcal / P / C / F (always 100 for open-food-calories). */
  portionGrams: number;
  /** Suggested default grams when adding to a meal. */
  servingGrams: number;
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
  emoji: string;
};

export type MealIngredient = {
  foodId: string;
  grams: number;
};

export type MealTemplate = {
  id: string;
  name: string;
  ingredients: MealIngredient[];
};

export type Meal = {
  id: string;
  name: string;
  date: string;
  templateId?: string;
  ingredients: MealIngredient[];
  macros: Nutrition;
};

export type NutritionGoals = {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type TabId = 'generals' | 'history' | 'today' | 'workout' | 'meals';
