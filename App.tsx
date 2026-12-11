import { useState } from 'react';
import { Platform, Pressable, StatusBar as RNStatusBar, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { ExerciseDetail } from './src/screens/ExerciseDetail';
import { Exercises } from './src/screens/Exercises';
import { Generals } from './src/screens/Generals';
import { MealDetail } from './src/screens/MealDetail';
import { Meals } from './src/screens/Meals';
import { SessionDetail } from './src/screens/SessionDetail';
import { Settings } from './src/screens/Settings';
import { Today } from './src/screens/Today';
import { Workout } from './src/screens/Workout';
import { WorkoutDetail } from './src/screens/WorkoutDetail';
import { GymProvider } from './src/store';
import { colors } from './src/theme';
import type { TabId } from './src/types';

type Stack =
  | { name: 'tabs' }
  | { name: 'settings' }
  | { name: 'session'; id: string }
  | { name: 'workout'; id: string }
  | { name: 'meal'; id: string; kind: 'logged' | 'template' }
  | {
      name: 'exercise';
      id: string;
      back?: 'session' | 'workout' | 'tabs';
      sessionId?: string;
      workoutId?: string;
    };

const TABS: { id: TabId; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'generals', label: 'Generals', icon: 'calendar-outline' },
  { id: 'exercises', label: 'Exercises', icon: 'barbell-outline' },
  { id: 'today', label: 'Today', icon: 'flash-outline' },
  { id: 'workout', label: 'Workout', icon: 'construct-outline' },
  { id: 'meals', label: 'Meals', icon: 'restaurant-outline' },
];

const settingsTop = Platform.OS === 'android' ? (RNStatusBar.currentHeight ?? 24) + 8 : 52;

export default function App() {
  const [tab, setTab] = useState<TabId>('generals');
  const [stack, setStack] = useState<Stack>({ name: 'tabs' });

  function openSettings() {
    setStack({ name: 'settings' });
  }

  function openSession(id: string) {
    setStack({ name: 'session', id });
  }

  function openWorkout(id: string) {
    setStack({ name: 'workout', id });
  }

  function openMeal(id: string, kind: 'logged' | 'template' = 'logged') {
    setStack({ name: 'meal', id, kind });
  }

  function openExercise(
    id: string,
    from?: { sessionId?: string; workoutId?: string },
  ) {
    setStack({
      name: 'exercise',
      id,
      back: from?.sessionId ? 'session' : from?.workoutId ? 'workout' : 'tabs',
      sessionId: from?.sessionId,
      workoutId: from?.workoutId,
    });
  }

  function goBack() {
    if (stack.name === 'exercise' && stack.back === 'session' && stack.sessionId) {
      setStack({ name: 'session', id: stack.sessionId });
      return;
    }
    if (stack.name === 'exercise' && stack.back === 'workout' && stack.workoutId) {
      setStack({ name: 'workout', id: stack.workoutId });
      return;
    }
    setStack({ name: 'tabs' });
  }

  return (
    <GymProvider>
      <View style={styles.root}>
        {stack.name === 'tabs' ? (
          <>
            <View style={[StyleSheet.absoluteFill, tab !== 'generals' && styles.hidden]}>
              <Generals
                onOpenSession={openSession}
                onOpenMeal={(id) => openMeal(id, 'logged')}
                onOpenSettings={openSettings}
              />
            </View>
            <View style={[StyleSheet.absoluteFill, tab !== 'exercises' && styles.hidden]}>
              <Exercises onOpenExercise={(id) => openExercise(id)} />
            </View>
            <View style={[StyleSheet.absoluteFill, tab !== 'today' && styles.hidden]}>
              <Today
                onOpenSession={openSession}
                onOpenMeal={(id) => openMeal(id, 'logged')}
                onOpenWorkout={() => setTab('workout')}
                onOpenMeals={() => setTab('meals')}
              />
            </View>
            <View style={[StyleSheet.absoluteFill, tab !== 'workout' && styles.hidden]}>
              <Workout onOpenWorkout={openWorkout} />
            </View>
            <View style={[StyleSheet.absoluteFill, tab !== 'meals' && styles.hidden]}>
              <Meals
                onOpenMeal={(id) => openMeal(id, 'logged')}
                onOpenTemplate={(id) => openMeal(id, 'template')}
              />
            </View>

            <Pressable style={styles.settingsBtn} onPress={openSettings} hitSlop={8}>
              <Ionicons name="settings-outline" size={20} color={colors.ink} />
            </Pressable>

            <View style={styles.bar}>
              {TABS.map((item) => {
                const active = tab === item.id;
                return (
                  <Pressable
                    key={item.id}
                    style={[styles.tab, active && styles.tabOn]}
                    onPress={() => setTab(item.id)}
                  >
                    <Ionicons
                      name={item.icon}
                      size={18}
                      color={active ? '#14140C' : colors.mute}
                    />
                    <Text style={[styles.tabLabel, active && styles.tabLabelOn]} numberOfLines={1}>
                      {item.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}

        {stack.name === 'settings' ? (
          <View style={StyleSheet.absoluteFill}>
            <Settings onBack={goBack} />
          </View>
        ) : null}

        {stack.name === 'session' ? (
          <View style={StyleSheet.absoluteFill}>
            <SessionDetail
              id={stack.id}
              onBack={goBack}
              onOpenExercise={(exerciseId) => openExercise(exerciseId, { sessionId: stack.id })}
            />
          </View>
        ) : null}

        {stack.name === 'workout' ? (
          <View style={StyleSheet.absoluteFill}>
            <WorkoutDetail
              id={stack.id}
              onBack={goBack}
              onOpenExercise={(exerciseId) => openExercise(exerciseId, { workoutId: stack.id })}
            />
          </View>
        ) : null}

        {stack.name === 'meal' ? (
          <View style={StyleSheet.absoluteFill}>
            <MealDetail id={stack.id} kind={stack.kind} onBack={goBack} />
          </View>
        ) : null}

        {stack.name === 'exercise' ? (
          <View style={StyleSheet.absoluteFill}>
            <ExerciseDetail id={stack.id} onBack={goBack} />
          </View>
        ) : null}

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
  hidden: {
    display: 'none',
  },
  settingsBtn: {
    position: 'absolute',
    top: settingsTop,
    right: 16,
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  bar: {
    position: 'absolute',
    left: 10,
    right: 10,
    bottom: Platform.OS === 'ios' ? 24 : 12,
    height: 64,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    gap: 2,
  },
  tab: {
    flex: 1,
    height: 54,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabOn: {
    backgroundColor: colors.accent,
  },
  tabLabel: {
    color: colors.mute,
    fontSize: 10,
    fontWeight: '500',
  },
  tabLabelOn: {
    color: '#14140C',
    fontWeight: '700',
  },
});
