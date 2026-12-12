import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FilterDropdown } from '../components/FilterDropdown';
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
      ...FOOD_CATEGORIES.map((item) => ({ value: item, label: item })),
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
        food.measure.toLowerCase().includes(needle) ||
        food.id.includes(needle);
      return matchesCategory && matchesQuery;
    });
  }, [category, needle]);

  return (
    <View style={[styles.screen, { paddingTop: Math.max(insets.top, 0) + 12 }]}>
      <View style={styles.top}>
        {onBack ? <BackButton onPress={onBack} /> : null}
        <Header title="Meals set" detail={`${list.length} foods in the catalog.`} />
        <Field
          value={query}
          onChangeText={setQuery}
          placeholder="Search name or category"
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
        contentContainerStyle={[
          styles.list,
          { paddingBottom: stackScreenBottomPadding(insets.bottom) },
        ]}
        showsVerticalScrollIndicator={false}
        initialNumToRender={20}
        maxToRenderPerBatch={20}
        windowSize={8}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <Text style={text.mute}>No foods in this category. Try All categories.</Text>
        }
        renderItem={({ item }) => (
          <Pressable style={styles.row} onPress={() => onOpenFood(item.id)}>
            <View style={styles.flex}>
              <Text style={styles.name} numberOfLines={2}>
                {item.name}
              </Text>
              <Text style={text.mute} numberOfLines={1}>
                {item.category} · {item.measure} ({Math.round(item.measureGrams)}g)
              </Text>
            </View>
            <Text style={styles.macros}>
              {Math.round(item.kcal)} · P{Math.round(item.protein)} C{Math.round(item.carbs)} F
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
  list: {
    paddingHorizontal: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
  },
  flex: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '500',
  },
  macros: {
    color: colors.mute,
    fontSize: 11,
    textAlign: 'right',
    maxWidth: 110,
  },
});
