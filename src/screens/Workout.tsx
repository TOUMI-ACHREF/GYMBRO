import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BODY_PARTS, EXERCISES, exerciseById, prettyLabel } from '../catalog';
import { ExerciseMedia } from '../components/ExerciseMedia';
import { FilterDropdown } from '../components/FilterDropdown';
import { Button, Card, Field, Header, Screen } from '../components/ui';
import { useGym } from '../store';
import { colors, text } from '../theme';

export function Workout({ onOpenWorkout }: { onOpenWorkout: (id: string) => void }) {
  const { templates, addTemplate } = useGym();
  const [title, setTitle] = useState('');
  const [query, setQuery] = useState('');
  const [bodyPart, setBodyPart] = useState('all');
  const [exerciseIds, setExerciseIds] = useState<string[]>([]);
  const [error, setError] = useState('');

  const partOptions = useMemo(
    () => [
      { value: 'all', label: 'All body parts' },
      ...BODY_PARTS.map((part) => ({ value: part, label: prettyLabel(part) })),
    ],
    [],
  );

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return EXERCISES.filter((exercise) => {
      const partOk = bodyPart === 'all' || exercise.bodyPart === bodyPart;
      const queryOk =
        needle.length === 0 ||
        exercise.name.toLowerCase().includes(needle) ||
        exercise.id.includes(needle);
      return partOk && queryOk;
    }).slice(0, 24);
  }, [query, bodyPart]);

  function toggleExercise(exerciseId: string) {
    setError('');
    setExerciseIds((current) =>
      current.includes(exerciseId)
        ? current.filter((id) => id !== exerciseId)
        : [...current, exerciseId],
    );
  }

  function save() {
    if (exerciseIds.length === 0) {
      setError('Add at least one exercise.');
      return;
    }
    const created = addTemplate({ title, exerciseIds });
    setTitle('');
    setExerciseIds([]);
    setQuery('');
    setError('');
    onOpenWorkout(created.id);
  }

  return (
    <Screen>
      <Header
        title="Workout"
        detail="Save exercise lists only. Sets, reps and kg are filled when you log a day."
      />

      <Field value={title} onChangeText={setTitle} placeholder="Workout name" />
      <Field
        value={query}
        onChangeText={setQuery}
        placeholder="Search exercises to add"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <FilterDropdown
        label="Body part"
        value={bodyPart}
        options={partOptions}
        onChange={setBodyPart}
      />

      <View style={styles.rail}>
        {matches.map((exercise) => {
          const selected = exerciseIds.includes(exercise.id);
          return (
            <Pressable
              key={exercise.id}
              style={[styles.pick, selected && styles.pickOn]}
              onPress={() => toggleExercise(exercise.id)}
            >
              <ExerciseMedia exercise={exercise} style={styles.pickImage} />
              <Text style={styles.pickName} numberOfLines={2}>
                {exercise.name}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {exerciseIds.length > 0 ? (
        <Card>
          <Text style={text.section}>In this workout</Text>
          {exerciseIds.map((exerciseId) => (
            <View key={exerciseId} style={styles.line}>
              <Text style={[text.body, styles.flex]}>
                {exerciseById(exerciseId)?.name ?? exerciseId}
              </Text>
              <Pressable onPress={() => toggleExercise(exerciseId)} hitSlop={8}>
                <Text style={text.mute}>Remove</Text>
              </Pressable>
            </View>
          ))}
        </Card>
      ) : null}

      {error ? <Text style={styles.error}>{error}</Text> : null}
      <Button label="Save workout" onPress={save} disabled={exerciseIds.length === 0} />

      <Text style={[text.section, styles.gap]}>Saved workouts</Text>
      {templates.length === 0 ? <Text style={text.mute}>No workouts yet.</Text> : null}
      {templates.map((template) => {
        const first = exerciseById(template.exerciseIds[0]);
        return (
          <Card key={template.id} onPress={() => onOpenWorkout(template.id)}>
            <View style={styles.cardRow}>
              <ExerciseMedia exercise={first} style={styles.cardImage} />
              <View style={styles.flex}>
                <Text style={text.body}>{template.title}</Text>
                <Text style={text.mute}>
                  {template.exerciseIds.length} exercises · tap to edit
                </Text>
              </View>
            </View>
          </Card>
        );
      })}
    </Screen>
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
    padding: 6,
    gap: 4,
  },
  pickOn: {
    borderColor: colors.accent,
  },
  pickImage: {
    width: '100%',
  },
  pickName: {
    ...text.mute,
    fontSize: 11,
    minHeight: 28,
    color: colors.ink,
  },
  line: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  flex: {
    flex: 1,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  cardImage: {
    width: 64,
    height: 64,
    aspectRatio: undefined,
  },
  error: {
    color: colors.danger,
    fontSize: 13,
  },
  gap: {
    marginTop: 12,
  },
});
