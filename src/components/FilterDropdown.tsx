import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { colors, text } from '../theme';

export type FilterOption = {
  value: string;
  label: string;
};

export function FilterDropdown({
  label,
  value,
  options,
  onChange,
  style,
}: {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  style?: ViewStyle;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value)?.label ?? value;

  return (
    <View style={[styles.wrap, style]}>
      <Pressable
        style={[styles.trigger, open && styles.triggerOn]}
        onPress={() => setOpen((current) => !current)}
      >
        <View style={styles.triggerText}>
          <Text style={text.mute}>{label}</Text>
          <Text style={text.body} numberOfLines={1}>
            {selected}
          </Text>
        </View>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.mute} />
      </Pressable>
      {open ? (
        <View style={styles.menu}>
          <ScrollView
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
            style={styles.menuScroll}
          >
            {options.map((option) => {
              const active = option.value === value;
              return (
                <Pressable
                  key={option.value}
                  style={[styles.item, active && styles.itemOn]}
                  onPress={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                >
                  <Text style={[styles.itemLabel, active && styles.itemLabelOn]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    alignSelf: 'stretch',
    zIndex: 5,
  },
  trigger: {
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  triggerOn: {
    borderColor: colors.accent,
  },
  triggerText: {
    flex: 1,
    gap: 2,
  },
  menu: {
    marginTop: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.inset,
    overflow: 'hidden',
  },
  menuScroll: {
    maxHeight: 220,
  },
  item: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  itemOn: {
    backgroundColor: colors.surface,
  },
  itemLabel: {
    color: colors.ink,
    fontSize: 14,
  },
  itemLabelOn: {
    color: colors.accent,
    fontWeight: '600',
  },
});
