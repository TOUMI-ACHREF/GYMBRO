import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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
}: {
  label: string;
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((option) => option.value === value)?.label ?? value;

  return (
    <View style={styles.wrap}>
      <Pressable style={[styles.trigger, open && styles.triggerOn]} onPress={() => setOpen((v) => !v)}>
        <View style={styles.triggerText}>
          <Text style={text.mute}>{label}</Text>
          <Text style={text.body} numberOfLines={1}>
            {selected}
          </Text>
        </View>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={colors.mute} />
      </Pressable>
      {open ? (
        <ScrollView style={styles.menu} nestedScrollEnabled keyboardShouldPersistTaps="handled">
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
                <Text style={[styles.itemLabel, active && styles.itemLabelOn]}>{option.label}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    zIndex: 2,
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
    maxHeight: 180,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.inset,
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
