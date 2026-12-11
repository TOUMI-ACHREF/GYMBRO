import { useMemo, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { BODY_PARTS, EXERCISES, exerciseById, prettyLabel } from '../catalog';
import { ExercisePickList } from '../components/ExercisePickList';
import { FilterDropdown } from '../components/FilterDropdown';
import { BackButton, Button, Card, Field, Header, Screen } from '../components/ui';
import { useGym } from '../store';
import { colors, text } from '../theme';

const PICK_LIMIT = 12;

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
    }).slice(0, PICK_LIMIT);
  }, [query, bodyPart]);

  if (!workout) {
    return (
      <Screen>
        <BackButton onPress={onBack} />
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
      <BackButton onPress={onBack} />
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

      <ExercisePickList
        exercises={matches}
        selectedIds={exerciseIds}
        onToggle={toggleExercise}
      />
      <Text style={text.mute}>Showing up to {PICK_LIMIT} matches — refine search for more.</Text>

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
