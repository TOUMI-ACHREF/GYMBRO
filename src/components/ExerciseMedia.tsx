import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { exerciseImage } from '../lib/exerciseImages';
import { colors } from '../theme';
import type { Exercise } from '../types';

export function ExerciseMedia({
  exercise,
  prefer = 'start',
  style,
}: {
  exercise?: Exercise | null;
  prefer?: 'start' | 'peak';
  style?: StyleProp<ViewStyle>;
}) {
  const file =
    prefer === 'peak'
      ? exercise?.images.peak || exercise?.images.start
      : exercise?.images.start || exercise?.images.peak;
  const source = exerciseImage(file);

  return (
    <View style={[styles.frame, style]}>
      {source ? (
        <Image source={source} style={styles.image} resizeMode="contain" />
      ) : (
        <View style={styles.empty} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    backgroundColor: colors.inset,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
    aspectRatio: 1,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  empty: {
    flex: 1,
    backgroundColor: colors.inset,
  },
});
