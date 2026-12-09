import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { Exercises } from './src/screens/Exercises';
import { Meals } from './src/screens/Meals';
import { Today } from './src/screens/Today';
import { Workout } from './src/screens/Workout';
import { GymProvider } from './src/store';
import { colors } from './src/theme';

type Tab = 'today' | 'exercises' | 'workout' | 'meals';

const TABS: { id: Tab; label: string }[] = [
  { id: 'today', label: 'Today' },
  { id: 'exercises', label: 'Exercises' },
  { id: 'workout', label: 'Workout' },
  { id: 'meals', label: 'Meals' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('today');

  return (
    <GymProvider>
      <View style={styles.root}>
        <View style={[styles.pane, tab !== 'today' && styles.hidden]}>
          <Today onOpenWorkout={() => setTab('workout')} onOpenMeals={() => setTab('meals')} />
        </View>
        <View style={[styles.pane, tab !== 'exercises' && styles.hidden]}>
          <Exercises />
        </View>
        <View style={[styles.pane, tab !== 'workout' && styles.hidden]}>
          <Workout />
        </View>
        <View style={[styles.pane, tab !== 'meals' && styles.hidden]}>
          <Meals />
        </View>

        <View style={styles.bar}>
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <Pressable key={item.id} style={styles.tab} onPress={() => setTab(item.id)}>
                <Text style={[styles.tabLabel, active && styles.tabLabelOn]}>{item.label}</Text>
              </Pressable>
            );
          })}
        </View>
        <StatusBar style="light" />
      </View>
    </GymProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  pane: {
    ...StyleSheet.absoluteFillObject,
  },
  hidden: {
    display: 'none',
  },
  bar: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: Platform.OS === 'ios' ? 28 : 14,
    height: 58,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    color: colors.mute,
    fontSize: 13,
    fontWeight: '500',
  },
  tabLabelOn: {
    color: colors.accent,
    fontWeight: '600',
  },
});
