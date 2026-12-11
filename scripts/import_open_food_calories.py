#!/usr/bin/env python3
"""Import ai5labsOfficial/open-food-calories into assets/foods for GYMBRO.

Nutrition in the dataset is per 100g. We export it that way and keep an optional
serving size (weight_per_unit) for default grams in the app.

Exports:
  assets/foods/foods.csv
  assets/foods/foods.json

Examples:
  python scripts/import_open_food_calories.py
  python scripts/import_open_food_calories.py --limit 0
  python scripts/import_open_food_calories.py --lang en
"""

from __future__ import annotations

import argparse
import csv
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT_DIR = ROOT / "assets" / "foods"

SLUG_RE = re.compile(r"[^a-z0-9]+")


def slugify(value: str, fallback: str) -> str:
    base = SLUG_RE.sub("-", (value or "").lower()).strip("-")[:64]
    return base or fallback


def pick_name(name_value, food_id: str, lang: str) -> str:
    if isinstance(name_value, dict):
        preferred = (name_value.get(lang) or "").strip()
        if preferred:
            return preferred
        en = (name_value.get("en") or "").strip()
        if en:
            return en
        fr = (name_value.get("fr") or "").strip()
        if fr:
            return fr
    text = str(name_value or "").strip()
    return text or food_id.replace("-", " ").title()


def num(value, default: float = 0.0) -> float:
    try:
        if value is None:
            return default
        return float(value)
    except (TypeError, ValueError):
        return default


def main() -> int:
    parser = argparse.ArgumentParser(description="Import open-food-calories into assets/foods")
    parser.add_argument("--limit", type=int, default=0, help="Max foods (0 = all)")
    parser.add_argument("--lang", choices=("en", "fr"), default="en", help="Preferred food name language")
    args = parser.parse_args()

    try:
        from datasets import load_dataset
    except ImportError:
        print("Missing dependency. Run: python -m pip install datasets huggingface_hub pandas")
        return 1

    OUT_DIR.mkdir(parents=True, exist_ok=True)

    print("Loading ai5labsOfficial/open-food-calories (train split)...", flush=True)
    ds = load_dataset("ai5labsOfficial/open-food-calories", split="train")

    used_ids: set[str] = set()
    foods: list[dict] = []

    for index, row in enumerate(ds):
        raw_id = str(row.get("id") or "").strip()
        name = pick_name(row.get("name"), raw_id or f"food-{index}", args.lang)
        category = (row.get("category") or "other").strip() or "other"
        state = (row.get("state") or "").strip()
        food_type = (row.get("type") or "").strip()
        emoji = (row.get("emoji") or "🍽️").strip() or "🍽️"

        # Dataset macros are always per 100g.
        portion_grams = 100.0
        serving = num(row.get("weight_per_unit"), 0.0)
        serving_grams = round(serving, 1) if serving > 0 else 100.0

        foods.append(
            {
                "id": "",  # filled below
                "name": name,
                "category": category,
                "ingredients": food_type,
                "cooking_method": state,
                "portion_grams": portion_grams,
                "serving_grams": serving_grams,
                "kcal": round(num(row.get("kcal_per_100g")), 1),
                "protein": round(num(row.get("protein_g")), 1),
                "carbs": round(num(row.get("carbs_g")), 1),
                "fat": round(num(row.get("fat_g")), 1),
                "emoji": emoji,
                "source_ref": (row.get("source") or "").strip(),
                "confidence": (row.get("confidence") or "").strip(),
            }
        )

        base = slugify(raw_id or name, f"food-{index}")
        food_id = base
        suffix = 2
        while food_id in used_ids:
            food_id = f"{base}-{suffix}"
            suffix += 1
        used_ids.add(food_id)
        foods[-1]["id"] = food_id

        if args.limit and args.limit > 0 and len(foods) >= args.limit:
            break

    foods.sort(key=lambda item: item["name"].lower())

    csv_path = OUT_DIR / "foods.csv"
    fieldnames = [
        "id",
        "name",
        "category",
        "ingredients",
        "cooking_method",
        "portion_grams",
        "serving_grams",
        "kcal",
        "protein",
        "carbs",
        "fat",
        "emoji",
        "source_ref",
        "confidence",
    ]
    with open(csv_path, "w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(foods)

    categories = sorted({food["category"] for food in foods})
    catalog = {
        "source": "open-food-calories",
        "attribution": "Food data from ai5labsOfficial/open-food-calories on Hugging Face.",
        "count": len(foods),
        "categories": categories,
        "foods": [
            {
                "id": food["id"],
                "name": food["name"],
                "category": food["category"],
                "ingredients": food["ingredients"],
                "cooking_method": food["cooking_method"],
                "portion_grams": food["portion_grams"],
                "serving_grams": food["serving_grams"],
                "kcal": food["kcal"],
                "protein": food["protein"],
                "carbs": food["carbs"],
                "fat": food["fat"],
                "emoji": food["emoji"],
            }
            for food in foods
        ],
    }
    json_path = OUT_DIR / "foods.json"
    json_path.write_text(json.dumps(catalog, ensure_ascii=False), encoding="utf-8")

    print(
        json.dumps(
            {
                "foods": len(foods),
                "categories": len(categories),
                "csv": str(csv_path),
                "json": str(json_path),
            },
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
