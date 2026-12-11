import { Pressable, StyleSheet, Text, View } from 'react-native';

import { exerciseById } from '../catalog';
import { colors, text } from '../theme';
import { ExerciseMedia } from './ExerciseMedia';
import { Field } from './ui';

export type GridBlock = {
  exerciseId: string;
  sets?: number;
  reps?: number;
  load?: number;
};

type DraftFields = {
  sets: string;
  reps: string;
  load: string;
};

export function ExerciseGrid({
  exerciseIds,
  onPressExercise,
  editable,
  drafts,
  onChangeDraft,
}: {
  exerciseIds: string[];
  onPressExercise?: (exerciseId: string) => void;
  editable?: boolean;
  drafts?: Record<string, DraftFields>;
  onChangeDraft?: (exerciseId: string, patch: Partial<DraftFields>) => void;
}) {
  const rows: string[][] = [];
  for (let index = 0; index < exerciseIds.length; index += 2) {
    rows.push(exerciseIds.slice(index, index + 2));
  }

  return (
    <View style={styles.list}>
      {rows.map((row, rowIndex) => (
        <View key={`row-${rowIndex}`} style={styles.row}>
          {row.map((exerciseId) => {
            const exercise = exerciseById(exerciseId);
            const draft = drafts?.[exerciseId];
            return (
              <View key={exerciseId} style={styles.tile}>
                <Pressable
                  disabled={!onPressExercise}
                  onPress={() => onPressExercise?.(exerciseId)}
                  style={styles.press}
                >
                  <ExerciseMedia exercise={exercise} style={styles.image} />
                  <Text style={styles.name} numberOfLines={2}>
                    {exercise?.name ?? exerciseId}
                  </Text>
                </Pressable>
                {editable && draft && onChangeDraft ? (
                  <View style={styles.metrics}>
                    <View style={styles.metric}>
                      <Text style={text.mute}>Sets</Text>
                      <Field
                        value={draft.sets}
                        onChangeText={(sets) => onChangeDraft(exerciseId, { sets })}
                        keyboardType="number-pad"
                      />
                    </View>
                    <View style={styles.metric}>
                      <Text style={text.mute}>Reps</Text>
                      <Field
                        value={draft.reps}
                        onChangeText={(reps) => onChangeDraft(exerciseId, { reps })}
                        keyboardType="number-pad"
                      />
                    </View>
                    <View style={styles.metric}>
                      <Text style={text.mute}>Kg</Text>
                      <Field
                        value={draft.load}
                        onChangeText={(load) => onChangeDraft(exerciseId, { load })}
                        keyboardType="decimal-pad"
                      />
                    </View>
                  </View>
                ) : null}
              </View>
            );
          })}
          {row.length === 1 ? <View style={styles.spacer} /> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  tile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 10,
    gap: 8,
  },
  press: {
    gap: 6,
  },
  spacer: {
    flex: 1,
  },
  image: {
    width: '100%',
  },
  name: {
    ...text.body,
    fontSize: 14,
    minHeight: 40,
  },
  metrics: {
    gap: 6,
  },
  metric: {
    gap: 4,
  },
});
