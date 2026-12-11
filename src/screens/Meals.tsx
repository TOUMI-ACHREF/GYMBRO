import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { CollapseSection } from '../components/CollapseSection';
import { FilterDropdown } from '../components/FilterDropdown';
import { FoodMedia } from '../components/FoodMedia';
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

export function Meals({
  onOpenMeal,
  onOpenTemplate,
}: {
  onOpenMeal: (id: string) => void;
  onOpenTemplate: (id: string) => void;
}) {
  const { meals, mealTemplates, selectedDate, addMeal, addMealTemplate } = useGym();
  const [name, setName] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const categoryOptions = useMemo(
    () => [{ value: 'all', label: 'All categories' }, ...FOOD_CATEGORIES.map((item) => ({ value: item, label: item }))],
    [],
  );

  const matches = useMemo(() => searchFoods(query, category, 24), [query, category]);
  const ingredients: MealIngredient[] = drafts
    .map((draft) => ({ foodId: draft.foodId, grams: Number(draft.grams) }))
    .filter((item) => Number.isFinite(item.grams) && item.grams > 0);
  const totals = macrosFromIngredients(ingredients);

  function addFood(foodId: string) {
    const food = foodById(foodId);
    setError('');
    setNotice('');
    setDrafts((current) => {
      if (current.some((draft) => draft.foodId === foodId)) return current;
      return [
        ...current,
        { foodId, grams: String(Math.round(food?.servingGrams || food?.portionGrams || 100)) },
      ];
    });
  }

  function updateGrams(foodId: string, grams: string) {
    setDrafts((current) => current.map((draft) => (draft.foodId === foodId ? { ...draft, grams } : draft)));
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
    <Screen>
      <Header
        title="Meals"
        detail="Build meals from dishes, then open a card anytime to edit grams."
      />

      <CollapseSection title="Saved meals" count={mealTemplates.length}>
        {mealTemplates.length === 0 ? <Text style={text.mute}>No saved meals yet.</Text> : null}
        {mealTemplates.map((template) => {
          const first = foodById(template.ingredients[0]?.foodId);
          return (
            <Card key={template.id}>
              <Pressable style={styles.cardRow} onPress={() => onOpenTemplate(template.id)}>
                <FoodMedia food={first} style={styles.thumb} />
                <View style={styles.flex}>
                  <Text style={text.body}>{template.name}</Text>
                  <Text style={text.mute}>{formatMacros(macrosFromIngredients(template.ingredients))}</Text>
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

      <Text style={[text.section, styles.gap]}>Create meal</Text>
      <Field value={name} onChangeText={setName} placeholder="Meal name" />
      <Field
        value={query}
        onChangeText={setQuery}
        placeholder="Search dishes or ingredients"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <FilterDropdown
        label="Category"
        value={category}
        options={categoryOptions}
        onChange={setCategory}
      />

      <FlatList
        data={matches}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.foodRail}
        ListEmptyComponent={
          query.trim().length > 0 ? <Text style={text.mute}>No dishes match.</Text> : undefined
        }
        renderItem={({ item }) => {
          const selected = drafts.some((draft) => draft.foodId === item.id);
          return (
            <Pressable style={[styles.foodCard, selected && styles.foodCardOn]} onPress={() => addFood(item.id)}>
              <FoodMedia food={item} style={styles.foodImage} />
              <Text style={styles.foodName} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={text.mute} numberOfLines={1}>
                {Math.round(item.kcal)} kcal/100g · P{Math.round(item.protein)} C
                {Math.round(item.carbs)} F{Math.round(item.fat)}
              </Text>
            </Pressable>
          );
        }}
      />

      {drafts.map((draft) => {
        const food = foodById(draft.foodId);
        return (
          <Card key={draft.foodId}>
            <View style={styles.draftRow}>
              <FoodMedia food={food} style={styles.draftImage} />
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
          </Card>
        );
      })}

      {drafts.length > 0 ? (
        <Card>
          <Text style={text.section}>Totals</Text>
          <Text style={text.body}>{formatMacros(totals)}</Text>
        </Card>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {notice ? <Text style={styles.notice}>{notice}</Text> : null}

      <View style={styles.actions}>
        <View style={styles.action}>
          <Button label="Save meal" tone="ghost" onPress={saveTemplate} disabled={drafts.length === 0} />
        </View>
        <View style={styles.action}>
          <Button
            label={`Log on ${formatDay(selectedDate)}`}
            onPress={logMeal}
            disabled={drafts.length === 0}
          />
        </View>
      </View>

      <CollapseSection title="Logged" count={meals.length}>
        {meals.length === 0 ? <Text style={text.mute}>No meals logged yet.</Text> : null}
        {meals.map((meal) => {
          const first = foodById(meal.ingredients[0]?.foodId);
          return (
            <Card key={meal.id} onPress={() => onOpenMeal(meal.id)}>
              <View style={styles.cardRow}>
                <FoodMedia food={first} style={styles.thumb} />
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

      <Text style={[text.mute, styles.credit]}>{FOOD_ATTRIBUTION}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  foodRail: {
    gap: 10,
    paddingVertical: 4,
  },
  foodCard: {
    width: 140,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 8,
    gap: 6,
  },
  foodCardOn: {
    borderColor: colors.accent,
  },
  foodImage: {
    width: '100%',
  },
  foodName: {
    ...text.body,
    fontSize: 13,
    minHeight: 36,
  },
  draftRow: {
    flexDirection: 'row',
    gap: 12,
  },
  draftImage: {
    width: 84,
    height: 84,
    aspectRatio: undefined,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  thumb: {
    width: 72,
    height: 72,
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
  gap: {
    marginTop: 8,
  },
  credit: {
    marginTop: 16,
  },
});
