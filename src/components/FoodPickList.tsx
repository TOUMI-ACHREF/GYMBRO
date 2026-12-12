import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Food } from '../types';
import { colors, text } from '../theme';

/** Simple name list for parent ScrollViews. */
export function FoodPickList({
  foods,
  selectedIds,
  onToggle,
}: {
  foods: Food[];
  selectedIds: string[];
  onToggle: (foodId: string) => void;
}) {
  const selected = new Set(selectedIds);

  if (foods.length === 0) {
    return <Text style={text.mute}>No matches — try another category or search.</Text>;
  }

  return (
    <View style={styles.list}>
      {foods.map((food) => {
        const on = selected.has(food.id);
        return (
          <Pressable
            key={food.id}
            style={[styles.row, on && styles.rowOn]}
            onPress={() => onToggle(food.id)}
          >
            <View style={styles.flex}>
              <Text style={[styles.name, on && styles.nameOn]} numberOfLines={2}>
                {food.name}
              </Text>
              <Text style={text.mute} numberOfLines={1}>
                {food.category} · {food.measure} ({Math.round(food.measureGrams)}g)
              </Text>
            </View>
            <View style={styles.right}>
              <Text style={[styles.macros, on && styles.macrosOn]}>
                {Math.round(food.kcal)} · P{Math.round(food.protein)} C{Math.round(food.carbs)} F
                {Math.round(food.fat)}
              </Text>
              {on ? <Text style={styles.added}>Added</Text> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  rowOn: {
    borderColor: colors.accent,
  },
  flex: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '500',
  },
  nameOn: {
    color: colors.accent,
  },
  right: {
    alignItems: 'flex-end',
    gap: 4,
    maxWidth: 120,
  },
  macros: {
    color: colors.mute,
    fontSize: 11,
    textAlign: 'right',
  },
  macrosOn: {
    color: colors.ink,
  },
  added: {
    color: colors.accent,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});
