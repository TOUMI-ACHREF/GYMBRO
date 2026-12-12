import catalog from '../assets/foods/foods.json';

import type { Food, IngredientMode, MealIngredient, Nutrition } from './types';

type FoodFile = {
  source: string;
  attribution: string;
  count: number;
  categories: string[];
  foods: {
    id: string;
    name: string;
    category: string;
    measure: string;
    measure_grams: number;
    kcal: number;
    protein: number;
    carbs: number;
    fat: number;
  }[];
};

const data = catalog as FoodFile;

export const FOODS: Food[] = data.foods.map((food) => ({
  id: food.id,
  name: food.name,
  category: food.category,
  measure: food.measure || '1 serving',
  measureGrams: food.measure_grams > 0 ? food.measure_grams : 100,
  kcal: food.kcal,
  protein: food.protein,
  carbs: food.carbs,
  fat: food.fat,
}));

export const FOOD_CATEGORIES = data.categories;
export const FOOD_ATTRIBUTION = data.attribution;

const byId = new Map(FOODS.map((food) => [food.id, food]));

export function foodById(id: string) {
  return byId.get(id);
}

export function emptyNutrition(): Nutrition {
  return {
    kcal: 0,
    protein: 0,
    carbs: 0,
    fat: 0,
    fiber: 0,
    sugar: 0,
    saturatedFat: 0,
    salt: 0,
  };
}

/** Accept current shape or legacy `{ foodId, grams }`. */
export function normalizeIngredient(raw: {
  foodId: string;
  mode?: IngredientMode;
  amount?: number;
  grams?: number;
}): MealIngredient | null {
  const foodId = raw.foodId;
  if (!foodId) return null;

  if (raw.mode === 'measure' || raw.mode === 'grams') {
    const amount = Number(raw.amount);
    if (!Number.isFinite(amount) || amount <= 0) return null;
    return { foodId, mode: raw.mode, amount };
  }

  const grams = Number(raw.grams);
  if (Number.isFinite(grams) && grams > 0) {
    return { foodId, mode: 'grams', amount: grams };
  }

  return { foodId, mode: 'measure', amount: 1 };
}

/** Scale food macros for one ingredient line. */
export function scaleIngredient(food: Food, ingredient: MealIngredient): Nutrition {
  const amount = Math.max(ingredient.amount, 0);
  const factor =
    ingredient.mode === 'measure'
      ? amount
      : amount / Math.max(food.measureGrams, 1);

  return {
    kcal: food.kcal * factor,
    protein: food.protein * factor,
    carbs: food.carbs * factor,
    fat: food.fat * factor,
    fiber: 0,
    sugar: 0,
    saturatedFat: 0,
    salt: 0,
  };
}

/** @deprecated use scaleIngredient — kept for FoodDetail helpers */
export function scaleFood(food: Food, grams: number): Nutrition {
  return scaleIngredient(food, { foodId: food.id, mode: 'grams', amount: grams });
}

export function addNutrition(a: Nutrition, b: Nutrition): Nutrition {
  return {
    kcal: a.kcal + b.kcal,
    protein: a.protein + b.protein,
    carbs: a.carbs + b.carbs,
    fat: a.fat + b.fat,
    fiber: a.fiber + b.fiber,
    sugar: a.sugar + b.sugar,
    saturatedFat: a.saturatedFat + b.saturatedFat,
    salt: a.salt + b.salt,
  };
}

export function macrosFromIngredients(ingredients: MealIngredient[]): Nutrition {
  return ingredients.reduce((totals, item) => {
    const normalized = normalizeIngredient(item);
    if (!normalized) return totals;
    const food = foodById(normalized.foodId);
    if (!food) return totals;
    return addNutrition(totals, scaleIngredient(food, normalized));
  }, emptyNutrition());
}

/** Prefer food math when ingredients exist; otherwise use stored macros. */
export function resolveMealMacros(meal: {
  ingredients: MealIngredient[];
  macros?: Nutrition | null;
}): Nutrition {
  if (meal.ingredients.length > 0) return macrosFromIngredients(meal.ingredients);
  return normalizeNutrition(meal.macros);
}

export function normalizeNutrition(raw?: Partial<Nutrition> | null): Nutrition {
  if (!raw) return emptyNutrition();
  return {
    kcal: Number(raw.kcal) || 0,
    protein: Number(raw.protein) || 0,
    carbs: Number(raw.carbs) || 0,
    fat: Number(raw.fat) || 0,
    fiber: Number(raw.fiber) || 0,
    sugar: Number(raw.sugar) || 0,
    saturatedFat: Number(raw.saturatedFat) || 0,
    salt: Number(raw.salt) || 0,
  };
}

export function formatMacros(macros: Nutrition) {
  return `${Math.round(macros.kcal)} kcal · P ${Math.round(macros.protein)} · C ${Math.round(macros.carbs)} · F ${Math.round(macros.fat)}`;
}

export function searchFoods(query: string, category = 'all', limit?: number) {
  const needle = query.trim().toLowerCase();
  const matches = FOODS.filter((food) => {
    const categoryOk = category === 'all' || food.category === category;
    if (!categoryOk) return false;
    if (!needle) return true;
    return (
      food.name.toLowerCase().includes(needle) ||
      food.category.toLowerCase().includes(needle) ||
      food.measure.toLowerCase().includes(needle) ||
      food.id.includes(needle)
    );
  });
  return limit == null ? matches : matches.slice(0, limit);
}
