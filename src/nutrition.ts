import { addNutrition, emptyNutrition, macrosFromIngredients } from './foodCatalog';
import type { Meal, Nutrition, NutritionGoals } from './types';

export function mealsOnDate(meals: Meal[], date: string) {
  return meals.filter((meal) => meal.date === date);
}

export function dayMacros(meals: Meal[], date: string): Nutrition {
  return mealsOnDate(meals, date).reduce(
    (total, meal) => addNutrition(total, meal.macros),
    emptyNutrition(),
  );
}

export function rangeMacros(meals: Meal[], start: string, end: string): Nutrition {
  return meals
    .filter((meal) => meal.date >= start && meal.date <= end)
    .reduce((total, meal) => addNutrition(total, meal.macros), emptyNutrition());
}

export function uniqueDates(meals: Meal[], start: string, end: string) {
  return [...new Set(meals.filter((meal) => meal.date >= start && meal.date <= end).map((m) => m.date))];
}

export function goalRatio(value: number, goal: number) {
  if (goal <= 0) return 0;
  return Math.min(value / goal, 1.5);
}

export function goalStatus(value: number, goal: number): 'hit' | 'close' | 'miss' {
  if (goal <= 0) return 'miss';
  const ratio = value / goal;
  if (ratio >= 0.95 && ratio <= 1.15) return 'hit';
  if (ratio >= 0.75) return 'close';
  return 'miss';
}

export function averageDaily(macros: Nutrition, days: number): Nutrition {
  const divisor = Math.max(days, 1);
  return {
    kcal: Math.round(macros.kcal / divisor),
    protein: Math.round((macros.protein / divisor) * 10) / 10,
    carbs: Math.round((macros.carbs / divisor) * 10) / 10,
    fat: Math.round((macros.fat / divisor) * 10) / 10,
    fiber: Math.round((macros.fiber / divisor) * 10) / 10,
    sugar: Math.round((macros.sugar / divisor) * 10) / 10,
    saturatedFat: Math.round((macros.saturatedFat / divisor) * 10) / 10,
    salt: Math.round((macros.salt / divisor) * 10) / 10,
  };
}

export function proteinHitDays(meals: Meal[], dates: string[], goal: number) {
  return dates.filter((date) => dayMacros(meals, date).protein >= goal * 0.95).length;
}

export { macrosFromIngredients };
