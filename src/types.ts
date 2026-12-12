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
  /** Label for one measure unit, e.g. "1 cup". */
  measure: string;
  /** Grams for one measure. */
  measureGrams: number;
  /** Nutrition for one measure. */
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type IngredientMode = 'measure' | 'grams';

/** One food line in a meal: either N measures, or custom grams. */
export type MealIngredient = {
  foodId: string;
  mode: IngredientMode;
  /** Measure count, or grams, depending on mode. */
  amount: number;
};

export type MealTemplate = {
  id: string;
  name: string;
  ingredients: MealIngredient[];
  /** Used when ingredients are empty (custom manual macros). */
  macros?: Nutrition;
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
