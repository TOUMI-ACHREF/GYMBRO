import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { prettyLabel } from '../catalog';
import { FilterDropdown } from '../components/FilterDropdown';
import { FoodMedia } from '../components/FoodMedia';
import { BackButton, Field, Header } from '../components/ui';
import { FOOD_CATEGORIES, FOODS } from '../foodCatalog';
import { stackScreenBottomPadding } from '../layout';
import { colors, text } from '../theme';

export function Foods({
  onOpenFood,
  onBack,
}: {
  onOpenFood: (id: string) => void;
  onBack?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const needle = query.trim().toLowerCase();

  const categoryOptions = useMemo(
    () => [
      { value: 'all', label: 'All categories' },
      ...FOOD_CATEGORIES.map((item) => ({ value: item, label: prettyLabel(item) })),
    ],
    [],
  );

  const list = useMemo(() => {
    return FOODS.filter((food) => {
      const matchesCategory = category === 'all' || food.category === category;
      const matchesQuery =
        needle.length === 0 ||
        food.name.toLowerCase().includes(needle) ||
        food.category.toLowerCase().includes(needle) ||
        food.ingredients.toLowerCase().includes(needle) ||
        food.id.includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [category, needle]);

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 0) + 12 }]}>
      <View style={styles.top}>
        {onBack ? <BackButton onPress={onBack} /> : null}
        <Header title="Meals set" detail={`${list.length} dishes in the local catalog.`} />
        <Field
          value={query}
          onChangeText={setQuery}
          placeholder="Search name, category, ingredients"
          autoCapitalize="none"
          autoCorrect={false}
          clearButtonMode="while-editing"
        />
        <FilterDropdown
          label="Category"
          value={category}
          options={categoryOptions}
          onChange={setCategory}
        />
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
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={text.mute}>No dishes in this category. Try All categories.</Text>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.tile} onPress={() => onOpenFood(item.id)}>
            <FoodMedia food={item} size="md" style={styles.image} />
            <Text style={styles.name} numberOfLines={2}>
              {item.name}
            </Text>
            <Text style={text.mute} numberOfLines={1}>
              {prettyLabel(item.category)}
            </Text>
            <Text style={text.mute} numberOfLines={1}>
              {Math.round(item.kcal)} kcal · P{Math.round(item.protein)} C{Math.round(item.carbs)} F
              {Math.round(item.fat)}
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
