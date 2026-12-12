import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';

import {
  normalizeIngredient,
  normalizeNutrition,
  resolveMealMacros,
} from './foodCatalog';
import { todayKey, type WeekStartsOn } from './format';
import { defaultMuscleTargets, type MuscleTargets } from './muscles';
import {
  loadPersistedData,
  normalizeMuscleTargets,
  normalizeRestDays,
  normalizeWeekStartsOn,
  savePersistedData,
  storagePathLabel,
  type PersistedData,
  type UserProfile,
} from './storage';
import { defaultBlocks } from './workout';
import type {
  Meal,
  MealIngredient,
  MealTemplate,
  Nutrition,
  NutritionGoals,
  Session,
  WorkoutBlock,
  WorkoutTemplate,
} from './types';

/** Old demo templates — stripped once from persisted data. */
const LEGACY_SEED_WORKOUT_IDS = new Set(['t-push', 't-pull']);
const LEGACY_SEED_MEAL_IDS = new Set(['mt-banana', 'mt-chicken-rice']);

type TemplateInput = {
  title: string;
  exerciseIds: string[];
};

type SessionInput = {
  title: string;
  date?: string;
  templateId?: string;
  blocks: WorkoutBlock[];
};

type MealTemplateInput = {
  name: string;
  ingredients: MealIngredient[];
  macros?: Nutrition;
};

type MealLogInput = {
  name: string;
  ingredients: MealIngredient[];
  macros?: Nutrition;
  date?: string;
  templateId?: string;
};

type GymStore = {
  ready: boolean;
  storageLabel: string;
  selectedDate: string;
  setSelectedDate: (date: string) => void;
  profile: UserProfile;
  setProfile: (profile: UserProfile) => void;
  goals: NutritionGoals;
  setGoals: (goals: NutritionGoals) => void;
  muscleTargets: MuscleTargets;
  setMuscleTargets: (targets: MuscleTargets) => void;
  weekStartsOn: WeekStartsOn;
  setWeekStartsOn: (day: WeekStartsOn) => void;
  restDays: string[];
  isRestDay: (date: string) => boolean;
  toggleRestDay: (date: string) => void;
  templates: WorkoutTemplate[];
  mealTemplates: MealTemplate[];
  sessions: Session[];
  meals: Meal[];
  addTemplate: (input: TemplateInput) => WorkoutTemplate;
  updateTemplate: (id: string, patch: Partial<Pick<WorkoutTemplate, 'title' | 'exerciseIds'>>) => void;
  deleteTemplate: (id: string) => void;
  addSession: (input: SessionInput) => Session;
  updateSession: (id: string, patch: Partial<Pick<Session, 'title' | 'blocks'>>) => void;
  deleteSession: (id: string) => void;
  addMealTemplate: (input: MealTemplateInput) => MealTemplate;
  updateMealTemplate: (
    id: string,
    patch: Partial<Pick<MealTemplate, 'name' | 'ingredients' | 'macros'>>,
  ) => void;
  deleteMealTemplate: (id: string) => void;
  addMeal: (input: MealLogInput) => Meal;
  updateMeal: (id: string, patch: Partial<Pick<Meal, 'name' | 'ingredients' | 'macros'>>) => void;
  deleteMeal: (id: string) => void;
};

function syncSessionBlocks(session: Session, exerciseIds: string[]): Session {
  const kept = new Map(
    session.blocks
      .filter((block) => exerciseIds.includes(block.exerciseId))
      .map((block) => [block.exerciseId, block]),
  );
  return {
    ...session,
    blocks: exerciseIds.map(
      (exerciseId) =>
        kept.get(exerciseId) ?? {
          exerciseId,
          sets: 3,
          reps: 8,
          load: 0,
        },
    ),
  };
}

const defaultGoals: NutritionGoals = {
  kcal: 2500,
  protein: 160,
  carbs: 280,
  fat: 70,
};

const defaultProfile: UserProfile = {
  startDate: todayKey(),
  heightCm: 175,
  weightKg: 75,
};

const GymContext = createContext<GymStore | null>(null);

