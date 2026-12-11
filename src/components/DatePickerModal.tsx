import { useEffect, useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import {
  dateKey,
  monthLabel,
  parseKey,
  todayKey,
  WEEKDAY_OPTIONS,
  type WeekStartsOn,
} from '../format';
import { colors, text } from '../theme';

type Props = {
  visible: boolean;
  value: string;
  weekStartsOn?: WeekStartsOn;
  onSelect: (date: string) => void;
  onClose: () => void;
};

export function DatePickerModal({
  visible,
  value,
  weekStartsOn = 1,
  onSelect,
  onClose,
}: Props) {
  const selected = parseKey(value);
  const [cursor, setCursor] = useState(
    () => new Date(selected.getFullYear(), selected.getMonth(), 1),
  );

  useEffect(() => {
    if (!visible) return;
    const next = parseKey(value);
    setCursor(new Date(next.getFullYear(), next.getMonth(), 1));
  }, [visible, value]);

  const weekdayLabels = useMemo(() => {
    const labels = WEEKDAY_OPTIONS.map((day) => day.label);
    return [...labels.slice(weekStartsOn), ...labels.slice(0, weekStartsOn)];
  }, [weekStartsOn]);

  const cells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const first = new Date(year, month, 1);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const startPad = (first.getDay() - weekStartsOn + 7) % 7;
    const items: (string | null)[] = Array.from({ length: startPad }, () => null);
    for (let day = 1; day <= daysInMonth; day += 1) {
      items.push(dateKey(new Date(year, month, day)));
    }
    while (items.length % 7 !== 0) items.push(null);
    return items;
  }, [cursor, weekStartsOn]);

  function shiftMonth(delta: number) {
    setCursor((current) => new Date(current.getFullYear(), current.getMonth() + delta, 1));
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={(event) => event.stopPropagation()}>
          <Text style={text.section}>Pick a date</Text>
          <View style={styles.monthRow}>
            <Pressable onPress={() => shiftMonth(-1)} style={styles.nav} hitSlop={8}>
              <Text style={styles.navLabel}>‹</Text>
            </Pressable>
            <Text style={styles.month}>{monthLabel(cursor)}</Text>
            <Pressable onPress={() => shiftMonth(1)} style={styles.nav} hitSlop={8}>
              <Text style={styles.navLabel}>›</Text>
            </Pressable>
          </View>

          <View style={styles.weekRow}>
            {weekdayLabels.map((label) => (
              <Text key={label} style={styles.weekday}>
                {label}
              </Text>
            ))}
          </View>

          <View style={styles.grid}>
            {cells.map((key, index) => {
              if (!key) return <View key={`empty-${index}`} style={styles.cell} />;
              const isSelected = key === value;
              const isToday = key === todayKey();
              return (
                <Pressable
                  key={key}
                  style={[styles.cell, styles.day, isSelected && styles.dayOn, isToday && !isSelected && styles.dayToday]}
                  onPress={() => {
                    onSelect(key);
                    onClose();
                  }}
                >
                  <Text style={[styles.dayLabel, isSelected && styles.dayLabelOn]}>
                    {Number(key.slice(-2))}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            onPress={() => {
              onSelect(todayKey());
              onClose();
            }}
          >
            <Text style={styles.todayLink}>Jump to today</Text>
          </Pressable>
          <Pressable onPress={onClose}>
            <Text style={styles.close}>Close</Text>
          </Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    padding: 20,
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 16,
    gap: 12,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nav: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navLabel: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '600',
  },
  month: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '600',
  },
  weekRow: {
    flexDirection: 'row',
  },
  weekday: {
    ...text.mute,
    flex: 1,
    textAlign: 'center',
    fontSize: 11,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  day: {
    borderRadius: 12,
  },
  dayOn: {
    backgroundColor: colors.accent,
  },
  dayToday: {
    borderWidth: 1,
    borderColor: colors.accent,
  },
  dayLabel: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '600',
  },
  dayLabelOn: {
    color: '#14140C',
  },
  todayLink: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  close: {
    ...text.mute,
    textAlign: 'center',
  },
});
