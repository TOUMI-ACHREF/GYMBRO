import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Card, Chip, Field, Header, Screen } from '../components/ui';
import { EXERCISES, exerciseById } from '../data';
import { formatBlock, formatDay } from '../format';
import { useGym } from '../store';
import { colors, text } from '../theme';
import type { Muscle } from '../types';

type Draft = {
  exerciseId: string;
  sets: string;
  reps: string;
  load: string;
};

const GROUPS: Muscle[] = ['Push', 'Pull', 'Legs', 'Core'];

export function Workout() {
  const { workouts, addWorkout } = useGym();
  const [title, setTitle] = useState('');
  const [blocks, setBlocks] = useState<Draft[]>([]);
  const [error, setError] = useState('');

  function toggleExercise(exerciseId: string) {
    setError('');
    setBlocks((current) => {
      if (current.some((block) => block.exerciseId === exerciseId)) {
        return current.filter((block) => block.exerciseId !== exerciseId);
      }
      return [...current, { exerciseId, sets: '3', reps: '8', load: '0' }];
    });
  }

  function updateBlock(exerciseId: string, patch: Partial<Draft>) {
    setBlocks((current) =>
      current.map((block) => (block.exerciseId === exerciseId ? { ...block, ...patch } : block)),
    );
  }

  function save() {
    if (blocks.length === 0) {
      setError('Pick at least one exercise.');
      return;
    }

    const parsed = blocks.map((block) => ({
      exerciseId: block.exerciseId,
      sets: Number(block.sets),
      reps: Number(block.reps),
      load: Number(block.load),
    }));

    const invalid = blocks.some((block, index) => {
      const value = parsed[index];
      return (
        block.sets.trim() === '' ||
        block.reps.trim() === '' ||
        block.load.trim() === '' ||
        !Number.isInteger(value.sets) ||
        value.sets < 1 ||
        !Number.isInteger(value.reps) ||
        value.reps < 1 ||
        !Number.isFinite(value.load) ||
        value.load < 0
      );
    });

    if (invalid) {
      setError('Sets and reps need a whole number. Load can be 0.');
      return;
    }

    addWorkout({ title, blocks: parsed });
    setTitle('');
    setBlocks([]);
    setError('');
  }

  return (
    <Screen>
      <Header title="Workout" detail="Pick movements, set the work, save the session." />

      <Field value={title} onChangeText={setTitle} placeholder="Session name" />

      {GROUPS.map((group) => (
        <View key={group} style={styles.group}>
          <Text style={text.section}>{group}</Text>
          <View style={styles.chips}>
            {EXERCISES.filter((exercise) => exercise.muscle === group).map((exercise) => (
              <Chip
                key={exercise.id}
                label={exercise.name}
                selected={blocks.some((block) => block.exerciseId === exercise.id)}
                onPress={() => toggleExercise(exercise.id)}
              />
            ))}
          </View>
        </View>
      ))}

      {blocks.map((block) => (
        <Card key={block.exerciseId}>
          <View style={styles.row}>
            <Text style={text.body}>{exerciseById(block.exerciseId)?.name}</Text>
            <Pressable onPress={() => toggleExercise(block.exerciseId)} hitSlop={8}>
              <Text style={text.mute}>Remove</Text>
            </Pressable>
          </View>
          <View style={styles.metrics}>
            <Metric label="Sets" value={block.sets} onChangeText={(sets) => updateBlock(block.exerciseId, { sets })} />
            <Metric label="Reps" value={block.reps} onChangeText={(reps) => updateBlock(block.exerciseId, { reps })} />
            <Metric
              label="Kg"
              value={block.load}
              onChangeText={(load) => updateBlock(block.exerciseId, { load })}
              decimal
            />
          </View>
        </Card>
      ))}

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button label="Save session" onPress={save} disabled={blocks.length === 0} />

      <Text style={[text.section, styles.logged]}>Logged</Text>
      {workouts.length === 0 ? <Text style={text.mute}>No sessions yet.</Text> : null}
      {workouts.map((workout) => (
        <Card key={workout.id}>
          <View style={styles.row}>
            <Text style={text.body}>{workout.title}</Text>
            <Text style={text.mute}>{formatDay(workout.date)}</Text>
          </View>
          {workout.blocks.map((block) => (
            <Text key={block.exerciseId} style={text.mute}>
              {formatBlock(block, exerciseById(block.exerciseId)?.name ?? 'Exercise')}
            </Text>
          ))}
        </Card>
      ))}
    </Screen>
  );
}

function Metric({
  label,
  value,
  onChangeText,
  decimal,
}: {
  label: string;
  value: string;
  onChangeText: (value: string) => void;
  decimal?: boolean;
}) {
  return (
    <View style={styles.metric}>
      <Text style={text.mute}>{label}</Text>
      <Field value={value} onChangeText={onChangeText} keyboardType={decimal ? 'decimal-pad' : 'number-pad'} />
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 8,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  metrics: {
    flexDirection: 'row',
    gap: 8,
  },
  metric: {
    flex: 1,
    gap: 4,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
  },
  logged: {
    marginTop: 12,
  },
});
