import { StyleSheet, Text, View } from 'react-native';

import { FoodMedia } from '../components/FoodMedia';
import { BackButton, Card, Header, Screen } from '../components/ui';
import { foodById, scaleFood } from '../foodCatalog';
import { text } from '../theme';
import { prettyLabel } from '../catalog';

export function FoodDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const food = foodById(id);

  if (!food) {
    return (
      <Screen>
        <BackButton onPress={onBack} />
        <Text style={text.body}>Dish not found.</Text>
      </Screen>
    );
  }

  const serving = scaleFood(food, food.servingGrams);

  return (
    <Screen>
      <BackButton onPress={onBack} />
      <Header title={food.name} detail={prettyLabel(food.category)} />

      <FoodMedia food={food} size="lg" style={styles.media} />

      <Card>
        <Text style={text.section}>Per 100 g</Text>
        <Text style={text.body}>
          {Math.round(food.kcal)} kcal · P {Math.round(food.protein)} · C {Math.round(food.carbs)} · F{' '}
          {Math.round(food.fat)}
        </Text>
      </Card>

      <Card>
        <Text style={text.section}>Typical serving · {Math.round(food.servingGrams)} g</Text>
        <Text style={text.body}>
          {Math.round(serving.kcal)} kcal · P {Math.round(serving.protein)} · C{' '}
          {Math.round(serving.carbs)} · F {Math.round(serving.fat)}
        </Text>
      </Card>

      {food.ingredients ? (
        <View style={styles.block}>
          <Text style={text.section}>Notes</Text>
          <Text style={text.mute}>{food.ingredients}</Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  media: {
    width: '100%',
    maxWidth: 220,
    alignSelf: 'center',
  },
  block: {
    gap: 6,
  },
});
