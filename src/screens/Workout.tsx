import { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { BODY_PARTS, EXERCISES, exerciseById, prettyLabel } from '../catalog';
import { CollapseSection } from '../components/CollapseSection';
import { ExerciseMedia } from '../components/ExerciseMedia';
import { ExercisePickList } from '../components/ExercisePickList';
import { FilterDropdown } from '../components/FilterDropdown';
import { Button, Card, Field, Header, Screen } from '../components/ui';
import { useGym } from '../store';
import { colors, text } from '../theme';

const PAGE_SIZE = 12;

export function Workout({
  onOpenWorkout,
  onOpenExercises,
}: {
  onOpenWorkout: (id: string) => void;
  onOpenExercises: () => void;
}) {
  const { templates, addTemplate } = useGym();
  const [title, setTitle] = useState('');
  const [query, setQuery] = useState('');
  const [bodyPart, setBodyPart] = useState('all');
  const [exerciseIds, setExerciseIds] = useState<string[]>([]);
  const [error, setError] = useState('');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const partOptions = useMemo(
    () => [
      { value: 'all', label: 'All body parts' },
      ...BODY_PARTS.map((part) => ({ value: part, label: prettyLabel(part) })),
    ],
    [],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return EXERCISES.filter((exercise) => {
      const partOk = bodyPart === 'all' || exercise.bodyPart === bodyPart;
      const queryOk =
        needle.length === 0 ||
        exercise.name.toLowerCase().includes(needle) ||
        exercise.id.includes(needle);
      return partOk && queryOk;
    });
  }, [query, bodyPart]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [query, bodyPart]);

  const matches = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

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
    <Screen tabBar>
      <Header
        title="Workout"
        detail="Saved plans first. Build a new one when you need it."
      />

      <CollapseSection title="Saved workouts" count={templates.length} defaultOpen>
        {templates.length === 0 ? (
          <Text style={text.mute}>No workouts yet — create one below.</Text>
        ) : null}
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
      </CollapseSection>

      <CollapseSection
        title="Create workout"
        count={exerciseIds.length || undefined}
        defaultOpen={templates.length === 0}
      >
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

        <ExercisePickList
          exercises={matches}
          selectedIds={exerciseIds}
          onToggle={toggleExercise}
        />
        {hasMore ? (
          <Pressable onPress={() => setVisibleCount((count) => count + PAGE_SIZE)} hitSlop={8}>
            <Text style={styles.loadMore}>Load more</Text>
          </Pressable>
        ) : null}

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
      </CollapseSection>

      <Card style={styles.catalogCard}>
        <Text style={text.section}>Exercise catalog</Text>
        <Text style={text.mute}>Browse every movement, form cues, and muscle tags.</Text>
        <Button label="Workout set" onPress={onOpenExercises} />
      </Card>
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
  loadMore: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '700',
    textAlign: 'center',
    paddingVertical: 6,
  },
  catalogCard: {
    marginTop: 4,
    gap: 10,
  },
});
