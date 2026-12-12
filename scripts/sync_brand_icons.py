#!/usr/bin/env python3
"""Rebuild app icons from assets/GymBro Neon Shield Logo.png."""

from __future__ import annotations

from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / "assets" / "GymBro Neon Shield Logo.png"


def resize_square(src: Image.Image, size: int) -> Image.Image:
    return src.resize((size, size), Image.Resampling.LANCZOS)


def logo_on_white(src: Image.Image, size: int = 1024, fill: float = 0.92) -> Image.Image:
    """Place the black-square logo centered on a white canvas."""
    canvas = Image.new("RGB", (size, size), (255, 255, 255))
    inset = max(1, int(size * fill))
    mark = src.convert("RGBA").resize((inset, inset), Image.Resampling.LANCZOS)
    ox = (size - inset) // 2
    oy = (size - inset) // 2
    canvas.paste(mark, (ox, oy), mark)
    return canvas


def main() -> None:
    if not SRC.exists():
        raise SystemExit(f"Missing source logo: {SRC}")

    src = Image.open(SRC).convert("RGBA")

    splash = resize_square(src, 1024)
    splash.save(ROOT / "assets" / "splash-icon.png", "PNG", optimize=True)

    icon = resize_square(src, 1024).convert("RGB")
    icon.save(ROOT / "assets" / "icon.png", "PNG", optimize=True)

    fav = resize_square(src, 512).convert("RGB")
    fav.save(ROOT / "assets" / "favicon.png", "PNG", optimize=True)

    white = logo_on_white(src, 1024)
    white.save(ROOT / "assets" / "Logo-white-bg.png", "PNG", optimize=True)

    print(
        {
            "source": list(src.size),
            "splash-icon": [1024, 1024],
            "icon": [1024, 1024],
            "favicon": [512, 512],
            "Logo-white-bg": [1024, 1024],
        }
    )


if __name__ == "__main__":
    main()
