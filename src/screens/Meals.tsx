import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { prettyLabel } from '../catalog';
import { CollapseSection } from '../components/CollapseSection';
import { FilterDropdown } from '../components/FilterDropdown';
import { FoodMedia } from '../components/FoodMedia';
import { FoodPickList } from '../components/FoodPickList';
import { Button, Card, Field, Header, Screen } from '../components/ui';
import {
  FOOD_ATTRIBUTION,
  FOOD_CATEGORIES,
  foodById,
  formatMacros,
  macrosFromIngredients,
  searchFoods,
} from '../foodCatalog';
import { formatDay } from '../format';
import { useGym } from '../store';
import { colors, text } from '../theme';
import type { MealIngredient } from '../types';

type Draft = {
  foodId: string;
  grams: string;
};

const PICK_LIMIT = 12;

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
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: 'All categories' },
      ...FOOD_CATEGORIES.map((item) => ({ value: item, label: prettyLabel(item) })),
    ],
    [],
  );

  const matches = useMemo(
    () => searchFoods(query, category, PICK_LIMIT),
    [query, category],
  );
  const ingredients: MealIngredient[] = drafts
    .map((draft) => ({ foodId: draft.foodId, grams: Number(draft.grams) }))
    .filter((item) => Number.isFinite(item.grams) && item.grams > 0);
  const totals = macrosFromIngredients(ingredients);

  function toggleFood(foodId: string) {
    const food = foodById(foodId);
    setError('');
    setNotice('');
    setDrafts((current) => {
      if (current.some((draft) => draft.foodId === foodId)) {
        return current.filter((draft) => draft.foodId !== foodId);
      }
      return [
        ...current,
        {
          foodId,
          grams: String(Math.round(food?.servingGrams || food?.portionGrams || 100)),
        },
      ];
    });
  }

  function updateGrams(foodId: string, grams: string) {
    setDrafts((current) =>
      current.map((draft) => (draft.foodId === foodId ? { ...draft, grams } : draft)),
    );
  }

  function removeFood(foodId: string) {
    setDrafts((current) => current.filter((draft) => draft.foodId !== foodId));
  }

  function parsedIngredients() {
    if (drafts.length === 0) {
      setError('Add at least one dish.');
      return null;
    }
    const parsed = drafts.map((draft) => ({
      foodId: draft.foodId,
      grams: Number(draft.grams),
    }));
    const invalid = drafts.some((draft, index) => {
      const grams = parsed[index].grams;
      return draft.grams.trim() === '' || !Number.isFinite(grams) || grams <= 0;
    });
    if (invalid) {
      setError('Each dish needs grams greater than 0.');
      return null;
    }
    if (!name.trim()) {
      setError('Name the meal.');
      return null;
    }
    return parsed;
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

  return (
    <Screen tabBar>
      <Header
        title="Meals"
        detail="Saved meals first. Build a new one when you need it."
      />

      <CollapseSection title="Saved meals" count={mealTemplates.length} defaultOpen>
        {mealTemplates.length === 0 ? (
          <Text style={text.mute}>No meals yet — create one below.</Text>
        ) : null}
        {mealTemplates.map((template) => {
          const first = foodById(template.ingredients[0]?.foodId);
          return (
            <Card key={template.id}>
              <Pressable style={styles.cardRow} onPress={() => onOpenTemplate(template.id)}>
                <FoodMedia food={first} size="sm" style={styles.thumb} />
                <View style={styles.flex}>
                  <Text style={text.body}>{template.name}</Text>
                  <Text style={text.mute}>
                    {formatMacros(macrosFromIngredients(template.ingredients))}
                  </Text>
                  <Text style={text.mute}>Tap to edit</Text>
                </View>
              </Pressable>
              <Pressable
                onPress={() => {
                  const meal = addMeal({
                    name: template.name,
                    ingredients: template.ingredients,
                    date: selectedDate,
                    templateId: template.id,
                  });
                  setNotice(`Logged “${template.name}” on ${formatDay(selectedDate)}.`);
                  onOpenMeal(meal.id);
                }}
              >
                <Text style={styles.link}>Log on {formatDay(selectedDate)}</Text>
              </Pressable>
            </Card>
          );
        })}
      </CollapseSection>

      <CollapseSection
        title="Create meal"
        count={drafts.length || undefined}
        defaultOpen
      >
        <Field value={name} onChangeText={setName} placeholder="Meal name" />
        <Field
          value={query}
          onChangeText={setQuery}
          placeholder="Search dishes to add"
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
        <Text style={text.mute}>
          {matches.length} shown · up to {PICK_LIMIT} — search or change category for more.
        </Text>

        {drafts.length > 0 ? (
          <Card>
            <Text style={text.section}>In this meal</Text>
            {drafts.map((draft) => {
              const food = foodById(draft.foodId);
              return (
                <View key={draft.foodId} style={styles.draftRow}>
                  <FoodMedia food={food} size="sm" style={styles.draftImage} />
                  <View style={styles.flex}>
                    <View style={styles.line}>
                      <Text style={[text.body, styles.flex]} numberOfLines={2}>
                        {food?.name ?? draft.foodId}
                      </Text>
                      <Pressable onPress={() => removeFood(draft.foodId)} hitSlop={8}>
                        <Text style={text.mute}>Remove</Text>
                      </Pressable>
                    </View>
                    <View style={styles.gramsRow}>
                      <Text style={text.mute}>Grams</Text>
                      <Field
                        value={draft.grams}
                        onChangeText={(grams) => updateGrams(draft.foodId, grams)}
                        keyboardType="decimal-pad"
                        style={styles.gramsField}
                      />
                    </View>
                  </View>
                </View>
              );
            })}
            <Text style={text.body}>{formatMacros(totals)}</Text>
          </Card>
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

      <CollapseSection title="Logged" count={meals.length} defaultOpen={false}>
        {meals.length === 0 ? <Text style={text.mute}>No meals logged yet.</Text> : null}
        {meals.map((meal) => {
          const first = foodById(meal.ingredients[0]?.foodId);
          return (
            <Card key={meal.id} onPress={() => onOpenMeal(meal.id)}>
              <View style={styles.cardRow}>
                <FoodMedia food={first} size="sm" style={styles.thumb} />
                <View style={styles.flex}>
                  <View style={styles.line}>
                    <Text style={[text.body, styles.flex]}>{meal.name}</Text>
                    <Text style={text.mute}>{formatDay(meal.date)}</Text>
                  </View>
                  <Text style={text.mute}>{formatMacros(meal.macros)}</Text>
                  <Text style={text.mute}>Tap to edit</Text>
                </View>
              </View>
            </Card>
          );
        })}
      </CollapseSection>

      <Card style={styles.catalogCard}>
        <Text style={text.section}>Dish catalog</Text>
        <Text style={text.mute}>Browse every dish, macros, and serving sizes.</Text>
        <Button label="Meals set" onPress={onOpenFoods} />
      </Card>

      <Text style={[text.mute, styles.credit]}>{FOOD_ATTRIBUTION}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  draftRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  draftImage: {
    width: 56,
    height: 56,
    aspectRatio: undefined,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  thumb: {
    width: 56,
    height: 56,
    aspectRatio: undefined,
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
    marginTop: 4,
  },
  gramsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  gramsField: {
    flex: 1,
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
  catalogCard: {
    marginTop: 4,
    gap: 10,
  },
  credit: {
    marginTop: 8,
  },
});
