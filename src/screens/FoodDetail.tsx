import { StyleSheet, Text, View } from 'react-native';

import { BackButton, Header, Screen } from '../components/ui';
import { foodById } from '../foodCatalog';
import { colors, text } from '../theme';

export function FoodDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const food = foodById(id);

  if (!food) {
    return (
      <Screen>
        <BackButton onPress={onBack} />
        <Text style={text.body}>Food not found.</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <BackButton onPress={onBack} />
      <Header title={food.name} detail={food.category} />

      <View style={styles.block}>
        <Text style={text.section}>Measure</Text>
        <Text style={text.body}>
          {food.measure} · {Math.round(food.measureGrams)} g
        </Text>
      </View>

      <View style={styles.block}>
        <Text style={text.section}>For that measure</Text>
        <Text style={text.body}>
          {Math.round(food.kcal)} kcal · P {Math.round(food.protein)} · C {Math.round(food.carbs)} · F{' '}
          {Math.round(food.fat)}
        </Text>
      </View>

      <Text style={text.mute}>
        In a meal, pick Measure (multiply this serving) or Grams (scale from {Math.round(food.measureGrams)}
        g).
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  block: {
    gap: 6,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
});
