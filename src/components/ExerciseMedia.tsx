import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { exerciseImage } from '../lib/exerciseImages';
import { colors } from '../theme';
import type { Exercise } from '../types';

export function ExerciseMedia({
  exercise,
  style,
}: {
  exercise?: Exercise | null;
  style?: StyleProp<ViewStyle>;
}) {
  const source = exerciseImage(exercise?.images.start);

  return (
    <View style={[styles.frame, style]}>
      {source ? (
        <Image
          source={source}
          style={styles.image}
          resizeMode="contain"
          fadeDuration={0}
        />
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
