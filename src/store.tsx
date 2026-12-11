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

import { macrosFromIngredients, pickFoodByName } from './foodCatalog';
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
  NutritionGoals,
  Session,
  WorkoutBlock,
  WorkoutTemplate,
} from './types';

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
};

type MealLogInput = {
  name: string;
  ingredients: MealIngredient[];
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
  updateMealTemplate: (id: string, patch: Partial<Pick<MealTemplate, 'name' | 'ingredients'>>) => void;
  deleteMealTemplate: (id: string) => void;
  addMeal: (input: MealLogInput) => Meal;
  updateMeal: (id: string, patch: Partial<Pick<Meal, 'name' | 'ingredients'>>) => void;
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

const seedTemplates: WorkoutTemplate[] = [
  {
    id: 't-push',
    title: 'Push',
    exerciseIds: ['bench-press', 'ohp', 'incline-db-press'],
  },
  {
    id: 't-pull',
    title: 'Pull',
    exerciseIds: ['pull-up', 'barbell-row', 'face-pull'],
  },
];

function buildSeedMealTemplates(): MealTemplate[] {
  const banana = pickFoodByName('Banana');
  const chicken = pickFoodByName('Roasted chicken breast', 'Roast chicken (whole)');
  const rice = pickFoodByName('White rice (cooked)', 'Basmati rice (cooked)');
  const templates: MealTemplate[] = [];

  if (banana) {
    templates.push({
      id: 'mt-banana',
      name: banana.name,
      ingredients: [{ foodId: banana.id, grams: banana.servingGrams || banana.portionGrams }],
    });
  }
  if (chicken && rice) {
    templates.push({
      id: 'mt-chicken-rice',
      name: 'Chicken and rice',
      ingredients: [
        { foodId: chicken.id, grams: Math.round(chicken.servingGrams || 150) },
        { foodId: rice.id, grams: Math.round(rice.servingGrams || 200) },
      ],
    });
  }
  return templates;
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
  const [templates, setTemplates] = useState(seedTemplates);
  const [mealTemplates, setMealTemplates] = useState(buildSeedMealTemplates);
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
        setTemplates(saved.templates?.length ? saved.templates : seedTemplates);
        setMealTemplates(saved.mealTemplates?.length ? saved.mealTemplates : buildSeedMealTemplates());
        setSessions(saved.sessions ?? []);
        setMeals(saved.meals ?? []);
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
    const template: MealTemplate = {
      id: `mt-${Date.now()}`,
      name: input.name.trim() || 'Meal',
      ingredients: input.ingredients,
    };
    setMealTemplates((current) => [template, ...current]);
    return template;
  }, []);

  const updateMealTemplate = useCallback(
    (id: string, patch: Partial<Pick<MealTemplate, 'name' | 'ingredients'>>) => {
      setMealTemplates((current) =>
        current.map((template) => (template.id === id ? { ...template, ...patch } : template)),
      );
    },
    [],
  );

  const deleteMealTemplate = useCallback((id: string) => {
    setMealTemplates((current) => current.filter((template) => template.id !== id));
  }, []);

  const addMeal = useCallback((input: MealLogInput) => {
    const meal: Meal = {
      id: `m-${Date.now()}`,
      name: input.name.trim() || 'Meal',
      date: input.date ?? todayKey(),
      templateId: input.templateId,
      ingredients: input.ingredients,
      macros: macrosFromIngredients(input.ingredients),
    };
    setMeals((current) => [meal, ...current]);
    return meal;
  }, []);

  const updateMeal = useCallback((id: string, patch: Partial<Pick<Meal, 'name' | 'ingredients'>>) => {
    setMeals((current) =>
      current.map((meal) => {
        if (meal.id !== id) return meal;
        const ingredients = patch.ingredients ?? meal.ingredients;
        return {
          ...meal,
          ...patch,
          ingredients,
          macros: macrosFromIngredients(ingredients),
        };
      }),
    );
  }, []);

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
