#!/usr/bin/env python3
"""Import assets/foods/nutrients.csv into assets/foods/foods.json.

CSV nutrition values are for one Measure (not per 100g).
Grams = weight of that one measure.
"""

from __future__ import annotations

import csv
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CSV_PATH = ROOT / "assets" / "foods" / "nutrients.csv"
OUT_PATH = ROOT / "assets" / "foods" / "foods.json"

SLUG_RE = re.compile(r"[^a-z0-9]+")


def slugify(value: str, fallback: str) -> str:
    base = SLUG_RE.sub("-", (value or "").lower()).strip("-")[:64]
    return base or fallback


def num(value: object) -> float:
    text = str(value or "").strip().lower().replace(",", "")
    if not text or text in {"t", "trace", "a", "-", "—"}:
        return 0.0
    # values like "1,373" already comma-stripped; handle "8.5"
    try:
        return float(text)
    except ValueError:
        cleaned = re.sub(r"[^0-9.]+", "", text)
        try:
            return float(cleaned) if cleaned else 0.0
        except ValueError:
            return 0.0


def main() -> None:
    if not CSV_PATH.exists():
        raise SystemExit(f"Missing CSV: {CSV_PATH}")

    foods: list[dict] = []
    used: set[str] = set()

    with CSV_PATH.open(encoding="utf-8", errors="replace", newline="") as handle:
        reader = csv.DictReader(handle)
        for index, row in enumerate(reader, start=1):
            name = (row.get("Food") or "").strip()
            if not name:
                continue
            measure = (row.get("Measure") or "1 serving").strip() or "1 serving"
            measure_grams = num(row.get("Grams"))
            if measure_grams <= 0:
                measure_grams = 100.0

            base = slugify(name, f"food-{index}")
            food_id = base
            suffix = 2
            while food_id in used:
                food_id = f"{base}-{suffix}"
                suffix += 1
            used.add(food_id)

            foods.append(
                {
                    "id": food_id,
                    "name": name,
                    "category": (row.get("Category") or "Other").strip() or "Other",
                    "measure": measure,
                    "measure_grams": round(measure_grams, 1),
                    "kcal": round(num(row.get("Calories")), 1),
                    "protein": round(num(row.get("Protein")), 1),
                    "carbs": round(num(row.get("Carbs")), 1),
                    "fat": round(num(row.get("Fat")), 1),
                }
            )

    foods.sort(key=lambda item: item["name"].lower())
    categories = sorted({food["category"] for food in foods})
    catalog = {
        "source": "nutrients.csv",
        "attribution": "Food data from nutrients.csv (Measure-based nutrition values).",
        "count": len(foods),
        "categories": categories,
        "foods": foods,
    }
    OUT_PATH.write_text(json.dumps(catalog, ensure_ascii=False), encoding="utf-8")
    print(json.dumps({"foods": len(foods), "categories": len(categories), "out": str(OUT_PATH)}, indent=2))


if __name__ == "__main__":
    main()
