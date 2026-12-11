import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { bmiLabel, bmiTone, calcBmi } from '../bmi';
import { Button, Card, Chip, Field, Header, Screen } from '../components/ui';
import { WEEKDAY_OPTIONS, type WeekStartsOn } from '../format';
import {
  MUSCLE_LABELS,
  MUSCLE_REGIONS,
  defaultMuscleTargets,
  type MuscleRegionId,
  type MuscleTarget,
  type MuscleTargets,
} from '../muscles';
import { useGym } from '../store';
import { colors, text } from '../theme';

export function Settings({ onBack }: { onBack: () => void }) {
  const {
    profile,
    setProfile,
    goals,
    setGoals,
    muscleTargets,
    setMuscleTargets,
    weekStartsOn,
    setWeekStartsOn,
    storageLabel,
  } = useGym();
  const [startDate, setStartDate] = useState(profile.startDate);
  const [heightCm, setHeightCm] = useState(String(profile.heightCm));
  const [weightKg, setWeightKg] = useState(String(profile.weightKg));
  const [kcal, setKcal] = useState(String(goals.kcal));
  const [protein, setProtein] = useState(String(goals.protein));
  const [carbs, setCarbs] = useState(String(goals.carbs));
  const [fat, setFat] = useState(String(goals.fat));
  const [targets, setTargets] = useState<MuscleTargets>(muscleTargets);
  const [weekStart, setWeekStart] = useState<WeekStartsOn>(weekStartsOn);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const previewBmi = useMemo(() => calcBmi(Number(weightKg), Number(heightCm)), [weightKg, heightCm]);
  const tone =
    previewBmi == null
      ? colors.mute
      : bmiTone(previewBmi) === 'success'
        ? colors.success
        : bmiTone(previewBmi) === 'warn'
          ? colors.warn
          : colors.danger;

  function setAllTargets(value: MuscleTarget) {
    setTargets(defaultMuscleTargets(value));
    setSaved(false);
  }

  function setOneTarget(id: MuscleRegionId, value: MuscleTarget) {
    setTargets((current) => ({ ...current, [id]: value }));
    setSaved(false);
  }

  function save() {
    const height = Number(heightCm);
    const weight = Number(weightKg);
    const nextGoals = {
      kcal: Number(kcal),
      protein: Number(protein),
      carbs: Number(carbs),
      fat: Number(fat),
    };

    if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate.trim())) {
      setError('Start date must be YYYY-MM-DD.');
      return;
    }
    if (!Number.isFinite(height) || height < 100 || height > 250) {
      setError('Height should be between 100 and 250 cm.');
      return;
    }
    if (!Number.isFinite(weight) || weight < 30 || weight > 300) {
      setError('Weight should be between 30 and 300 kg.');
      return;
    }
    if (Object.values(nextGoals).some((value) => !Number.isFinite(value) || value <= 0)) {
      setError('Daily goals need positive numbers.');
      return;
    }

    setProfile({
      startDate: startDate.trim(),
      heightCm: Math.round(height * 10) / 10,
      weightKg: Math.round(weight * 10) / 10,
    });
    setGoals(nextGoals);
    setMuscleTargets(targets);
    setWeekStartsOn(weekStart);
    setError('');
    setSaved(true);
  }

  return (
    <Screen>
      <Pressable onPress={onBack} hitSlop={8}>
        <Text style={styles.back}>← Back</Text>
      </Pressable>
      <Header title="Settings" detail="Profile, goals, and local storage." />

      <Card>
        <Text style={text.section}>Tracking start</Text>
        <Text style={text.mute}>First day of your journey (YYYY-MM-DD).</Text>
        <Field value={startDate} onChangeText={setStartDate} placeholder="2026-01-01" autoCapitalize="none" />
      </Card>

      <Card>
        <Text style={text.section}>Week starts on</Text>
        <Text style={text.mute}>
          Calendar, weekly stats, and muscle progress all start from this weekday.
        </Text>
        <View style={styles.chips}>
          {WEEKDAY_OPTIONS.map((day) => (
            <Chip
              key={day.value}
              label={day.label}
              selected={weekStart === day.value}
              onPress={() => {
                setWeekStart(day.value);
                setSaved(false);
              }}
            />
          ))}
        </View>
      </Card>

      <Card>
        <Text style={text.section}>Body metrics</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={text.mute}>Height (cm)</Text>
            <Field value={heightCm} onChangeText={setHeightCm} keyboardType="decimal-pad" />
          </View>
          <View style={styles.half}>
            <Text style={text.mute}>Weight (kg)</Text>
            <Field value={weightKg} onChangeText={setWeightKg} keyboardType="decimal-pad" />
          </View>
        </View>
        <Text style={[text.body, { color: tone }]}>
          BMI {previewBmi ?? '—'}
          {previewBmi != null ? ` · ${bmiLabel(previewBmi)}` : ''}
        </Text>
      </Card>

      <Card>
        <Text style={text.section}>Daily goals</Text>
        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={text.mute}>kcal</Text>
            <Field value={kcal} onChangeText={setKcal} keyboardType="number-pad" />
          </View>
          <View style={styles.half}>
            <Text style={text.mute}>Protein (g)</Text>
            <Field value={protein} onChangeText={setProtein} keyboardType="number-pad" />
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={text.mute}>Carbs (g)</Text>
            <Field value={carbs} onChangeText={setCarbs} keyboardType="number-pad" />
          </View>
          <View style={styles.half}>
            <Text style={text.mute}>Fat (g)</Text>
            <Field value={fat} onChangeText={setFat} keyboardType="number-pad" />
          </View>
        </View>
      </Card>

      <Card>
        <Text style={text.section}>Weekly muscle hits</Text>
        <Text style={text.mute}>
          How many separate logged workouts should hit each muscle each week. Colors on Generals:
          yellow → orange → green as you climb to the target.
        </Text>
        <View style={styles.chips}>
          <Chip label="All 1×" selected={false} onPress={() => setAllTargets(1)} />
          <Chip label="All 2×" selected={false} onPress={() => setAllTargets(2)} />
          <Chip label="All 3×" selected={false} onPress={() => setAllTargets(3)} />
        </View>
        {MUSCLE_REGIONS.map((id) => (
          <View key={id} style={styles.muscleRow}>
            <Text style={styles.muscleLabel}>{MUSCLE_LABELS[id]}</Text>
            <View style={styles.targetChips}>
              {([1, 2, 3] as MuscleTarget[]).map((value) => (
                <Chip
                  key={value}
                  label={`${value}×`}
                  selected={targets[id] === value}
                  onPress={() => setOneTarget(id, value)}
                />
              ))}
            </View>
          </View>
        ))}
      </Card>

      <Card>
        <Text style={text.section}>Local storage</Text>
        <Text style={text.mute}>
          Data is saved on this phone in a GYMBRO folder and reloads every time you open the app.
        </Text>
        <Text style={text.mute}>File · {storageLabel}</Text>
      </Card>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {saved ? <Text style={styles.ok}>Settings saved.</Text> : null}
      <Button label="Save settings" onPress={save} />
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
    gap: 8,
  },
  half: {
    flex: 1,
    gap: 4,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  muscleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 2,
  },
  muscleLabel: {
    ...text.body,
    flex: 1,
    fontSize: 14,
  },
  targetChips: {
    flexDirection: 'row',
    gap: 6,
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
