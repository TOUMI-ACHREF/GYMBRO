import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, Field, Header, Screen } from '../components/ui';
import { formatDay } from '../format';
import { useGym } from '../store';
import { colors, text } from '../theme';

export function Meals() {
  const { meals, addMeal } = useGym();
  const [name, setName] = useState('');
  const [kcal, setKcal] = useState('');
  const [protein, setProtein] = useState('');
  const [error, setError] = useState('');

  function save() {
    const trimmed = name.trim();
    const kcalValue = Number(kcal);
    const proteinValue = protein.trim() === '' ? 0 : Number(protein);

    if (!trimmed) {
      setError('Name the meal.');
      return;
    }
    if (kcal.trim() === '' || !Number.isFinite(kcalValue) || kcalValue < 0 || !Number.isFinite(proteinValue) || proteinValue < 0) {
      setError('Calories and protein need a number.');
      return;
    }

    addMeal({ name: trimmed, kcal: kcalValue, protein: proteinValue });
    setName('');
    setKcal('');
    setProtein('');
    setError('');
  }

  return (
    <Screen>
      <Header title="Meals" detail="Log what you ate. Protein is optional." />

      <Field value={name} onChangeText={setName} placeholder="Meal" />
      <View style={styles.row}>
        <View style={styles.field}>
          <Field value={kcal} onChangeText={setKcal} placeholder="kcal" keyboardType="number-pad" />
        </View>
        <View style={styles.field}>
          <Field value={protein} onChangeText={setProtein} placeholder="protein g" keyboardType="number-pad" />
        </View>
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button label="Add meal" onPress={save} disabled={name.trim().length === 0} />

      <Text style={[text.section, styles.logged]}>Logged</Text>
      {meals.length === 0 ? <Text style={text.mute}>No meals yet.</Text> : null}
      {meals.map((meal) => (
        <Card key={meal.id}>
          <View style={styles.line}>
            <Text style={[text.body, styles.name]}>{meal.name}</Text>
            <Text style={text.mute}>{formatDay(meal.date)}</Text>
          </View>
          <Text style={text.mute}>
            {meal.kcal} kcal · {meal.protein} g protein
          </Text>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  field: {
    flex: 1,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
  },
  logged: {
    marginTop: 12,
  },
  line: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  name: {
    flex: 1,
  },
});
