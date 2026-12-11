import catalog from '../assets/foods/foods.json';

import type { Food, MealIngredient, Nutrition } from './types';

type FoodFile = {
  source: string;
  attribution: string;
  count: number;
  categories: string[];
  foods: Array<{
    id: string;
    name: string;
    category: string;
    ingredients: string;
    cooking_method: string;
    portion_grams: number;
    serving_grams?: number;
    kcal: number;
    protein: number;
    carbs: number;
    fat: number;
    emoji: string;
  }>;
};

const data = catalog as FoodFile;

export const FOODS: Food[] = data.foods.map((food) => {
  const portionGrams = food.portion_grams > 0 ? food.portion_grams : 100;
  const servingGrams =
    food.serving_grams && food.serving_grams > 0 ? food.serving_grams : portionGrams;
  return {
    id: food.id,
    name: food.name,
    category: food.category,
    ingredients: food.ingredients || '',
    cookingMethod: food.cooking_method || '',
    portionGrams,
    servingGrams,
    kcal: food.kcal,
    protein: food.protein,
    carbs: food.carbs,
    fat: food.fat,
    emoji: food.emoji || '🍽️',
  };
});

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

/** Scale labeled nutrition (per portionGrams, usually 100g) to the chosen grams. */
export function scaleFood(food: Food, grams: number): Nutrition {
  const basis = Math.max(food.portionGrams, 1);
  const factor = grams / basis;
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
    const food = foodById(item.foodId);
    if (!food) return totals;
    return addNutrition(totals, scaleFood(food, item.grams));
  }, emptyNutrition());
}

export function formatMacros(macros: Nutrition) {
  return `${Math.round(macros.kcal)} kcal · P ${Math.round(macros.protein)} · C ${Math.round(macros.carbs)} · F ${Math.round(macros.fat)}`;
}

export function searchFoods(query: string, category = 'all', limit = 40) {
  const needle = query.trim().toLowerCase();
  return FOODS.filter((food) => {
    const categoryOk = category === 'all' || food.category === category;
    if (!categoryOk) return false;
    if (!needle) return true;
    return (
      food.name.toLowerCase().includes(needle) ||
      food.category.toLowerCase().includes(needle) ||
      food.ingredients.toLowerCase().includes(needle) ||
      food.id.includes(needle)
    );
  }).slice(0, limit);
}

export function pickFoodByName(...needles: string[]) {
  for (const needle of needles) {
    const lower = needle.toLowerCase();
    const exact = FOODS.find((food) => food.name.toLowerCase() === lower);
    if (exact) return exact;
  }
  for (const needle of needles) {
    const lower = needle.toLowerCase();
    const partial = FOODS.find((food) => food.name.toLowerCase().includes(lower));
    if (partial) return partial;
  }
  return undefined;
}
