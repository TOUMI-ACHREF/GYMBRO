import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CollapseSection } from '../components/CollapseSection';
import { FilterDropdown } from '../components/FilterDropdown';
import { FoodPickList } from '../components/FoodPickList';
import { Button, Card, Chip, Field, Header, Screen } from '../components/ui';
import {
  FOOD_ATTRIBUTION,
  FOOD_CATEGORIES,
  foodById,
  formatMacros,
  macrosFromIngredients,
  normalizeNutrition,
  resolveMealMacros,
  scaleIngredient,
  searchFoods,
} from '../foodCatalog';
import { formatDay } from '../format';
import { useGym } from '../store';
import { colors, text } from '../theme';
import type { IngredientMode, MealIngredient, Nutrition } from '../types';

type Draft = {
  foodId: string;
  mode: IngredientMode;
  amount: string;
};

const PAGE_SIZE = 12;

function draftToIngredient(draft: Draft): MealIngredient | null {
  const amount = Number(draft.amount);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return { foodId: draft.foodId, mode: draft.mode, amount };
}

function parseMacroField(value: string): number | null {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return null;
  return n;
}

function buildManualMacros(
  kcal: string,
  protein: string,
  carbs: string,
  fat: string,
): Nutrition | null {
  const k = parseMacroField(kcal);
  const p = parseMacroField(protein);
  const c = parseMacroField(carbs);
  const f = parseMacroField(fat);
  if (k == null || p == null || c == null || f == null) return null;
  return normalizeNutrition({ kcal: k, protein: p, carbs: c, fat: f });
}

