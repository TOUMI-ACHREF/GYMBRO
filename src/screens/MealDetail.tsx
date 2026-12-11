import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { FoodMedia } from '../components/FoodMedia';
import { Button, Card, Field, Header, Screen } from '../components/ui';
import { foodById, formatMacros, macrosFromIngredients } from '../foodCatalog';
import { formatDay } from '../format';
import { useGym } from '../store';
import { colors, text } from '../theme';
import type { MealIngredient } from '../types';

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

  const [name, setName] = useState(source?.name ?? '');
  const [drafts, setDrafts] = useState(
    () => source?.ingredients.map((item) => ({ foodId: item.foodId, grams: String(item.grams) })) ?? [],
  );
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  if (!source) {
    return (
      <Screen>
        <Pressable onPress={onBack}>
          <Text style={text.mute}>Back</Text>
        </Pressable>
        <Text style={text.body}>Meal not found.</Text>
      </Screen>
    );
  }

  const preview: MealIngredient[] = drafts
    .map((draft) => ({ foodId: draft.foodId, grams: Number(draft.grams) }))
    .filter((item) => Number.isFinite(item.grams) && item.grams > 0);

  function save() {
    if (!name.trim()) {
      setError('Name the meal.');
      return;
    }
    const invalid = drafts.some((draft) => {
      const grams = Number(draft.grams);
      return draft.grams.trim() === '' || !Number.isFinite(grams) || grams <= 0;
    });
    if (invalid || drafts.length === 0) {
      setError('Each ingredient needs grams greater than 0.');
      return;
    }

    const ingredients = drafts.map((draft) => ({
      foodId: draft.foodId,
      grams: Number(draft.grams),
    }));

    if (kind === 'logged') {
      updateMeal(id, { name: name.trim(), ingredients });
    } else {
      updateMealTemplate(id, { name: name.trim(), ingredients });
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
      <Pressable onPress={onBack} hitSlop={8}>
        <Text style={styles.back}>← Back</Text>
      </Pressable>
      <Header
        title={kind === 'logged' ? 'Edit meal' : 'Edit saved meal'}
        detail={kind === 'logged' && logged ? formatDay(logged.date) : 'Update ingredients and grams'}
      />

      <Field
        value={name}
        onChangeText={(value) => {
          setName(value);
          setSaved(false);
        }}
        placeholder="Meal name"
      />

      {drafts.map((draft) => {
        const food = foodById(draft.foodId);
        return (
          <Card key={draft.foodId}>
            <View style={styles.row}>
              <FoodMedia food={food} style={styles.image} />
              <View style={styles.flex}>
                <View style={styles.line}>
                  <Text style={[text.body, styles.flex]} numberOfLines={2}>
                    {food?.name ?? draft.foodId}
                  </Text>
                  <Pressable onPress={() => removeIngredient(draft.foodId)} hitSlop={8}>
                    <Text style={styles.remove}>Remove</Text>
                  </Pressable>
                </View>
                <Text style={text.mute}>
                  Per {food?.portionGrams ?? 100}g · serving {food?.servingGrams ?? 100}g
                </Text>
                <View style={styles.gramsRow}>
                  <Text style={text.mute}>Grams</Text>
                  <Field
                    value={draft.grams}
                    onChangeText={(grams) => {
                      setDrafts((current) =>
                        current.map((item) => (item.foodId === draft.foodId ? { ...item, grams } : item)),
                      );
                      setSaved(false);
                    }}
                    keyboardType="decimal-pad"
                    style={styles.gramsField}
                  />
                </View>
              </View>
            </View>
          </Card>
        );
      })}

      <Card>
        <Text style={text.section}>Totals</Text>
        <Text style={text.body}>{formatMacros(macrosFromIngredients(preview))}</Text>
      </Card>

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
  back: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  image: {
    width: 84,
    height: 84,
    aspectRatio: undefined,
  },
  flex: {
    flex: 1,
    gap: 6,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  gramsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  gramsField: {
    flex: 1,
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
