import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BODY_PARTS, CATEGORIES, EXERCISES, prettyLabel } from '../catalog';
import { ExerciseMedia } from '../components/ExerciseMedia';
import { FilterDropdown } from '../components/FilterDropdown';
import { BackButton, Field, Header } from '../components/ui';
import { stackScreenBottomPadding } from '../layout';
import { colors, text } from '../theme';

export function Exercises({
  onOpenExercise,
  onBack,
}: {
  onOpenExercise: (id: string) => void;
  onBack?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [bodyPart, setBodyPart] = useState('all');
  const needle = query.trim().toLowerCase();

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: 'All categories' },
      ...CATEGORIES.map((item) => ({ value: item, label: prettyLabel(item) })),
    ],
    [],
  );

  const bodyOptions = useMemo(
    () => [
      { value: 'all', label: 'All body parts' },
      ...BODY_PARTS.map((item) => ({ value: item, label: prettyLabel(item) })),
    ],
    [],
  );

  const list = useMemo(() => {
    return EXERCISES.filter((exercise) => {
      const matchesCategory = category === 'all' || exercise.category === category;
      const matchesPart = bodyPart === 'all' || exercise.bodyPart === bodyPart;
      const matchesQuery =
        needle.length === 0 ||
        exercise.name.toLowerCase().includes(needle) ||
        exercise.equipment?.toLowerCase().includes(needle) ||
        exercise.primaryMuscles.some((muscle) => muscle.includes(needle));
      return matchesCategory && matchesPart && matchesQuery;
    });
  }, [category, bodyPart, needle]);

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 0) + 12 }]}>
      <View style={styles.top}>
        {onBack ? <BackButton onPress={onBack} /> : null}
        <Header
          title="Workout set"
          detail={`${list.length} movements in the local catalog.`}
        />
        <Field
          value={query}
          onChangeText={setQuery}
          placeholder="Search name, muscle, equipment"
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
        <View style={styles.filters}>
          <FilterDropdown
            label="Category"
            value={category}
            options={categoryOptions}
            onChange={setCategory}
            style={styles.filter}
          />
          <FilterDropdown
            label="Body part"
            value={bodyPart}
            options={bodyOptions}
            onChange={setBodyPart}
            style={styles.filter}
          />
        </View>
      </View>

      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={[
          styles.grid,
          { paddingBottom: stackScreenBottomPadding(insets.bottom) },
        ]}
        showsVerticalScrollIndicator={false}
        initialNumToRender={8}
        maxToRenderPerBatch={8}
        windowSize={5}
        removeClippedSubviews
        updateCellsBatchingPeriod={50}
        ListEmptyComponent={<Text style={text.mute}>Nothing matches.</Text>}
        renderItem={({ item }) => (
          <Pressable style={styles.tile} onPress={() => onOpenExercise(item.id)}>
            <ExerciseMedia exercise={item} style={styles.image} />
            <Text style={styles.name} numberOfLines={2}>
              {item.name}
            </Text>
            <Text style={text.mute} numberOfLines={1}>
              {prettyLabel(item.bodyPart ?? item.category)}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  top: {
    paddingHorizontal: 20,
    gap: 10,
    marginBottom: 8,
  },
  filters: {
    flexDirection: 'row',
    gap: 8,
  },
  filter: {
    flex: 1,
  },
  grid: {
    paddingHorizontal: 20,
    gap: 10,
  },
  row: {
    gap: 10,
  },
  tile: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: 10,
    gap: 6,
  },
  image: {
    width: '100%',
  },
  name: {
    ...text.body,
    fontSize: 14,
    minHeight: 40,
  },
});