export function Meals({
  onOpenMeal,
  onOpenTemplate,
  onOpenFoods,
}: {
  onOpenMeal: (id: string) => void;
  onOpenTemplate: (id: string) => void;
  onOpenFoods: () => void;
}) {
  const { meals, mealTemplates, selectedDate, addMeal, addMealTemplate } = useGym();
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const [customName, setCustomName] = useState('');
  const [customKcal, setCustomKcal] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [customError, setCustomError] = useState('');
  const [customNotice, setCustomNotice] = useState('');

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: 'All categories' },
      ...FOOD_CATEGORIES.map((item) => ({ value: item, label: item })),
    ],
    [],
  );

  const filtered = useMemo(() => searchFoods(query, category), [query, category]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, category]);

  const matches = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const ingredients = drafts
    .map(draftToIngredient)
    .filter((item): item is MealIngredient => item != null);
  const totals = macrosFromIngredients(ingredients);

  function toggleFood(foodId: string) {
    setError('');
    setNotice('');
    setDrafts((current) => {
      if (current.some((draft) => draft.foodId === foodId)) {
        return current.filter((draft) => draft.foodId !== foodId);
      }
      return [...current, { foodId, mode: 'measure', amount: '1' }];
    });
  }

  function updateDraft(foodId: string, patch: Partial<Draft>) {
    setDrafts((current) =>
      current.map((draft) => (draft.foodId === foodId ? { ...draft, ...patch } : draft)),
    );
  }

  function removeFood(foodId: string) {
    setDrafts((current) => current.filter((draft) => draft.foodId !== foodId));
  }

  function parsedIngredients() {
    if (drafts.length === 0) {
      setError('Add at least one food.');
      return null;
    }
    const parsed = drafts.map(draftToIngredient);
    if (parsed.some((item) => item == null)) {
      setError('Each food needs an amount greater than 0.');
      return null;
    }
    if (!name.trim()) {
      setError('Name the meal.');
      return null;
    }
    return parsed as MealIngredient[];
  }

  function saveTemplate() {
    const parsed = parsedIngredients();
    if (!parsed) return;
    const created = addMealTemplate({ name: name.trim(), ingredients: parsed });
    setNotice('Meal saved.');
    setError('');
    onOpenTemplate(created.id);
  }

  function logMeal() {
    const parsed = parsedIngredients();
    if (!parsed) return;
    const templateSaved = addMealTemplate({ name: name.trim(), ingredients: parsed });
    const meal = addMeal({
      name: name.trim(),
      ingredients: parsed,
      date: selectedDate,
      templateId: templateSaved.id,
    });
    setNotice(`Logged on ${formatDay(selectedDate)}.`);
    setError('');
    setName('');
    setDrafts([]);
    setQuery('');
    onOpenMeal(meal.id);
  }

  function parsedCustom() {
    if (!customName.trim()) {
      setCustomError('Name the meal.');
      return null;
    }
    const macros = buildManualMacros(customKcal, customProtein, customCarbs, customFat);
    if (!macros) {
      setCustomError('Enter valid calories, protein, carbs, and fat (0 or more).');
      return null;
    }
    return macros;
  }

  function clearCustomForm() {
    setCustomName('');
    setCustomKcal('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
  }

  function saveCustomTemplate() {
    const macros = parsedCustom();
    if (!macros) return;
    const created = addMealTemplate({
      name: customName.trim(),
      ingredients: [],
      macros,
    });
    setCustomNotice('Custom meal saved.');
    setCustomError('');
    onOpenTemplate(created.id);
  }

  function logCustomMeal() {
    const macros = parsedCustom();
    if (!macros) return;
    const templateSaved = addMealTemplate({
      name: customName.trim(),
      ingredients: [],
      macros,
    });
    const meal = addMeal({
      name: customName.trim(),
      ingredients: [],
      macros,
      date: selectedDate,
      templateId: templateSaved.id,
    });
    setCustomNotice(`Logged on ${formatDay(selectedDate)}.`);
    setCustomError('');
    clearCustomForm();
    onOpenMeal(meal.id);
  }

  return (
    <Screen tabBar>
      <Header
        title="Meals"
        detail="Saved meals first. Build from foods or enter macros manually."
      />

      <CollapseSection title="Saved meals" count={mealTemplates.length} defaultOpen>
        {mealTemplates.length === 0 ? (
          <Text style={text.mute}>No meals yet — create one below.</Text>
        ) : null}
        {mealTemplates.map((template) => (
          <Pressable
            key={template.id}
            style={styles.plainRow}
            onPress={() => onOpenTemplate(template.id)}
          >
            <View style={styles.flex}>
              <Text style={text.body}>{template.name}</Text>
              <Text style={text.mute}>
                {template.ingredients.length === 0 ? 'Custom · ' : ''}
                {formatMacros(resolveMealMacros(template))}
              </Text>
            </View>
            <Pressable
              onPress={() => {
                const macros = resolveMealMacros(template);
                const meal = addMeal({
                  name: template.name,
                  ingredients: template.ingredients,
                  macros,
                  date: selectedDate,
                  templateId: template.id,
                });
                setNotice(`Logged “${template.name}” on ${formatDay(selectedDate)}.`);
                onOpenMeal(meal.id);
              }}
              hitSlop={8}
            >
              <Text style={styles.link}>Log</Text>
            </Pressable>
          </Pressable>
        ))}
      </CollapseSection>

      <CollapseSection title="Create meal" count={drafts.length || undefined} defaultOpen>
        <Field value={name} onChangeText={setName} placeholder="Meal name" />
        <Field
          value={query}
          onChangeText={setQuery}
          placeholder="Search foods"
          autoCapitalize="none"
          autoCorrect={false}
        />

        <FilterDropdown
          label="Category"
          value={category}
          options={categoryOptions}
          onChange={setCategory}
        />

        <FoodPickList
          foods={matches}
          selectedIds={drafts.map((draft) => draft.foodId)}
          onToggle={toggleFood}
        />
        {hasMore ? (
          <Pressable onPress={() => setVisibleCount((count) => count + PAGE_SIZE)} hitSlop={8}>
            <Text style={styles.loadMore}>Load more</Text>
          </Pressable>
        ) : null}

        {drafts.length > 0 ? (
          <View style={styles.draftList}>
            <Text style={text.section}>In this meal</Text>
            {drafts.map((draft) => {
              const food = foodById(draft.foodId);
              const preview = draftToIngredient(draft);
              const line = food && preview ? scaleIngredient(food, preview) : null;
              return (
                <View key={draft.foodId} style={styles.draftBlock}>
                  <View style={styles.line}>
                    <Text style={[text.body, styles.flex]} numberOfLines={2}>
                      {food?.name ?? draft.foodId}
                    </Text>
                    <Pressable onPress={() => removeFood(draft.foodId)} hitSlop={8}>
                      <Text style={styles.remove}>Remove</Text>
                    </Pressable>
                  </View>
                  <Text style={text.mute}>
                    1 {food?.measure ?? 'measure'} = {Math.round(food?.measureGrams ?? 0)}g ·{' '}
                    {Math.round(food?.kcal ?? 0)} kcal
                  </Text>
                  <View style={styles.modeRow}>
                    <Chip
                      label="Measure"
                      selected={draft.mode === 'measure'}
                      onPress={() => updateDraft(draft.foodId, { mode: 'measure', amount: '1' })}
                    />
                    <Chip
                      label="Grams"
                      selected={draft.mode === 'grams'}
                      onPress={() =>
                        updateDraft(draft.foodId, {
                          mode: 'grams',
                          amount: String(Math.round(food?.measureGrams || 100)),
                        })
                      }
                    />
                  </View>
                  <View style={styles.amountRow}>
                    <Text style={text.mute}>
                      {draft.mode === 'measure' ? `× ${food?.measure ?? 'unit'}` : 'Grams'}
                    </Text>
                    <Field
                      value={draft.amount}
                      onChangeText={(amount) => updateDraft(draft.foodId, { amount })}
                      keyboardType="decimal-pad"
                      style={styles.amountField}
                    />
                  </View>
                  {line ? <Text style={text.mute}>{formatMacros(line)}</Text> : null}
                </View>
              );
            })}
            <Text style={text.body}>{formatMacros(totals)}</Text>
          </View>
        ) : null}

        {error ? <Text style={styles.error}>{error}</Text> : null}
        {notice ? <Text style={styles.notice}>{notice}</Text> : null}

        <View style={styles.actions}>
          <View style={styles.action}>
            <Button
              label="Save meal"
              tone="ghost"
              onPress={saveTemplate}
              disabled={drafts.length === 0}
            />
          </View>
          <View style={styles.action}>
            <Button
              label={`Log on ${formatDay(selectedDate)}`}
              onPress={logMeal}
              disabled={drafts.length === 0}
            />
          </View>
        </View>
      </CollapseSection>

      <CollapseSection title="Custom meal" defaultOpen={false}>
        <Text style={text.mute}>Name + totals only — no food items.</Text>
        <Field
          value={customName}
          onChangeText={setCustomName}
          placeholder="Meal name"
        />
        <View style={styles.macroGrid}>
          <Field
            value={customKcal}
            onChangeText={setCustomKcal}
            placeholder="Calories"
            keyboardType="decimal-pad"
            style={styles.macroField}
          />
          <Field
            value={customProtein}
            onChangeText={setCustomProtein}
            placeholder="Protein g"
            keyboardType="decimal-pad"
            style={styles.macroField}
          />
          <Field
            value={customCarbs}
            onChangeText={setCustomCarbs}
            placeholder="Carbs g"
            keyboardType="decimal-pad"
            style={styles.macroField}
          />
          <Field
            value={customFat}
            onChangeText={setCustomFat}
            placeholder="Fat g"
            keyboardType="decimal-pad"
            style={styles.macroField}
          />
        </View>
        {customError ? <Text style={styles.error}>{customError}</Text> : null}
        {customNotice ? <Text style={styles.notice}>{customNotice}</Text> : null}
        <View style={styles.actions}>
          <View style={styles.action}>
            <Button label="Save meal" tone="ghost" onPress={saveCustomTemplate} />
          </View>
          <View style={styles.action}>
            <Button label={`Log on ${formatDay(selectedDate)}`} onPress={logCustomMeal} />
          </View>
        </View>
      </CollapseSection>

      <CollapseSection title="Logged" count={meals.length} defaultOpen={false}>
        {meals.length === 0 ? <Text style={text.mute}>No meals logged yet.</Text> : null}
        {meals.map((meal) => (
          <Pressable key={meal.id} style={styles.plainRow} onPress={() => onOpenMeal(meal.id)}>
            <View style={styles.flex}>
              <Text style={text.body}>{meal.name}</Text>
              <Text style={text.mute}>
                {formatDay(meal.date)} · {formatMacros(meal.macros)}
                {meal.ingredients.length === 0 ? ' · Custom' : ''}
              </Text>
            </View>
          </Pressable>
        ))}
      </CollapseSection>

      <Card style={styles.catalogCard}>
        <Text style={text.section}>Food catalog</Text>
        <Text style={text.mute}>Browse all foods by name and category.</Text>
        <Button label="Meals set" onPress={onOpenFoods} />
      </Card>

      <Text style={[text.mute, styles.credit]}>{FOOD_ATTRIBUTION}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  plainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  draftList: {
    gap: 10,
  },
  draftBlock: {
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flex: {
    flex: 1,
  },
  link: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '600',
  },
  modeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  amountField: {
    flex: 1,
  },
  remove: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  action: {
    flex: 1,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
  },
  notice: {
    color: colors.success,
    fontSize: 13,
  },
  loadMore: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 6,
  },
  macroGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  macroField: {
    width: '48%',
    flexGrow: 1,
  },
  catalogCard: {
    marginTop: 4,
    gap: 10,
  },
  credit: {
    marginTop: 8,
  },
});
