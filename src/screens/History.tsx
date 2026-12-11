import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { exerciseById } from '../catalog';
import { CollapseSection } from '../components/CollapseSection';
import { ExerciseMedia } from '../components/ExerciseMedia';
import { FoodMedia } from '../components/FoodMedia';
import { BackButton, Button, Card, Chip, Header, Screen } from '../components/ui';
import { foodById, formatMacros } from '../foodCatalog';
import {
  formatBlock,
  formatLong,
  formatWeekRange,
  parseKey,
  shiftDateKey,
  todayKey,
  weekKeys,
  weekStartKey,
  weekdayShort,
} from '../format';
import { useGym } from '../store';
import { colors, text } from '../theme';
import type { MealTemplate, WorkoutTemplate } from '../types';
import { defaultBlocks } from '../workout';

const WEEK_LOOKBACK = 16;

type ViewState =
  | { level: 'weeks' }
  | { level: 'week'; start: string }
  | { level: 'day'; start: string; date: string };

export function History({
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
    sessions,
    meals,
    templates,
    mealTemplates,
    restDays,
    isRestDay,
    toggleRestDay,
    weekStartsOn,
    addSession,
    addMeal,
    deleteSession,
    deleteMeal,
    profile,
  } = useGym();

  const [view, setView] = useState<ViewState>({ level: 'weeks' });
  const [mode, setMode] = useState<'idle' | 'session' | 'meal'>('idle');

  const weeks = useMemo(() => {
    const currentStart = weekStartKey(new Date(), weekStartsOn);
    const journeyWeek = weekStartKey(parseKey(profile.startDate || todayKey()), weekStartsOn);
    const items: {
      start: string;
      days: string[];
      sessions: number;
      meals: number;
      rest: number;
      isCurrent: boolean;
    }[] = [];

    for (let index = 0; index < WEEK_LOOKBACK; index += 1) {
      const start = shiftDateKey(currentStart, -7 * index);
      if (start < journeyWeek) break;
      const days = weekKeys(parseKey(start), weekStartsOn);
      const weekSessions = sessions.filter(
        (session) => session.date >= days[0] && session.date <= days[6],
      );
      const weekMeals = meals.filter((meal) => meal.date >= days[0] && meal.date <= days[6]);
      const rest = days.filter((day) => restDays.includes(day)).length;
      items.push({
        start,
        days,
        sessions: weekSessions.length,
        meals: weekMeals.length,
        rest,
        isCurrent: index === 0,
      });
    }
    return items;
  }, [sessions, meals, restDays, weekStartsOn, profile.startDate]);

  const activeWeek = view.level === 'weeks' ? null : weeks.find((week) => week.start === view.start);
  const dayKey = view.level === 'day' ? view.date : null;
  const rest = dayKey ? isRestDay(dayKey) : false;
  const daySessions = dayKey ? sessions.filter((session) => session.date === dayKey) : [];
  const dayMeals = dayKey ? meals.filter((meal) => meal.date === dayKey) : [];

  function openWeek(start: string) {
    setMode('idle');
    setView({ level: 'week', start });
  }

  function openDay(start: string, date: string) {
    setMode('idle');
    setView({ level: 'day', start, date });
  }

  function goBack() {
    setMode('idle');
    if (view.level === 'day') {
      setView({ level: 'week', start: view.start });
      return;
    }
    if (view.level === 'week') {
      setView({ level: 'weeks' });
    }
  }

  function logWorkout(template: WorkoutTemplate) {
    if (!dayKey || rest) return;
    const session = addSession({
      title: template.title,
      date: dayKey,
      templateId: template.id,
      blocks: defaultBlocks(template.exerciseIds),
    });
    setMode('idle');
    onOpenSession(session.id);
  }

  function logMeal(template: MealTemplate) {
    if (!dayKey) return;
    const meal = addMeal({
      name: template.name,
      ingredients: template.ingredients,
      date: dayKey,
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

  if (view.level === 'day' && dayKey) {
    return (
      <Screen tabBar>
        <BackButton onPress={goBack} label="Week" />
        <Header
          title={formatLong(dayKey)}
          detail={dayKey === todayKey() ? 'Today · edit history' : 'Past day · edit anytime'}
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
                toggleRestDay(dayKey);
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

        {mode === 'session' && !rest ? (
          <Card>
            <Text style={text.section}>Pick a workout</Text>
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

  if (view.level === 'week' && activeWeek) {
    return (
      <Screen tabBar>
        <BackButton onPress={goBack} label="Weeks" />
        <Header
          title={activeWeek.isCurrent ? 'This week' : 'Week'}
          detail={formatWeekRange(activeWeek.start)}
        />

        <View style={styles.weekStats}>
          <Stat label="Sessions" value={String(activeWeek.sessions)} />
          <Stat label="Meals" value={String(activeWeek.meals)} />
          <Stat label="Rest" value={String(activeWeek.rest)} />
        </View>

        {activeWeek.days.map((day) => {
          const daySessionCount = sessions.filter((session) => session.date === day).length;
          const dayMealCount = meals.filter((meal) => meal.date === day).length;
          const dayRest = restDays.includes(day);
          const empty = daySessionCount === 0 && dayMealCount === 0 && !dayRest;
          return (
            <Card key={day} onPress={() => openDay(activeWeek.start, day)}>
              <View style={styles.dayRow}>
                <View style={styles.dayStamp}>
                  <Text style={styles.dayWeekday}>{weekdayShort(day)}</Text>
                  <Text style={styles.dayNum}>{parseKey(day).getDate()}</Text>
                </View>
                <View style={styles.flex}>
                  <Text style={text.body}>{formatLong(day)}</Text>
                  <Text style={text.mute}>
                    {dayRest
                      ? 'Rest day'
                      : empty
                        ? 'No log yet'
                        : [
                            daySessionCount ? `${daySessionCount} session${daySessionCount === 1 ? '' : 's'}` : null,
                            dayMealCount ? `${dayMealCount} meal${dayMealCount === 1 ? '' : 's'}` : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                  </Text>
                </View>
                <Text style={styles.chevron}>›</Text>
              </View>
            </Card>
          );
        })}
      </Screen>
    );
  }

  return (
    <Screen tabBar>
      <Header
        title="History"
        detail="Browse past weeks, open a day, and edit anything you logged."
      />

      {weeks.length === 0 ? <Text style={text.mute}>No history yet.</Text> : null}

      {weeks.map((week) => (
        <Card key={week.start} onPress={() => openWeek(week.start)}>
          <View style={styles.weekRow}>
            <View style={styles.flex}>
              <View style={styles.weekTitleRow}>
                <Text style={text.body}>{week.isCurrent ? 'This week' : formatWeekRange(week.start)}</Text>
                {week.isCurrent ? (
                  <View style={styles.badge}>
                    <Text style={styles.badgeLabel}>Now</Text>
                  </View>
                ) : null}
              </View>
              {!week.isCurrent ? null : (
                <Text style={text.mute}>{formatWeekRange(week.start)}</Text>
              )}
              <Text style={text.mute}>
                {week.sessions} session{week.sessions === 1 ? '' : 's'} · {week.meals} meal
                {week.meals === 1 ? '' : 's'}
                {week.rest ? ` · ${week.rest} rest` : ''}
              </Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </View>
        </Card>
      ))}
    </Screen>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={text.mute}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  weekRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  weekTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
  },
  badge: {
    backgroundColor: colors.accent,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeLabel: {
    color: '#14140C',
    fontSize: 11,
    fontWeight: '700',
  },
  weekStats: {
    flexDirection: 'row',
    gap: 8,
  },
  stat: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.line,
    paddingVertical: 12,
    paddingHorizontal: 10,
    gap: 4,
    alignItems: 'center',
  },
  statValue: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '600',
  },
  dayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dayStamp: {
    width: 48,
    height: 52,
    borderRadius: 12,
    backgroundColor: colors.inset,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayWeekday: {
    color: colors.mute,
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  dayNum: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '600',
  },
  chevron: {
    color: colors.mute,
    fontSize: 22,
    fontWeight: '500',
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
