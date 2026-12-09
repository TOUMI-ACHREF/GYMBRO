import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card, Chip, Field, Header, Screen } from '../components/ui';
import { EXERCISES } from '../data';
import { text } from '../theme';
import type { Muscle } from '../types';

const FILTERS: Array<Muscle | 'All'> = ['All', 'Push', 'Pull', 'Legs', 'Core'];

export function Exercises() {
  const [query, setQuery] = useState('');
  const [muscle, setMuscle] = useState<Muscle | 'All'>('All');
  const [openId, setOpenId] = useState<string | null>(null);
  const needle = query.trim().toLowerCase();

  const list = EXERCISES.filter((exercise) => {
    const matchesMuscle = muscle === 'All' || exercise.muscle === muscle;
    const matchesQuery = needle.length === 0 || exercise.name.toLowerCase().includes(needle);
    return matchesMuscle && matchesQuery;
  });

  return (
    <Screen>
      <Header title="Exercises" detail="A fixed catalog. Tap a movement for the cue." />

      <Field
        value={query}
        onChangeText={setQuery}
        placeholder="Search"
        autoCapitalize="none"
        autoCorrect={false}
        clearButtonMode="while-editing"
      />

      <View style={styles.filters}>
        {FILTERS.map((filter) => (
          <Chip key={filter} label={filter} selected={muscle === filter} onPress={() => setMuscle(filter)} />
        ))}
      </View>

      {list.length === 0 ? <Text style={text.mute}>Nothing matches.</Text> : null}

      <View style={styles.list}>
        {list.map((exercise) => {
          const open = openId === exercise.id;
          return (
            <Pressable key={exercise.id} onPress={() => setOpenId(open ? null : exercise.id)}>
              <Card>
                <Text style={text.body}>{exercise.name}</Text>
                <Text style={text.mute}>
                  {exercise.equipment} · {exercise.muscle}
                </Text>
                {open ? <Text style={text.body}>{exercise.cue}</Text> : null}
              </Card>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  filters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  list: {
    gap: 8,
  },
});
