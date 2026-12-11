import { StyleSheet, Text } from 'react-native';

import { exerciseById, prettyLabel } from '../catalog';
import { ExerciseMedia } from '../components/ExerciseMedia';
import { BackButton, Header, Screen } from '../components/ui';
import { text } from '../theme';

export function ExerciseDetail({ id, onBack }: { id: string; onBack: () => void }) {
  const exercise = exerciseById(id);

  if (!exercise) {
    return (
      <Screen>
        <BackButton onPress={onBack} />
        <Text style={text.body}>Exercise not found.</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <BackButton onPress={onBack} />
      <Header
        title={exercise.name}
        detail={[exercise.equipment, exercise.difficulty]
          .filter(Boolean)
          .map((value) => prettyLabel(String(value)))
          .join(' · ')}
      />

      <ExerciseMedia exercise={exercise} style={styles.media} />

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
  media: {
    width: '100%',
    maxWidth: 320,
    alignSelf: 'center',
  },
  gap: {
    marginTop: 8,
  },
});
