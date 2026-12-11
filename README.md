# GYMBRO

Expo / React Native gym tracker for workouts, meals, progress, and a weekly muscle heatmap.

## Features

- **Today** — log sessions and meals for any day, mark rest days, jump with the date picker
- **Workout** — save exercise templates; edit later (logged sessions sync when exercises are removed)
- **Meals** — build meals from foods, log by grams, edit or delete
- **Exercises** — search the RepDB catalog with body-part filters
- **Generals** — week calendar, macros vs goals, BMI, streak, muscle week map (yellow → orange → green)
- **Settings** — body metrics, daily goals, week start day, weekly muscle targets
- **Local storage** — data saved on device (`gymbro/gymbro-data.json`)

## Stack

- Expo SDK 58, React Native, TypeScript
- `expo-file-system` for persistence
- `react-native-svg` for front/back muscle maps

## Setup

```bash
npm install
npm start
```

Then open in Expo Go (Android/iOS) or press `a` / `i` for a simulator.

```bash
npm run android   # or
npm run ios
npm run lint
npx tsc --noEmit
```

## Data catalogs

### Exercises

- Source: [RepDB](https://repdb.co)
- File: `assets/exercises.json`
- Re-import: `npm run import-exercises`

### Foods

- Source: [open-food-calories](https://huggingface.co/datasets/ai5labsOfficial/open-food-calories)
- Files: `assets/foods/foods.json`, `assets/foods/foods.csv`
- UI uses emoji (no food photos)
- Macros are **per 100g**; servings default from `serving_grams` when available
- Re-import (needs Python + `datasets`):

```bash
python -m pip install datasets huggingface_hub pandas
npm run import-foods
```

## Project layout

```
App.tsx                 # tabs + stack navigation
src/
  screens/              # Generals, Today, Workout, Meals, Exercises, Settings, details
  components/           # UI, calendar, muscle maps, FoodMedia, …
  store.tsx             # state + autosave
  storage.ts            # document-folder JSON
  muscles.ts            # region mapping + heat colors
  foodCatalog.ts
  catalog.ts
assets/
  exercises.json
  foods/
scripts/
  import-exercises.mjs
  import_open_food_calories.py
```

## Attribution

Exercise data by [RepDB](https://repdb.co).

Food data from [ai5labsOfficial/open-food-calories](https://huggingface.co/datasets/ai5labsOfficial/open-food-calories) on Hugging Face.

See `ATTRIBUTION.md` and `LICENSE.md` for details.
