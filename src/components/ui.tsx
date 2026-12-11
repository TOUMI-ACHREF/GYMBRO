import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { stackScreenBottomPadding, tabScreenBottomPadding } from '../layout';
import { colors, text } from '../theme';

export function Screen({
  children,
  scroll = true,
  tabBar = false,
}: {
  children: ReactNode;
  scroll?: boolean;
  /** Leave room for the floating tab bar on main tabs. */
  tabBar?: boolean;
}) {
  const insets = useSafeAreaInsets();
  const paddingTop = Math.max(insets.top, 0) + 12;
  const paddingBottom = tabBar
    ? tabScreenBottomPadding(insets.bottom)
    : stackScreenBottomPadding(insets.bottom);

  if (!scroll) {
    return (
      <View style={[styles.screen, { paddingTop, paddingHorizontal: 20, paddingBottom }]}>
        {children}
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop, paddingBottom },
        ]}
      >
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function Header({
  eyebrow,
  title,
  detail,
  right,
}: {
  eyebrow?: string;
  title: string;
  detail?: string;
  right?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.headerMain}>
        {eyebrow ? <Text style={text.mark}>{eyebrow}</Text> : null}
        <Text style={text.title}>{title}</Text>
        {detail ? <Text style={[text.mute, styles.detail]}>{detail}</Text> : null}
      </View>
      {right}
    </View>
  );
}

export function Card({
  children,
  style,
  onPress,
}: {
  children: ReactNode;
  style?: ViewStyle;
  onPress?: () => void;
}) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={[styles.card, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Field(props: TextInputProps) {
  return (
    <TextInput
      placeholderTextColor={colors.mute}
      {...props}
      style={[styles.field, props.style]}
    />
  );
}

export function Button({
  label,
  onPress,
  disabled,
  tone = 'accent',
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'accent' | 'ghost';
}) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[
        styles.button,
        tone === 'ghost' && styles.ghostButton,
        disabled && styles.disabled,
      ]}
    >
      <Text style={[styles.buttonLabel, tone === 'ghost' && styles.ghostLabel]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, selected && styles.chipOn]}>
      <Text style={[styles.chipLabel, selected && styles.chipLabelOn]}>{label}</Text>
    </Pressable>
  );
}

/** Uniform top-left back control for stack screens. */
export function BackButton({
  onPress,
  label = 'Back',
}: {
  onPress: () => void;
  label?: string;
}) {
  return (
    <Pressable onPress={onPress} hitSlop={8} style={styles.backButton}>
      <Text style={styles.backButtonLabel}>← {label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 20,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 8,
  },
  headerMain: {
    flex: 1,
    gap: 6,
  },
  detail: {
    marginTop: 2,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 14,
    gap: 8,
  },
  field: {
    backgroundColor: colors.inset,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: colors.ink,
    fontSize: 15,
  },
  button: {
    backgroundColor: colors.accent,
    borderRadius: 12,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
  },
  ghostButton: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  buttonLabel: {
    color: '#14140C',
    fontSize: 15,
    fontWeight: '600',
  },
  ghostLabel: {
    color: colors.ink,
  },
  disabled: {
    opacity: 0.35,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chipOn: {
    backgroundColor: colors.accent,
    borderColor: colors.accent,
  },
  chipLabel: {
    color: colors.ink,
    fontSize: 13,
  },
  chipLabelOn: {
    color: '#14140C',
    fontWeight: '600',
  },
  backButton: {
    alignSelf: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    minHeight: 40,
    paddingHorizontal: 14,
    paddingVertical: 8,
    justifyContent: 'center',
    marginBottom: 4,
  },
  backButtonLabel: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '600',
  },
});
