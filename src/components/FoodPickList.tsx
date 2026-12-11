import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Food } from '../types';
import { colors, text } from '../theme';
import { FoodMedia } from './FoodMedia';

/** Compact picker for use inside parent ScrollViews (no nested VirtualizedList). */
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
    <View style={styles.rail}>
      {foods.map((food) => {
        const on = selected.has(food.id);
        return (
          <Pressable
            key={food.id}
            style={[styles.pick, on && styles.pickOn]}
            onPress={() => onToggle(food.id)}
          >
            <FoodMedia food={food} size="sm" style={styles.image} />
            <Text style={styles.name} numberOfLines={2}>
              {food.name}
            </Text>
            <Text style={styles.meta} numberOfLines={1}>
              {Math.round(food.kcal)} kcal/100g
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rail: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  pick: {
    width: '31%',
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 8,
    gap: 4,
  },
  pickOn: {
    borderColor: colors.accent,
  },
  image: {
    width: '100%',
  },
  name: {
    ...text.mute,
    fontSize: 11,
    minHeight: 28,
    color: colors.ink,
  },
  meta: {
    ...text.mute,
    fontSize: 10,
  },
});
