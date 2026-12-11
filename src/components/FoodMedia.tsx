import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors } from '../theme';
import type { Food } from '../types';

export function FoodMedia({
  food,
  style,
  size = 'md',
}: {
  food?: Food | null;
  style?: StyleProp<ViewStyle>;
  size?: 'sm' | 'md' | 'lg';
}) {
  const emojiSize = size === 'sm' ? 28 : size === 'lg' ? 56 : 40;

  return (
    <View style={[styles.frame, style]}>
      <Text style={[styles.emoji, { fontSize: emojiSize }]}>{food?.emoji || '🍽️'}</Text>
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    textAlign: 'center',
  },
});
