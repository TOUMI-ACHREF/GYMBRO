import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import {
  HEAT_COLORS,
  MUSCLE_LABELS,
  type MuscleRegionId,
  type MuscleTarget,
  muscleHeat,
} from '../muscles';
import { colors, text } from '../theme';
import BackMuscleMap from './muscles/BackMuscleMap';
import FrontMuscleMap from './muscles/FrontMuscleMap';
import { SVG_MUSCLE_TO_REGION } from './muscles/svgIds';

type Props = {
  hits: Record<MuscleRegionId, number>;
  targets: Record<MuscleRegionId, MuscleTarget>;
};

const IDLE = HEAT_COLORS.idle;

function buildSvgFills(
  hits: Props['hits'],
  targets: Props['targets'],
): Partial<Record<string, string>> {
  const fills: Partial<Record<string, string>> = {};
  for (const [svgId, region] of Object.entries(SVG_MUSCLE_TO_REGION)) {
    fills[svgId] = HEAT_COLORS[muscleHeat(hits[region] ?? 0, targets[region] ?? 2)];
  }
  return fills;
}

export function MuscleMap({ hits, targets }: Props) {
  const fills = useMemo(() => buildSvgFills(hits, targets), [hits, targets]);

  const active = (Object.keys(hits) as MuscleRegionId[])
    .filter((id) => (hits[id] ?? 0) > 0)
    .sort((a, b) => (hits[b] ?? 0) - (hits[a] ?? 0))
    .slice(0, 6);

  return (
    <View style={styles.wrap}>
      <View style={styles.bodies}>
        <View style={styles.figure}>
          <Text style={styles.caption}>Front</Text>
          <View style={styles.svgBox}>
            <FrontMuscleMap fills={fills} idleColor={IDLE} />
          </View>
        </View>
        <View style={styles.figure}>
          <Text style={styles.caption}>Back</Text>
          <View style={styles.svgBox}>
            <BackMuscleMap fills={fills} idleColor={IDLE} />
          </View>
        </View>
      </View>

      <View style={styles.legend}>
        <LegendDot color={HEAT_COLORS.yellow} label="Start" />
        <LegendDot color={HEAT_COLORS.orange} label="Progress" />
        <LegendDot color={HEAT_COLORS.green} label="Target" />
        <LegendDot color={HEAT_COLORS.idle} label="Rest" />
      </View>

      {active.length > 0 ? (
        <View style={styles.chips}>
          {active.map((id) => (
            <Text key={id} style={styles.chip}>
              {MUSCLE_LABELS[id]} {hits[id]}/{targets[id]}
            </Text>
          ))}
        </View>
      ) : (
        <Text style={text.mute}>No muscles logged this week yet.</Text>
      )}
    </View>
  );
}

function LegendDot({ color, label }: { color: string; label: string }) {
  return (
    <View style={styles.legendItem}>
      <View style={[styles.swatch, { backgroundColor: color }]} />
      <Text style={styles.legendText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 12,
  },
  bodies: {
    flexDirection: 'row',
    gap: 10,
  },
  figure: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  caption: {
    ...text.mute,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  svgBox: {
    width: '100%',
    aspectRatio: 480 / 806,
    backgroundColor: '#000',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: 'hidden',
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  swatch: {
    width: 10,
    height: 10,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
  },
  legendText: {
    ...text.mute,
    fontSize: 12,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    color: colors.ink,
    fontSize: 12,
    backgroundColor: colors.inset,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
});
