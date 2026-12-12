import { useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import {
  SafeAreaProvider,
  initialWindowMetrics,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

import { ExerciseDetail } from './src/screens/ExerciseDetail';
import { Exercises } from './src/screens/Exercises';
import { FoodDetail } from './src/screens/FoodDetail';
import { Foods } from './src/screens/Foods';
import { Generals } from './src/screens/Generals';
import { History } from './src/screens/History';
import { MealDetail } from './src/screens/MealDetail';
import { Meals } from './src/screens/Meals';
import { SessionDetail } from './src/screens/SessionDetail';
import { Settings } from './src/screens/Settings';
import { Today } from './src/screens/Today';
import { Workout } from './src/screens/Workout';
import { WorkoutDetail } from './src/screens/WorkoutDetail';
import { GymProvider } from './src/store';
import { TAB_BAR_HEIGHT, tabBarBottom } from './src/layout';
import { colors } from './src/theme';
import type { TabId } from './src/types';

type Stack =
  | { name: 'tabs' }
  | { name: 'settings' }
  | { name: 'exercises' }
  | { name: 'foods' }
  | { name: 'session'; id: string }
  | { name: 'workout'; id: string }
  | { name: 'meal'; id: string; kind: 'logged' | 'template' }
  | { name: 'food'; id: string }
  | {
      name: 'exercise';
      id: string;
      back?: 'session' | 'workout' | 'exercises' | 'tabs';
      sessionId?: string;
      workoutId?: string;
    };

const TABS: { id: TabId; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { id: 'generals', label: 'Generals', icon: 'calendar-outline' },
  { id: 'history', label: 'History', icon: 'time-outline' },
  { id: 'today', label: 'Today', icon: 'flash-outline' },
  { id: 'workout', label: 'Workout', icon: 'construct-outline' },
  { id: 'meals', label: 'Meals', icon: 'restaurant-outline' },
];

const EXIT_WINDOW_MS = 2000;

function AppShell() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<TabId>('generals');
  const [stack, setStack] = useState<Stack>({ name: 'tabs' });
  const [exitHint, setExitHint] = useState(false);
  const lastBackAt = useRef(0);
  const exitHintTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function openSettings() {
    setStack({ name: 'settings' });
  }

  function openExercises() {
    setStack({ name: 'exercises' });
  }

  function openFoods() {
    setStack({ name: 'foods' });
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

  function openFood(id: string) {
    setStack({ name: 'food', id });
  }

  function openExercise(
    id: string,
    from?: { sessionId?: string; workoutId?: string; fromExercises?: boolean },
  ) {
    setStack({
      name: 'exercise',
      id,
      back: from?.sessionId
        ? 'session'
        : from?.workoutId
          ? 'workout'
          : from?.fromExercises
            ? 'exercises'
            : 'tabs',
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
    if (stack.name === 'exercise' && stack.back === 'exercises') {
      setStack({ name: 'exercises' });
      return;
    }
    if (stack.name === 'food') {
      setStack({ name: 'foods' });
      return;
    }
    setStack({ name: 'tabs' });
  }

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (stack.name !== 'tabs') {
        lastBackAt.current = 0;
        setExitHint(false);
        if (exitHintTimer.current) {
          clearTimeout(exitHintTimer.current);
          exitHintTimer.current = null;
        }
        goBack();
        return true;
      }

      const now = Date.now();
      if (now - lastBackAt.current < EXIT_WINDOW_MS) {
        lastBackAt.current = 0;
        setExitHint(false);
        if (exitHintTimer.current) {
          clearTimeout(exitHintTimer.current);
          exitHintTimer.current = null;
        }
        BackHandler.exitApp();
        return true;
      }

      lastBackAt.current = now;
      setExitHint(true);
      if (exitHintTimer.current) clearTimeout(exitHintTimer.current);
      exitHintTimer.current = setTimeout(() => {
        setExitHint(false);
        lastBackAt.current = 0;
        exitHintTimer.current = null;
      }, EXIT_WINDOW_MS);
      return true;
    });

    return () => {
      sub.remove();
    };
  }, [stack]);

  return (
    <View style={styles.root}>
      {stack.name === 'tabs' ? (
        <>
          <View style={StyleSheet.absoluteFill}>
            {tab === 'generals' ? <Generals onOpenSettings={openSettings} /> : null}
            {tab === 'history' ? (
              <History
                onOpenSession={openSession}
                onOpenMeal={(id) => openMeal(id, 'logged')}
                onOpenWorkout={() => setTab('workout')}
                onOpenMeals={() => setTab('meals')}
              />
            ) : null}
            {tab === 'today' ? (
              <Today
                onOpenSession={openSession}
                onOpenMeal={(id) => openMeal(id, 'logged')}
                onOpenWorkout={() => setTab('workout')}
                onOpenMeals={() => setTab('meals')}
              />
            ) : null}
            {tab === 'workout' ? (
              <Workout onOpenWorkout={openWorkout} onOpenExercises={openExercises} />
            ) : null}
            {tab === 'meals' ? (
              <Meals
                onOpenMeal={(id) => openMeal(id, 'logged')}
                onOpenTemplate={(id) => openMeal(id, 'template')}
                onOpenFoods={openFoods}
              />
            ) : null}
          </View>

          <Pressable
            style={[styles.settingsBtn, { top: Math.max(insets.top, 0) + 8 }]}
            onPress={openSettings}
            hitSlop={8}
          >
            <Ionicons name="settings-outline" size={20} color={colors.ink} />
          </Pressable>

          <View style={[styles.bar, { bottom: tabBarBottom(insets.bottom), height: TAB_BAR_HEIGHT }]}>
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

      {stack.name === 'exercises' ? (
        <View style={StyleSheet.absoluteFill}>
          <Exercises
            onBack={goBack}
            onOpenExercise={(id) => openExercise(id, { fromExercises: true })}
          />
        </View>
      ) : null}

      {stack.name === 'foods' ? (
        <View style={StyleSheet.absoluteFill}>
          <Foods onBack={goBack} onOpenFood={openFood} />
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

      {stack.name === 'food' ? (
        <View style={StyleSheet.absoluteFill}>
          <FoodDetail id={stack.id} onBack={goBack} />
        </View>
      ) : null}

      {stack.name === 'exercise' ? (
        <View style={StyleSheet.absoluteFill}>
          <ExerciseDetail id={stack.id} onBack={goBack} />
        </View>
      ) : null}

      {exitHint ? (
        <View
          pointerEvents="none"
          style={[styles.exitHint, { bottom: tabBarBottom(insets.bottom) + TAB_BAR_HEIGHT + 12 }]}
        >
          <Text style={styles.exitHintText}>Press back again to exit</Text>
        </View>
      ) : null}

      <StatusBar style="light" />
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider initialMetrics={initialWindowMetrics}>
      <GymProvider>
        <AppShell />
      </GymProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  settingsBtn: {
    position: 'absolute',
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
  exitHint: {
    position: 'absolute',
    alignSelf: 'center',
    left: 24,
    right: 24,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    zIndex: 30,
  },
  exitHintText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
  },
});
