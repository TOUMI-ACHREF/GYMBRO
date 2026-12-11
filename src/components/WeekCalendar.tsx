import { Pressable, StyleSheet, Text, View } from 'react-native';

import { todayKey, weekdayShort, weekKeys, type WeekStartsOn } from '../format';
import { colors, text } from '../theme';

export function WeekCalendar({
  selectedDate,
  filledDates,
  restDates,
  weekStartsOn = 1,
  onSelect,
}: {
  selectedDate: string;
  filledDates: Set<string> | string[];
  restDates?: Set<string> | string[];
  weekStartsOn?: WeekStartsOn;
  onSelect: (date: string) => void;
}) {
  const filled = filledDates instanceof Set ? filledDates : new Set(filledDates);
  const rests = restDates instanceof Set ? restDates : new Set(restDates ?? []);
  const days = weekKeys(new Date(), weekStartsOn);

  return (
    <View style={styles.row}>
      {days.map((key) => {
        const selected = key === selectedDate;
        const today = key === todayKey();
        const isFilled = filled.has(key);
        const isRest = rests.has(key);
        return (
          <Pressable
            key={key}
            onPress={() => onSelect(key)}
            style={[
              styles.day,
              isFilled && !isRest && !selected && styles.dayFilled,
              isRest && !selected && styles.dayRest,
              selected && styles.dayOn,
            ]}
          >
            <Text
              style={[
                styles.weekday,
                selected && styles.onInk,
                isFilled && !isRest && !selected && styles.filledInk,
                isRest && !selected && styles.restInk,
              ]}
            >
              {weekdayShort(key)}
            </Text>
            <Text
              style={[
                styles.date,
                selected && styles.onInk,
                isFilled && !isRest && !selected && styles.filledInk,
                isRest && !selected && styles.restInk,
                today && !selected && !isFilled && !isRest && styles.today,
              ]}
            >
              {Number(key.slice(-2))}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 6,
  },
  day: {
    flex: 1,
    alignItems: 'center',
    gap: 4,
    paddingVertical: 10,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.line,
  },
  dayFilled: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  dayRest: {
    backgroundColor: colors.surface,
    borderColor: colors.accent,
  },
  dayOn: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  weekday: {
    ...text.mute,
    fontSize: 11,
  },
  date: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '600',
  },
  today: {
    color: colors.accent,
  },
  onInk: {
    color: colors.bg,
  },
  filledInk: {
    color: '#14140C',
  },
  restInk: {
    color: colors.accent,
  },
});
