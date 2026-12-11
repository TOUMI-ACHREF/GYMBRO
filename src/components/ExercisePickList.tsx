import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Exercise } from '../types';
import { colors, text } from '../theme';
import { ExerciseMedia } from './ExerciseMedia';

/** Compact picker for use inside parent ScrollViews (no nested VirtualizedList). */
export function ExercisePickList({
  exercises,
  selectedIds,
  onToggle,
}: {
  exercises: Exercise[];
  selectedIds: string[];
  onToggle: (exerciseId: string) => void;
}) {
  const selected = new Set(selectedIds);

  if (exercises.length === 0) {
    return <Text style={text.mute}>No matches.</Text>;
  }

  return (
    <View style={styles.rail}>
      {exercises.map((exercise) => {
        const on = selected.has(exercise.id);
        return (
          <Pressable
            key={exercise.id}
            style={[styles.pick, on && styles.pickOn]}
            onPress={() => onToggle(exercise.id)}
          >
            <ExerciseMedia exercise={exercise} style={styles.image} />
            <Text style={styles.name} numberOfLines={2}>
              {exercise.name}
            </Text>
          </Pressable>
        );
      })}
    </View>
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
  image: {
    width: '100%',
  },
  name: {
    ...text.mute,
    fontSize: 11,
    minHeight: 28,
    color: colors.ink,
  },
});