export function GymProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [selectedDate, setSelectedDate] = useState(todayKey());
  const [profile, setProfile] = useState<UserProfile>(defaultProfile);
  const [goals, setGoals] = useState(defaultGoals);
  const [muscleTargets, setMuscleTargets] = useState<MuscleTargets>(() => defaultMuscleTargets(2));
  const [weekStartsOn, setWeekStartsOn] = useState<WeekStartsOn>(1);
  const [restDays, setRestDays] = useState<string[]>([]);
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [mealTemplates, setMealTemplates] = useState<MealTemplate[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const saved = await loadPersistedData();
      if (!alive) return;
      if (saved) {
        setProfile(saved.profile);
        setGoals(saved.goals);
        setMuscleTargets(normalizeMuscleTargets(saved.muscleTargets));
        setWeekStartsOn(normalizeWeekStartsOn(saved.weekStartsOn));
        setRestDays(normalizeRestDays(saved.restDays));
        setSelectedDate(saved.selectedDate || todayKey());
        setTemplates(
          (saved.templates ?? []).filter((item) => !LEGACY_SEED_WORKOUT_IDS.has(item.id)),
        );
        setSessions(saved.sessions ?? []);
        setMealTemplates(
          (saved.mealTemplates ?? [])
            .filter((item) => !LEGACY_SEED_MEAL_IDS.has(item.id))
            .map((template) => {
              const ingredients = (template.ingredients ?? [])
                .map((item) => normalizeIngredient(item))
                .filter((item): item is NonNullable<typeof item> => item != null);
              const macros = resolveMealMacros({
                ingredients,
                macros: template.macros,
              });
              return {
                ...template,
                ingredients,
                macros: ingredients.length === 0 ? macros : undefined,
              };
            }),
        );
        setMeals(
          (saved.meals ?? []).map((meal) => {
            const ingredients = (meal.ingredients ?? [])
              .map((item) => normalizeIngredient(item))
              .filter((item): item is NonNullable<typeof item> => item != null);
            return {
              ...meal,
              ingredients,
              macros: resolveMealMacros({ ingredients, macros: meal.macros }),
            };
          }),
        );
      }
      setReady(true);
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      const payload: PersistedData = {
        version: 1,
        profile,
        goals,
        selectedDate,
        templates,
        mealTemplates,
        sessions,
        meals,
        muscleTargets,
        weekStartsOn,
        restDays,
      };
      void savePersistedData(payload);
    }, 350);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
  }, [
    ready,
    profile,
    goals,
    selectedDate,
    templates,
    mealTemplates,
    sessions,
    meals,
    muscleTargets,
    weekStartsOn,
    restDays,
  ]);

  const isRestDay = useCallback((date: string) => restDays.includes(date), [restDays]);

  const toggleRestDay = useCallback((date: string) => {
    setRestDays((current) =>
      current.includes(date) ? current.filter((key) => key !== date) : [...current, date],
    );
  }, []);

  const addTemplate = useCallback((input: TemplateInput) => {
    const template: WorkoutTemplate = {
      id: `t-${Date.now()}`,
      title: input.title.trim() || 'Workout',
      exerciseIds: input.exerciseIds,
    };
    setTemplates((current) => [template, ...current]);
    return template;
  }, []);

  const updateTemplate = useCallback(
    (id: string, patch: Partial<Pick<WorkoutTemplate, 'title' | 'exerciseIds'>>) => {
      setTemplates((current) =>
        current.map((template) => (template.id === id ? { ...template, ...patch } : template)),
      );
      if (patch.exerciseIds) {
        const nextIds = patch.exerciseIds;
        setSessions((current) =>
          current.map((session) =>
            session.templateId === id ? syncSessionBlocks(session, nextIds) : session,
          ),
        );
      }
    },
    [],
  );

  const deleteTemplate = useCallback((id: string) => {
    setTemplates((current) => current.filter((template) => template.id !== id));
  }, []);

  const addSession = useCallback((input: SessionInput) => {
    const session: Session = {
      id: `s-${Date.now()}`,
      title: input.title.trim() || 'Session',
      date: input.date ?? todayKey(),
      templateId: input.templateId,
      blocks: input.blocks.length > 0 ? input.blocks : defaultBlocks([]),
    };
    setSessions((current) => [session, ...current]);
    return session;
  }, []);

  const updateSession = useCallback((id: string, patch: Partial<Pick<Session, 'title' | 'blocks'>>) => {
    setSessions((current) =>
      current.map((session) => (session.id === id ? { ...session, ...patch } : session)),
    );
  }, []);

  const deleteSession = useCallback((id: string) => {
    setSessions((current) => current.filter((session) => session.id !== id));
  }, []);

  const addMealTemplate = useCallback((input: MealTemplateInput) => {
    const ingredients = input.ingredients;
    const template: MealTemplate = {
      id: `mt-${Date.now()}`,
      name: input.name.trim() || 'Meal',
      ingredients,
      macros: ingredients.length > 0 ? undefined : normalizeNutrition(input.macros),
    };
    setMealTemplates((current) => [template, ...current]);
    return template;
  }, []);

  const updateMealTemplate = useCallback(
    (id: string, patch: Partial<Pick<MealTemplate, 'name' | 'ingredients' | 'macros'>>) => {
      setMealTemplates((current) =>
        current.map((template) => {
          if (template.id !== id) return template;
          const ingredients = patch.ingredients ?? template.ingredients;
          const next: MealTemplate = {
            ...template,
            ...patch,
            ingredients,
          };
          if (ingredients.length > 0) {
            next.macros = undefined;
          } else if (patch.macros) {
            next.macros = normalizeNutrition(patch.macros);
          } else {
            next.macros = normalizeNutrition(template.macros);
          }
          return next;
        }),
      );
    },
    [],
  );

  const deleteMealTemplate = useCallback((id: string) => {
    setMealTemplates((current) => current.filter((template) => template.id !== id));
  }, []);

  const addMeal = useCallback((input: MealLogInput) => {
    const ingredients = input.ingredients;
    const meal: Meal = {
      id: `m-${Date.now()}`,
      name: input.name.trim() || 'Meal',
      date: input.date ?? todayKey(),
      templateId: input.templateId,
      ingredients,
      macros: resolveMealMacros({ ingredients, macros: input.macros }),
    };
    setMeals((current) => [meal, ...current]);
    return meal;
  }, []);

  const updateMeal = useCallback(
    (id: string, patch: Partial<Pick<Meal, 'name' | 'ingredients' | 'macros'>>) => {
      setMeals((current) =>
        current.map((meal) => {
          if (meal.id !== id) return meal;
          const ingredients = patch.ingredients ?? meal.ingredients;
          return {
            ...meal,
            ...patch,
            ingredients,
            macros: resolveMealMacros({
              ingredients,
              macros: patch.macros ?? meal.macros,
            }),
          };
        }),
      );
    },
    [],
  );

  const deleteMeal = useCallback((id: string) => {
    setMeals((current) => current.filter((meal) => meal.id !== id));
  }, []);

  const value = useMemo(
    () => ({
      ready,
      storageLabel: storagePathLabel(),
      selectedDate,
      setSelectedDate,
      profile,
      setProfile,
      goals,
      setGoals,
      muscleTargets,
      setMuscleTargets,
      weekStartsOn,
      setWeekStartsOn,
      restDays,
      isRestDay,
      toggleRestDay,
      templates,
      mealTemplates,
      sessions,
      meals,
      addTemplate,
      updateTemplate,
      deleteTemplate,
      addSession,
      updateSession,
      deleteSession,
      addMealTemplate,
      updateMealTemplate,
      deleteMealTemplate,
      addMeal,
      updateMeal,
      deleteMeal,
    }),
    [
      ready,
      selectedDate,
      profile,
      goals,
      muscleTargets,
      weekStartsOn,
      restDays,
      isRestDay,
      toggleRestDay,
      templates,
      mealTemplates,
      sessions,
      meals,
      addTemplate,
      updateTemplate,
      deleteTemplate,
      addSession,
      updateSession,
      deleteSession,
      addMealTemplate,
      updateMealTemplate,
      deleteMealTemplate,
      addMeal,
      updateMeal,
      deleteMeal,
    ],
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
