import { Pressable, StyleSheet, Text, View } from 'react-native';

import { exerciseById, prettyLabel } from '../catalog';
import { ExerciseMedia } from '../components/ExerciseMedia';
import { Header, Screen } from '../components/ui';
import { colors, text } from '../theme';

export function ExerciseDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const exercise = exerciseById(id);

  if (!exercise) {
    return (
      <Screen>
        <Pressable onPress={onBack}>
          <Text style={text.mute}>Back</Text>
        </Pressable>
        <Text style={text.body}>Exercise not found.</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Pressable onPress={onBack} hitSlop={8}>
        <Text style={styles.back}>← Back</Text>
      </Pressable>
      <Header title={exercise.name} detail={[exercise.equipment, exercise.difficulty].filter(Boolean).map((v) => prettyLabel(String(v))).join(' · ')} />

      <View style={styles.mediaRow}>
        <ExerciseMedia exercise={exercise} prefer="start" style={styles.media} />
        {exercise.images.peak ? <ExerciseMedia exercise={exercise} prefer="peak" style={styles.media} /> : null}
      </View>

      {exercise.description ? <Text style={text.body}>{exercise.description}</Text> : null}

      <Text style={text.section}>Muscles</Text>
      <Text style={text.mute}>
        Primary: {exercise.primaryMuscles.map(prettyLabel).join(', ') || '—'}
      </Text>
      <Text style={text.mute}>
        Secondary: {exercise.secondaryMuscles.map(prettyLabel).join(', ') || '—'}
      </Text>

      {exercise.instructions.length > 0 ? (
        <>
          <Text style={[text.section, styles.gap]}>Instructions</Text>
          {exercise.instructions.map((step, index) => (
            <Text key={step} style={text.body}>
              {index + 1}. {step}
            </Text>
          ))}
        </>
      ) : null}

      {exercise.tips.length > 0 ? (
        <>
          <Text style={[text.section, styles.gap]}>Tips</Text>
          {exercise.tips.map((tip) => (
            <Text key={tip} style={text.mute}>
              • {tip}
            </Text>
          ))}
        </>
      ) : null}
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
  mediaRow: {
    flexDirection: 'row',
    gap: 10,
  },
  media: {
    flex: 1,
  },
  gap: {
    marginTop: 8,
  },
});
