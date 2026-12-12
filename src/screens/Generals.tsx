import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { bmiLabel, bmiTone, calcBmi } from '../bmi';
import { ATTRIBUTION } from '../catalog';
import { MacroBar } from '../components/MacroBar';
import { MuscleMap } from '../components/MuscleMap';
import { WeekCalendar } from '../components/WeekCalendar';
import { Card, Chip, Header, Screen } from '../components/ui';
import { FOOD_ATTRIBUTION, formatMacros } from '../foodCatalog';
import {
  journeyDay,
  monthKeys,
  monthLabel,
  todayKey,
  weekKeys,
} from '../format';
import { weeklyMuscleHits } from '../muscles';
import {
  averageDaily,
  dayMacros,
  goalStatus,
  proteinHitDays,
  rangeMacros,
  uniqueDates,
} from '../nutrition';
import { useGym } from '../store';
import { colors, text } from '../theme';
import type { Nutrition } from '../types';

function streakFrom(dates: Set<string>) {
  let streak = 0;
  let cursor = todayKey();
  while (dates.has(cursor)) {
    streak += 1;
    const [y, m, d] = cursor.split('-').map(Number);
    const prev = new Date(y, m - 1, d);
    prev.setDate(prev.getDate() - 1);
    const pad = (n: number) => String(n).padStart(2, '0');
    cursor = `${prev.getFullYear()}-${pad(prev.getMonth() + 1)}-${pad(prev.getDate())}`;
  }
  return streak;
}

function NutritionTrackCard({
  title,
  totals,
  averages,
  loggedDays,
  dayCount,
  goals,
  proteinDays,
}: {
  title: string;
  totals: Nutrition;
  averages: Nutrition;
  loggedDays: number;
  dayCount: number;
  goals: { kcal: number; protein: number; carbs: number; fat: number };
  proteinDays: number;
}) {
  const proteinHitRate = Math.round((proteinDays / Math.max(dayCount, 1)) * 100);

  return (
    <Card>
      <Text style={text.section}>{title}</Text>
      <Text style={text.mute}>
        {loggedDays} day{loggedDays === 1 ? '' : 's'} logged · protein days {proteinHitRate}%
      </Text>
      <Text style={text.body}>Total · {formatMacros(totals)}</Text>
      <Text style={text.mute}>
        Daily avg · {averages.kcal} kcal · P {averages.protein}g · C {averages.carbs}g · F{' '}
        {averages.fat}g
      </Text>
      <MacroBar label="Avg calories" value={averages.kcal} goal={goals.kcal} unit=" kcal" />
      <MacroBar label="Avg protein" value={averages.protein} goal={goals.protein} />
      <MacroBar label="Avg carbs" value={averages.carbs} goal={goals.carbs} />
      <MacroBar label="Avg fat" value={averages.fat} goal={goals.fat} />
    </Card>
  );
}

