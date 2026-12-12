import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { BackButton, Button, Chip, Field, Header, Screen } from '../components/ui';
import {
  foodById,
  formatMacros,
  macrosFromIngredients,
  normalizeIngredient,
  normalizeNutrition,
  resolveMealMacros,
  scaleIngredient,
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

function toDraft(item: MealIngredient): Draft {
  const normalized = normalizeIngredient(item) ?? {
    foodId: item.foodId,
    mode: 'measure' as const,
    amount: 1,
  };
  return {
    foodId: normalized.foodId,
    mode: normalized.mode,
    amount: String(normalized.amount),
  };
}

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

export function MealDetail({
  id,
  kind,
  onBack,
}: {
  id: string;
  kind: 'logged' | 'template';
  onBack: () => void;
}) {
  const { meals, mealTemplates, updateMeal, updateMealTemplate, deleteMeal, deleteMealTemplate } =
    useGym();
  const logged = kind === 'logged' ? meals.find((meal) => meal.id === id) : null;
  const template = kind === 'template' ? mealTemplates.find((meal) => meal.id === id) : null;
  const source = logged ?? template;
  const isCustom = (source?.ingredients.length ?? 0) === 0;
  const initialMacros = source ? resolveMealMacros(source) : normalizeNutrition(null);

  const [name, setName] = useState(source?.name ?? '');
  const [drafts, setDrafts] = useState(() => source?.ingredients.map(toDraft) ?? []);
  const [kcal, setKcal] = useState(String(Math.round(initialMacros.kcal)));
  const [protein, setProtein] = useState(String(initialMacros.protein));
  const [carbs, setCarbs] = useState(String(initialMacros.carbs));
  const [fat, setFat] = useState(String(initialMacros.fat));
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  if (!source) {
    return (
      <Screen>
        <BackButton onPress={onBack} />
        <Text style={text.body}>Meal not found.</Text>
      </Screen>
    );
  }

  const preview = drafts
    .map(draftToIngredient)
    .filter((item): item is MealIngredient => item != null);

  function updateDraft(foodId: string, patch: Partial<Draft>) {
    setDrafts((current) =>
      current.map((draft) => (draft.foodId === foodId ? { ...draft, ...patch } : draft)),
    );
    setSaved(false);
  }

  function parseManual(): Nutrition | null {
    const k = parseMacroField(kcal);
    const p = parseMacroField(protein);
    const c = parseMacroField(carbs);
    const f = parseMacroField(fat);
    if (k == null || p == null || c == null || f == null) return null;
    return normalizeNutrition({ kcal: k, protein: p, carbs: c, fat: f });
  }

  function save() {
    if (!name.trim()) {
      setError('Name the meal.');
      return;
    }

    if (isCustom) {
      const macros = parseManual();
      if (!macros) {
        setError('Enter valid calories, protein, carbs, and fat (0 or more).');
        return;
      }
      if (kind === 'logged') {
        updateMeal(id, { name: name.trim(), ingredients: [], macros });
      } else {
        updateMealTemplate(id, { name: name.trim(), ingredients: [], macros });
      }
      setError('');
      setSaved(true);
      return;
    }

    const ingredients = drafts.map(draftToIngredient);
    if (ingredients.some((item) => item == null) || ingredients.length === 0) {
      setError('Each food needs an amount greater than 0.');
      return;
    }

    if (kind === 'logged') {
      updateMeal(id, { name: name.trim(), ingredients: ingredients as MealIngredient[] });
    } else {
      updateMealTemplate(id, { name: name.trim(), ingredients: ingredients as MealIngredient[] });
    }
    setError('');
    setSaved(true);
  }

  function removeIngredient(foodId: string) {
    setDrafts((current) => current.filter((item) => item.foodId !== foodId));
    setSaved(false);
  }

  function confirmDelete() {
    const title = kind === 'logged' ? 'Delete this meal log?' : 'Delete saved meal?';
    const message =
      kind === 'logged'
        ? 'This removes the logged meal for that day.'
        : 'Logged meals stay. Only this saved meal is removed.';
    Alert.alert(title, message, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          if (kind === 'logged') deleteMeal(id);
          else deleteMealTemplate(id);
          onBack();
        },
      },
    ]);
  }

  return (
    <Screen>
      <BackButton onPress={onBack} />
      <Header
        title={kind === 'logged' ? 'Edit meal' : 'Edit saved meal'}
        detail={
          kind === 'logged' && logged
            ? formatDay(logged.date)
            : isCustom
              ? 'Custom macros — no food items'
              : 'Update amounts by measure or grams'
        }
      />

      <Field
        value={name}
        onChangeText={(value) => {
          setName(value);
          setSaved(false);
        }}
        placeholder="Meal name"
      />

      {isCustom ? (
        <View style={styles.block}>
          <Text style={text.section}>Macros</Text>
          <View style={styles.macroGrid}>
            <Field
              value={kcal}
              onChangeText={(value) => {
                setKcal(value);
                setSaved(false);
              }}
              placeholder="Calories"
              keyboardType="decimal-pad"
              style={styles.macroField}
            />
            <Field
              value={protein}
              onChangeText={(value) => {
                setProtein(value);
                setSaved(false);
              }}
              placeholder="Protein g"
              keyboardType="decimal-pad"
              style={styles.macroField}
            />
            <Field
              value={carbs}
              onChangeText={(value) => {
                setCarbs(value);
                setSaved(false);
              }}
              placeholder="Carbs g"
              keyboardType="decimal-pad"
              style={styles.macroField}
            />
            <Field
              value={fat}
              onChangeText={(value) => {
                setFat(value);
                setSaved(false);
              }}
              placeholder="Fat g"
              keyboardType="decimal-pad"
              style={styles.macroField}
            />
          </View>
        </View>
      ) : (
        <>
          {drafts.map((draft) => {
            const food = foodById(draft.foodId);
            const line = draftToIngredient(draft);
            const macros = food && line ? scaleIngredient(food, line) : null;
            return (
              <View key={draft.foodId} style={styles.block}>
                <View style={styles.line}>
                  <Text style={[text.body, styles.flex]} numberOfLines={2}>
                    {food?.name ?? draft.foodId}
                  </Text>
                  <Pressable onPress={() => removeIngredient(draft.foodId)} hitSlop={8}>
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
                {macros ? <Text style={text.mute}>{formatMacros(macros)}</Text> : null}
              </View>
            );
          })}

          <View style={styles.block}>
            <Text style={text.section}>Totals</Text>
            <Text style={text.body}>{formatMacros(macrosFromIngredients(preview))}</Text>
          </View>
        </>
      )}

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {saved ? <Text style={styles.ok}>Meal updated.</Text> : null}
      <Button label="Save changes" onPress={save} />
      <Button
        label={kind === 'logged' ? 'Delete meal' : 'Delete saved meal'}
        tone="ghost"
        onPress={confirmDelete}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  flex: {
    flex: 1,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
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
  macroGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  macroField: {
    width: '48%',
    flexGrow: 1,
  },
  remove: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
  error: {
    color: colors.danger,
    fontSize: 13,
  },
  ok: {
    color: colors.success,
    fontSize: 13,
  },
});
