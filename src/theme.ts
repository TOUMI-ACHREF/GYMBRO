import { StyleSheet } from 'react-native';

export const colors = {
  bg: '#0C0C0B',
  surface: '#161614',
  inset: '#10100E',
  line: '#2A2A26',
  ink: '#F4F1EA',
  mute: '#8E8B83',
  accent: '#E2F56B',
  danger: '#F0A394',
  success: '#8FDB9A',
  warn: '#E8C56B',
};

export const text = StyleSheet.create({
  mark: {
    color: colors.mute,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 2.4,
  },
  title: {
    color: colors.ink,
    fontSize: 32,
    fontWeight: '600',
    letterSpacing: -0.6,
  },
  body: {
    color: colors.ink,
    fontSize: 15,
    lineHeight: 21,
  },
  mute: {
    color: colors.mute,
    fontSize: 13,
    lineHeight: 18,
  },
  section: {
    color: colors.mute,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.3,
    textTransform: 'uppercase',
  },
  stat: {
    color: colors.ink,
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.4,
  },
});