export function Generals({ onOpenSettings }: { onOpenSettings: () => void }) {
  const {
    selectedDate,
    setSelectedDate,
    sessions,
    meals,
    goals,
    profile,
    ready,
    muscleTargets,
    weekStartsOn,
    restDays,
  } = useGym();
  const [range, setRange] = useState<'week' | 'month'>('week');
  const muscleHits = useMemo(
    () => weeklyMuscleHits(sessions, new Date(), weekStartsOn),
    [sessions, weekStartsOn],
  );

  const week = weekKeys(new Date(), weekStartsOn);
  const month = monthKeys();
  const activeDates = range === 'week' ? week : month;
  const rangeStart = activeDates[0];
  const rangeEnd = activeDates[activeDates.length - 1];

  const selectedMacros = dayMacros(meals, selectedDate);
  const filledDates = useMemo(
    () => [...new Set([...sessions.map((s) => s.date), ...meals.map((m) => m.date)])],
    [sessions, meals],
  );
  const activeDays = useMemo(
    () => new Set([...filledDates, ...restDays]),
    [filledDates, restDays],
  );

  const rangeSessions = sessions.filter(
    (session) => session.date >= rangeStart && session.date <= rangeEnd,
  );
  const loggedDays = uniqueDates(meals, rangeStart, rangeEnd);
  const totals = rangeMacros(meals, rangeStart, rangeEnd);
  const averages = averageDaily(totals, Math.max(loggedDays.length, 1));
  const proteinDays = proteinHitDays(meals, activeDates, goals.protein);
  const trainingDays = new Set(rangeSessions.map((session) => session.date)).size;
  const consistency = Math.round((trainingDays / Math.max(activeDates.length, 1)) * 100);
  const proteinHitRate = Math.round((proteinDays / Math.max(activeDates.length, 1)) * 100);
  const streak = streakFrom(activeDays);
  const dayNumber = journeyDay(profile.startDate);
  const bmi = calcBmi(profile.weightKg, profile.heightCm);
  const bmiColor =
    bmi == null
      ? colors.mute
      : bmiTone(bmi) === 'success'
        ? colors.success
        : bmiTone(bmi) === 'warn'
          ? colors.warn
          : colors.danger;

  const previousAnchor = new Date();
  if (range === 'week') previousAnchor.setDate(previousAnchor.getDate() - 7);
  else previousAnchor.setMonth(previousAnchor.getMonth() - 1);
  const previousDates =
    range === 'week' ? weekKeys(previousAnchor, weekStartsOn) : monthKeys(previousAnchor);
  const previousTotals = rangeMacros(
    meals,
    previousDates[0],
    previousDates[previousDates.length - 1],
  );
  const previousLogged = uniqueDates(
    meals,
    previousDates[0],
    previousDates[previousDates.length - 1],
  );
  const previousAvgProtein =
    previousLogged.length === 0 ? 0 : previousTotals.protein / previousLogged.length;
  const proteinDelta = averages.protein - previousAvgProtein;

  const proteinTone =
    goalStatus(selectedMacros.protein, goals.protein) === 'hit'
      ? colors.success
      : goalStatus(selectedMacros.protein, goals.protein) === 'close'
        ? colors.warn
        : colors.danger;

  const goalsHit =
    (goalStatus(selectedMacros.kcal, goals.kcal) === 'hit' ? 1 : 0) +
    (goalStatus(selectedMacros.protein, goals.protein) === 'hit' ? 1 : 0) +
    (goalStatus(selectedMacros.carbs, goals.carbs) === 'hit' ? 1 : 0) +
    (goalStatus(selectedMacros.fat, goals.fat) === 'hit' ? 1 : 0);

  const weekTotals = rangeMacros(meals, week[0], week[week.length - 1]);
  const weekLogged = uniqueDates(meals, week[0], week[week.length - 1]);
  const weekAvg = averageDaily(weekTotals, Math.max(weekLogged.length, 1));
  const weekProteinDays = proteinHitDays(meals, week, goals.protein);

  const monthTotals = rangeMacros(meals, month[0], month[month.length - 1]);
  const monthLogged = uniqueDates(meals, month[0], month[month.length - 1]);
  const monthAvg = averageDaily(monthTotals, Math.max(monthLogged.length, 1));
  const monthProteinDays = proteinHitDays(meals, month, goals.protein);

  if (!ready) {
    return (
      <Screen tabBar>
        <Header eyebrow="GYMBRO" title="Generals" detail="Loading your saved progress…" />
      </Screen>
    );
  }

  return (
    <Screen tabBar>
      <Header
        eyebrow="GYMBRO"
        title="Generals"
        detail={`Day ${dayNumber} · since ${profile.startDate}`}
      />

      <Card>
        <Text style={text.section}>Body</Text>
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={[text.stat, { color: bmiColor }]}>{bmi ?? '—'}</Text>
            <Text style={text.mute}>BMI {bmi != null ? bmiLabel(bmi) : ''}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={text.stat}>{profile.weightKg}</Text>
            <Text style={text.mute}>kg · {profile.heightCm} cm</Text>
          </View>
          <View style={styles.stat}>
            <Text style={text.stat}>{streak}</Text>
            <Text style={text.mute}>day streak</Text>
          </View>
        </View>
      </Card>

      <WeekCalendar
        selectedDate={selectedDate}
        filledDates={filledDates}
        restDates={restDays}
        weekStartsOn={weekStartsOn}
        onSelect={setSelectedDate}
      />

      <View style={styles.chips}>
        <Chip label="Week" selected={range === 'week'} onPress={() => setRange('week')} />
        <Chip label="Month" selected={range === 'month'} onPress={() => setRange('month')} />
      </View>

      <Card>
        <Text style={text.section}>{range === 'week' ? 'This week' : monthLabel()}</Text>
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={text.stat}>{rangeSessions.length}</Text>
            <Text style={text.mute}>sessions</Text>
          </View>
          <View style={styles.stat}>
            <Text style={[text.stat, { color: consistency >= 50 ? colors.success : colors.warn }]}>
              {consistency}%
            </Text>
            <Text style={text.mute}>training</Text>
          </View>
          <View style={styles.stat}>
            <Text
              style={[text.stat, { color: proteinHitRate >= 60 ? colors.success : colors.warn }]}
            >
              {proteinHitRate}%
            </Text>
            <Text style={text.mute}>protein days</Text>
          </View>
        </View>

        <View style={styles.dots}>
          {activeDates.map((key) => {
            const trained = sessions.some((session) => session.date === key);
            const ate = meals.some((meal) => meal.date === key);
            const proteinOk = dayMacros(meals, key).protein >= goals.protein * 0.95;
            return (
              <View key={key} style={styles.dotCol}>
                <View
                  style={[
                    styles.dot,
                    trained && styles.dotTrain,
                    ate && !trained && styles.dotMeal,
                    proteinOk && styles.dotProtein,
                    key === selectedDate && styles.dotSelected,
                  ]}
                />
              </View>
            );
          })}
        </View>
        <Text style={text.mute}>
          Avg · {averages.kcal} kcal · P {averages.protein}g · C {averages.carbs}g · F {averages.fat}
          g
        </Text>
        <Text style={[text.mute, { color: proteinDelta >= 0 ? colors.success : colors.danger }]}>
          Protein vs last {range}: {proteinDelta >= 0 ? '+' : ''}
          {proteinDelta.toFixed(1)} g/day
        </Text>
      </Card>

      <Card>
        <View style={styles.goalHeader}>
          <Text style={text.section}>Today vs goals</Text>
          <Text style={[text.mute, { color: goalsHit >= 3 ? colors.success : colors.warn }]}>
            {goalsHit}/4 hit
          </Text>
        </View>
        <Text style={text.mute}>
          Target · {goals.kcal} kcal · P {goals.protein}g · C {goals.carbs}g · F {goals.fat}g
        </Text>
        <Chip label="Edit in Settings" onPress={onOpenSettings} />
      </Card>

      <Text style={text.section}>Selected day</Text>
      <Card>
        <Text style={[text.body, { color: proteinTone }]}>
          Protein {Math.round(selectedMacros.protein)}g / {goals.protein}g
        </Text>
        <MacroBar label="Calories" value={selectedMacros.kcal} goal={goals.kcal} unit=" kcal" />
        <MacroBar label="Protein" value={selectedMacros.protein} goal={goals.protein} />
        <MacroBar label="Carbs" value={selectedMacros.carbs} goal={goals.carbs} />
        <MacroBar label="Fat" value={selectedMacros.fat} goal={goals.fat} />
      </Card>

      <Card>
        <View style={styles.goalHeader}>
          <Text style={text.section}>Muscle week</Text>
          <Chip label="Targets" onPress={onOpenSettings} />
        </View>
        <Text style={text.mute}>
          Distinct logged workouts this week. Color climbs with your Settings target.
        </Text>
        <MuscleMap hits={muscleHits} targets={muscleTargets} />
      </Card>

      <NutritionTrackCard
        title="Week nutrition"
        totals={weekTotals}
        averages={weekAvg}
        loggedDays={weekLogged.length}
        dayCount={week.length}
        goals={goals}
        proteinDays={weekProteinDays}
      />

      <NutritionTrackCard
        title={`Month nutrition · ${monthLabel()}`}
        totals={monthTotals}
        averages={monthAvg}
        loggedDays={monthLogged.length}
        dayCount={month.length}
        goals={goals}
        proteinDays={monthProteinDays}
      />

      <Text style={[text.mute, styles.credit]}>{ATTRIBUTION}</Text>
      <Text style={text.mute}>{FOOD_ATTRIBUTION}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  stats: {
    flexDirection: 'row',
    gap: 10,
  },
  stat: {
    flex: 1,
    gap: 2,
  },
  goalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  dots: {
    flexDirection: 'row',
    gap: 4,
    marginVertical: 4,
  },
  dotCol: {
    flex: 1,
    alignItems: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    backgroundColor: colors.line,
  },
  dotTrain: {
    backgroundColor: colors.accent,
  },
  dotMeal: {
    backgroundColor: colors.warn,
  },
  dotProtein: {
    backgroundColor: colors.success,
  },
  dotSelected: {
    borderWidth: 2,
    borderColor: colors.ink,
  },
  credit: {
    marginTop: 16,
  },
});
