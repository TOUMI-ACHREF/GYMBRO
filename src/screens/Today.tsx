import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, Header, Screen } from '../components/ui';
import { exerciseById } from '../data';
import { formatBlock, formatLong, shiftKey, todayKey } from '../format';
import { useGym } from '../store';
import { text } from '../theme';

export function Today({
  onOpenWorkout,
  onOpenMeals,
}: {
  onOpenWorkout: () => void;
  onOpenMeals: () => void;
}) {
  const { workouts, meals } = useGym();
  const today = todayKey();
  const weekStart = shiftKey(-6);
  const weekCount = workouts.filter((workout) => workout.date >= weekStart && workout.date <= today).length;
  const todayWorkouts = workouts.filter((workout) => workout.date === today);
  const todayMeals = meals.filter((meal) => meal.date === today);
  const kcal = todayMeals.reduce((sum, meal) => sum + meal.kcal, 0);

  return (
    <Screen>
      <Header eyebrow="GYMBRO" title={formatLong(today)} detail="Training and meals, in one place." />

      <View style={styles.stats}>
        <Pressable style={styles.statPress} onPress={onOpenWorkout}>
          <Card style={styles.statCard}>
            <Text style={text.stat}>{weekCount}</Text>
            <Text style={text.mute}>sessions this week</Text>
          </Card>
        </Pressable>
        <Pressable style={styles.statPress} onPress={onOpenMeals}>
          <Card style={styles.statCard}>
            <Text style={text.stat}>{todayMeals.length}</Text>
            <Text style={text.mute}>{kcal} kcal today</Text>
          </Card>
        </Pressable>
      </View>

      <Text style={text.section}>Sessions</Text>
      {todayWorkouts.length === 0 ? <Text style={text.mute}>Nothing logged today.</Text> : null}
      {todayWorkouts.map((workout) => (
        <Card key={workout.id}>
          <Text style={text.body}>{workout.title}</Text>
          {workout.blocks.map((block) => (
            <Text key={block.exerciseId} style={text.mute}>
              {formatBlock(block, exerciseById(block.exerciseId)?.name ?? 'Exercise')}
            </Text>
          ))}
        </Card>
      ))}

      <Text style={[text.section, styles.sectionGap]}>Meals</Text>
      {todayMeals.length === 0 ? <Text style={text.mute}>No meals yet.</Text> : null}
      {todayMeals.map((meal) => (
        <Card key={meal.id}>
          <Text style={text.body}>{meal.name}</Text>
          <Text style={text.mute}>
            {meal.kcal} kcal · {meal.protein} g protein
          </Text>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  stats: {
    flexDirection: 'row',
    gap: 10,
  },
  statPress: {
    flex: 1,
  },
  statCard: {
    flex: 1,
  },
  sectionGap: {
    marginTop: 12,
  },
});
