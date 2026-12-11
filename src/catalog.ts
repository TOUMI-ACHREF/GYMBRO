import catalog from '../assets/exercises.json';

import type { Exercise } from './types';

type CatalogFile = {
  source: string;
  attribution: string;
  count: number;
  categories: string[];
  bodyParts: string[];
  difficulties: string[];
  exercises: Exercise[];
};

const data = catalog as CatalogFile;

export const EXERCISES: Exercise[] = data.exercises;
export const CATEGORIES = data.categories;
export const BODY_PARTS = data.bodyParts;
export const DIFFICULTIES = data.difficulties;
export const ATTRIBUTION = data.attribution;

const byId = new Map(EXERCISES.map((exercise) => [exercise.id, exercise]));

export function exerciseById(id: string) {
  return byId.get(id);
}

export function prettyLabel(value: string) {
  return value
    .split('_')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
