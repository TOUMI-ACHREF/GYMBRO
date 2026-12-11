import { StyleSheet, Text, View } from 'react-native';

import { goalRatio, goalStatus } from '../nutrition';
import { colors, text } from '../theme';

export function MacroBar({
  label,
  value,
  goal,
  unit = 'g',
}: {
  label: string;
  value: number;
  goal: number;
  unit?: string;
}) {
  const status = goalStatus(value, goal);
  const pct = Math.round(Math.min(goalRatio(value, goal), 1) * 100);
  const tone =
    status === 'hit' ? colors.success : status === 'close' ? colors.warn : colors.danger;

  return (
    <View style={styles.wrap}>
      <View style={styles.row}>
        <Text style={text.body}>{label}</Text>
        <Text style={[text.mute, { color: tone }]}>
          {Math.round(value)}/{goal}
          {unit}
        </Text>
      </View>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: tone }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 6,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: colors.inset,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
});
