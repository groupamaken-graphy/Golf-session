#!/usr/bin/env python3
"""Generate responsive WebP derivatives without altering source photographs.

Gallery cards use centered 4:3 crops matching the site's object-fit: cover layout.
The lightbox and social previews continue using the full-size WebP originals.
"""

from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "assets-original" / "facebook"
OUTPUT_DIR = ROOT / "src" / "images" / "responsive"
CARD_WIDTHS = (480, 800)
HERO_WIDTHS = (480, 800, 1200)
HERO_IMAGES = {"garden-sunset-lawn", "garden-circular-lawn"}
QUALITY = 68


def save_webp(image: Image.Image, destination: Path) -> int:
    destination.parent.mkdir(parents=True, exist_ok=True)
    image.save(destination, "WEBP", quality=QUALITY, method=6)
    return destination.stat().st_size


def main() -> None:
    sources = sorted(SOURCE_DIR.glob("garden-*.jpg"))
    if not sources:
        raise SystemExit(f"No source JPEGs found in {SOURCE_DIR}")

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    for stale_variant in OUTPUT_DIR.glob("*.webp"):
        stale_variant.unlink()

    total_bytes = 0
    for source_path in sources:
        with Image.open(source_path) as source_file:
            original = ImageOps.exif_transpose(source_file).convert("RGB")

        stem = source_path.stem
        for width in CARD_WIDTHS:
            height = round(width * 3 / 4)
            # Match the existing 4:3 card crop and centered object-position.
            card = ImageOps.fit(
                original,
                (width, height),
                method=Image.Resampling.LANCZOS,
                centering=(0.5, 0.5),
            )
            card_path = OUTPUT_DIR / f"{stem}-card-{width}.webp"
            size = save_webp(card, card_path)
            total_bytes += size
            print(f"{card_path.relative_to(ROOT)} {width}x{height} {size:,} bytes")

        if stem in HERO_IMAGES:
            for width in HERO_WIDTHS:
                if width >= original.width:
                    continue
                height = round(original.height * width / original.width)
                responsive = original.resize(
                    (width, height),
                    Image.Resampling.LANCZOS,
                )
                image_path = OUTPUT_DIR / f"{stem}-hero-{width}.webp"
                size = save_webp(responsive, image_path)
                total_bytes += size
                print(f"{image_path.relative_to(ROOT)} {width}x{height} {size:,} bytes")

    print(f"Generated {len(list(OUTPUT_DIR.glob('*.webp')))} variants; total {total_bytes:,} bytes.")


if __name__ == "__main__":
    main()
