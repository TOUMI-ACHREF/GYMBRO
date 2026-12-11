import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { exerciseById } from '../catalog';
import { CollapseSection } from '../components/CollapseSection';
import { DatePickerModal } from '../components/DatePickerModal';
import { ExerciseMedia } from '../components/ExerciseMedia';
import { FoodMedia } from '../components/FoodMedia';
import { Button, Card, Chip, Header, Screen } from '../components/ui';
import { foodById, formatMacros } from '../foodCatalog';
import { formatBlock, formatLong, shiftDateKey, todayKey } from '../format';
import { useGym } from '../store';
import { colors, text } from '../theme';
import type { MealTemplate, WorkoutTemplate } from '../types';
import { defaultBlocks } from '../workout';

export function Today({
  onOpenSession,
  onOpenMeal,
  onOpenWorkout,
  onOpenMeals,
}: {
  onOpenSession: (id: string) => void;
  onOpenMeal: (id: string) => void;
  onOpenWorkout: () => void;
  onOpenMeals: () => void;
}) {
  const {
    selectedDate,
    setSelectedDate,
    sessions,
    meals,
    templates,
    mealTemplates,
    addSession,
    addMeal,
    deleteSession,
    deleteMeal,
    isRestDay,
    toggleRestDay,
    weekStartsOn,
  } = useGym();

  const date = selectedDate;
  const isToday = date === todayKey();
  const rest = isRestDay(date);
  const daySessions = sessions.filter((session) => session.date === date);
  const dayMeals = meals.filter((meal) => meal.date === date);

  const [mode, setMode] = useState<'idle' | 'session' | 'meal'>('idle');
  const [pickerOpen, setPickerOpen] = useState(false);

  function logWorkout(template: WorkoutTemplate) {
    if (rest) return;
    const session = addSession({
      title: template.title,
      date,
      templateId: template.id,
      blocks: defaultBlocks(template.exerciseIds),
    });
    setMode('idle');
    onOpenSession(session.id);
  }

  function logMeal(template: MealTemplate) {
    const meal = addMeal({
      name: template.name,
      ingredients: template.ingredients,
      date,
      templateId: template.id,
    });
    setMode('idle');
    onOpenMeal(meal.id);
  }

  function confirmRemoveSession(id: string, title: string) {
    Alert.alert('Remove session?', `Delete “${title}” from this day.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => deleteSession(id) },
    ]);
  }

  function confirmRemoveMeal(id: string, name: string) {
    Alert.alert('Remove meal?', `Delete “${name}” from this day.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => deleteMeal(id) },
    ]);
  }

  return (
    <Screen tabBar>
      <Header title={isToday ? 'Today' : 'Day log'} detail={formatLong(date)} />

      <View style={styles.dateRow}>
        <Pressable
          onPress={() => {
            setSelectedDate(shiftDateKey(date, -1));
            setMode('idle');
          }}
          style={styles.dateBtn}
          hitSlop={8}
        >
          <Text style={styles.dateBtnLabel}>‹</Text>
        </Pressable>
        <View style={styles.dateCenter}>
          <Pressable onPress={() => setPickerOpen(true)}>
            <Text style={styles.dateLabel}>{formatLong(date)}</Text>
          </Pressable>
          <View style={styles.dateChips}>
            <Chip label="Pick date" onPress={() => setPickerOpen(true)} />
            {!isToday ? (
              <Chip
                label="Today"
                onPress={() => {
                  setSelectedDate(todayKey());
                  setMode('idle');
                }}
              />
            ) : null}
          </View>
        </View>
        <Pressable
          onPress={() => {
            setSelectedDate(shiftDateKey(date, 1));
            setMode('idle');
          }}
          style={styles.dateBtn}
          hitSlop={8}
        >
          <Text style={styles.dateBtnLabel}>›</Text>
        </Pressable>
      </View>

      <DatePickerModal
        visible={pickerOpen}
        value={date}
        weekStartsOn={weekStartsOn}
        onSelect={(next) => {
          setSelectedDate(next);
          setMode('idle');
        }}
        onClose={() => setPickerOpen(false)}
      />

      <Card>
        <View style={styles.restRow}>
          <View style={styles.flex}>
            <Text style={text.section}>Rest day</Text>
            <Text style={text.mute}>
              {rest ? 'No workout — meals only for this day.' : 'Mark when you skip training.'}
            </Text>
          </View>
          <Chip
            label={rest ? 'Rest on' : 'Rest off'}
            selected={rest}
            onPress={() => {
              toggleRestDay(date);
              if (!rest) setMode('idle');
            }}
          />
        </View>
      </Card>

      <View style={styles.actions}>
        <View style={styles.action}>
          <Button
            label="Add session"
            disabled={rest}
            onPress={() => setMode(mode === 'session' ? 'idle' : 'session')}
          />
        </View>
        <View style={styles.action}>
          <Button
            label="Add meal"
            tone="ghost"
            onPress={() => setMode(mode === 'meal' ? 'idle' : 'meal')}
          />
        </View>
      </View>

      {rest ? <Text style={text.mute}>Rest day · log meals only.</Text> : null}

      {mode === 'session' && !rest ? (
        <Card>
          <Text style={text.section}>Pick a workout</Text>
          <Text style={text.mute}>Opens the session so you can fill sets, reps and kg.</Text>
          <View style={styles.chips}>
            {templates.map((template) => (
              <Chip key={template.id} label={template.title} onPress={() => logWorkout(template)} />
            ))}
          </View>
          {templates.length === 0 ? <Text style={text.mute}>No saved workouts yet.</Text> : null}
          <Button label="Create workout" tone="ghost" onPress={onOpenWorkout} />
          <Button label="Cancel" tone="ghost" onPress={() => setMode('idle')} />
        </Card>
      ) : null}

      {mode === 'meal' ? (
        <Card>
          <Text style={text.section}>Pick a saved meal</Text>
          <View style={styles.chips}>
            {mealTemplates.map((template) => (
              <Chip key={template.id} label={template.name} onPress={() => logMeal(template)} />
            ))}
          </View>
          {mealTemplates.length === 0 ? <Text style={text.mute}>No saved meals yet.</Text> : null}
          <Button label="Create meal" tone="ghost" onPress={onOpenMeals} />
          <Button label="Cancel" tone="ghost" onPress={() => setMode('idle')} />
        </Card>
      ) : null}

      <CollapseSection title="Sessions" count={daySessions.length}>
        {daySessions.length === 0 ? (
          <Text style={text.mute}>{rest ? 'Rest day — no session.' : 'Nothing logged this day.'}</Text>
        ) : null}
        {daySessions.map((session) => {
          const first = exerciseById(session.blocks[0]?.exerciseId);
          return (
            <Card key={session.id}>
              <Pressable style={styles.cardRow} onPress={() => onOpenSession(session.id)}>
                <ExerciseMedia exercise={first} style={styles.thumb} />
                <View style={styles.flex}>
                  <Text style={text.body}>{session.title}</Text>
                  <Text style={text.mute}>{session.blocks.length} exercises · tap to edit</Text>
                  {session.blocks.slice(0, 2).map((block) => (
                    <Text key={block.exerciseId} style={text.mute}>
                      {formatBlock(block, exerciseById(block.exerciseId)?.name ?? 'Exercise')}
                    </Text>
                  ))}
                </View>
              </Pressable>
              <Pressable
                onPress={() => confirmRemoveSession(session.id, session.title)}
                hitSlop={8}
              >
                <Text style={styles.remove}>Remove from day</Text>
              </Pressable>
            </Card>
          );
        })}
      </CollapseSection>

      <CollapseSection title="Meals" count={dayMeals.length}>
        {dayMeals.length === 0 ? <Text style={text.mute}>No meals yet.</Text> : null}
        {dayMeals.map((meal) => {
          const first = foodById(meal.ingredients[0]?.foodId);
          return (
            <Card key={meal.id}>
              <Pressable style={styles.cardRow} onPress={() => onOpenMeal(meal.id)}>
                <FoodMedia food={first} style={styles.thumb} />
                <View style={styles.flex}>
                  <Text style={text.body}>{meal.name}</Text>
                  <Text style={text.mute}>{formatMacros(meal.macros)}</Text>
                  <Text style={text.mute}>Tap to edit grams</Text>
                </View>
              </Pressable>
              <Pressable onPress={() => confirmRemoveMeal(meal.id, meal.name)} hitSlop={8}>
                <Text style={styles.remove}>Remove from day</Text>
              </Pressable>
            </Card>
          );
        })}
      </CollapseSection>
    </Screen>
  );
}

const styles = StyleSheet.create({
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateBtnLabel: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '600',
    lineHeight: 26,
  },
  dateCenter: {
    flex: 1,
    alignItems: 'center',
    gap: 8,
  },
  dateLabel: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  dateChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 6,
  },
  restRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  action: {
    flex: 1,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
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
  flex: {
    flex: 1,
    gap: 2,
  },
  remove: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
    marginTop: 6,
  },
});
