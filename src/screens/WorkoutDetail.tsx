import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { BODY_PARTS, EXERCISES, exerciseById, prettyLabel } from '../catalog';
import { ExerciseMedia } from '../components/ExerciseMedia';
import { FilterDropdown } from '../components/FilterDropdown';
import { Button, Card, Field, Header, Screen } from '../components/ui';
import { useGym } from '../store';
import { colors, text } from '../theme';

export function WorkoutDetail({
  id,
  onBack,
  onOpenExercise,
}: {
  id: string;
  onBack: () => void;
  onOpenExercise: (exerciseId: string) => void;
}) {
  const { templates, updateTemplate, deleteTemplate } = useGym();
  const workout = templates.find((item) => item.id === id);

  const [title, setTitle] = useState(workout?.title ?? '');
  const [exerciseIds, setExerciseIds] = useState(workout?.exerciseIds ?? []);
  const [query, setQuery] = useState('');
  const [bodyPart, setBodyPart] = useState('all');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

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

  if (!workout) {
    return (
      <Screen>
        <Pressable onPress={onBack}>
          <Text style={text.mute}>Back</Text>
        </Pressable>
        <Text style={text.body}>Workout not found.</Text>
      </Screen>
    );
  }

  function toggleExercise(exerciseId: string) {
    setError('');
    setSaved(false);
    setExerciseIds((current) =>
      current.includes(exerciseId)
        ? current.filter((item) => item !== exerciseId)
        : [...current, exerciseId],
    );
  }

  function save() {
    if (exerciseIds.length === 0) {
      setError('Keep at least one exercise.');
      return;
    }
    updateTemplate(id, {
      title: title.trim() || 'Workout',
      exerciseIds,
    });
    setError('');
    setSaved(true);
  }

  function confirmDelete() {
    Alert.alert('Delete workout?', 'Logged sessions stay. Only this saved workout is removed.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deleteTemplate(id);
          onBack();
        },
      },
    ]);
  }

  return (
    <Screen>
      <Pressable onPress={onBack} hitSlop={8}>
        <Text style={styles.back}>← Back</Text>
      </Pressable>
      <Header
        title="Edit workout"
        detail="Removing an exercise also drops it from logged sessions that used this workout."
      />

      <Field value={title} onChangeText={(value) => { setTitle(value); setSaved(false); }} placeholder="Workout name" />
      <Field
        value={query}
        onChangeText={setQuery}
        placeholder="Search exercises to add"
        autoCapitalize="none"
        autoCorrect={false}
      />

      <FilterDropdown label="Body part" value={bodyPart} options={partOptions} onChange={setBodyPart} />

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

      <Card>
        <Text style={text.section}>In this workout</Text>
        {exerciseIds.length === 0 ? <Text style={text.mute}>No exercises yet.</Text> : null}
        {exerciseIds.map((exerciseId) => (
          <View key={exerciseId} style={styles.line}>
            <Pressable style={styles.flex} onPress={() => onOpenExercise(exerciseId)}>
              <Text style={text.body}>{exerciseById(exerciseId)?.name ?? exerciseId}</Text>
              <Text style={text.mute}>Tap name for details</Text>
            </Pressable>
            <Pressable onPress={() => toggleExercise(exerciseId)} hitSlop={8}>
              <Text style={styles.remove}>Remove</Text>
            </Pressable>
          </View>
        ))}
      </Card>

      {error ? <Text style={styles.error}>{error}</Text> : null}
      {saved ? <Text style={styles.ok}>Workout updated.</Text> : null}

      <Button label="Save changes" onPress={save} disabled={exerciseIds.length === 0} />
      <Button label="Delete workout" tone="ghost" onPress={confirmDelete} />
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
    gap: 2,
  },
  remove: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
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
