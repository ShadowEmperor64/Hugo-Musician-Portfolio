import subprocess
import shutil
from PIL import Image, ImageOps, ImageStat
from pathlib import Path
import hashlib
import json
import sys

# ============================================================
# CONFIGURATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent.parent

# Input and output directories
SOURCE_DIR = SOURCE_DIR = Path("/Users/alexmonro/Documents/!Music!/Website Hugo Files/photography_images_tiff")
OUTPUT_DIR = BASE_DIR / "content" / "photography" / "images"

WATERMARK_DIR = BASE_DIR / "scripts" / "watermarks"

# Incremental processing database
CACHE_FILE = BASE_DIR / "scripts" / "watermark_cache.json"

# Watermark sizing
WATERMARK_WIDTH = 0.18
MARGIN = 0.025

# Brightness threshold for watermark selection (0-255)
BRIGHTNESS_THRESHOLD = 255 * 0.75

# Supported input formats
SUPPORTED_FORMATS = {
    ".tif", ".tiff"
}

# Watermark colours
WATERMARKS = {
    "white": WATERMARK_DIR / "watermark_white.png",
    "black": WATERMARK_DIR / "watermark_black.png",
}


# ============================================================
# HASHING
# ============================================================

def file_hash(path):

    sha256 = hashlib.sha256()

    with open(path, "rb") as file:

        for chunk in iter(lambda: file.read(1024 * 1024), b""):
            sha256.update(chunk)

    return sha256.hexdigest()


def get_settings_hash():

    settings = {
        "watermark_width": WATERMARK_WIDTH,
        "margin": MARGIN,
        "brightness_threshold": BRIGHTNESS_THRESHOLD,
        "watermarks": {}
    }

    for name, path in WATERMARKS.items():

        settings["watermarks"][name] = file_hash(path)

    settings_string = json.dumps(
        settings,
        sort_keys=True
    )

    return hashlib.sha256(
        settings_string.encode()
    ).hexdigest()


# ============================================================
# CACHE MANAGEMENT
# ============================================================

def load_cache():

    if not CACHE_FILE.exists():
        return {}

    try:

        with open(CACHE_FILE, "r") as file:
            return json.load(file)

    except (json.JSONDecodeError, OSError):

        print("[WARNING] Cache could not be read. Reprocessing images.")

        return {}


def save_cache(cache):

    CACHE_FILE.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    temporary_file = CACHE_FILE.with_suffix(".tmp")

    with open(temporary_file, "w") as file:

        json.dump(
            cache,
            file,
            indent=4
        )

    temporary_file.replace(CACHE_FILE)


def get_file_signature(path):

    stat = path.stat()

    return {
        "size": stat.st_size,
        "mtime_ns": stat.st_mtime_ns,
        "sha256": file_hash(path)
    }


# ============================================================
# IMAGE ANALYSIS
# ============================================================

def get_darkest_quadrant(image):

    width, height = image.size

    mid_x = width // 2
    mid_y = height // 2

    quadrants = {
        "top-left": (0, 0, mid_x, mid_y),
        "top-right": (mid_x, 0, width, mid_y),
        "bottom-left": (0, mid_y, mid_x, height),
        "bottom-right": (mid_x, mid_y, width, height),
    }

    brightness = {}

    grayscale = image.convert("RGB").convert("L")

    for name, coordinates in quadrants.items():

        quadrant = grayscale.crop(coordinates)

        brightness[name] = ImageStat.Stat(
            quadrant
        ).mean[0]

    darkest_corner = min(
        brightness,
        key=brightness.get
    )

    darkest_brightness = brightness[darkest_corner]

    # Select watermark colour based on average brightness
    if darkest_brightness > BRIGHTNESS_THRESHOLD:

        watermark_colour = "black"

    else:

        watermark_colour = "white"

    return darkest_corner, watermark_colour


# ============================================================
# WATERMARK COMPOSITING
# ============================================================

def add_watermark(image, corner, watermark_colour):

    watermark_path = WATERMARKS[watermark_colour]

    watermark = Image.open(
        watermark_path
    ).convert("RGBA")

    image_width, image_height = image.size

    target_width = int(image_width * WATERMARK_WIDTH)

    target_height = int(
        target_width * watermark.height / watermark.width
    )

    watermark = watermark.resize(
        (target_width, target_height),
        Image.Resampling.LANCZOS
    )

    image = image.convert("RGBA")

    margin_x = int(image_width * MARGIN)
    margin_y = int(image_height * MARGIN)

    positions = {
        "top-left": (
            margin_x,
            margin_y
        ),

        "top-right": (
            image_width - target_width - margin_x,
            margin_y
        ),

        "bottom-left": (
            margin_x,
            image_height - target_height - margin_y
        ),

        "bottom-right": (
            image_width - target_width - margin_x,
            image_height - target_height - margin_y
        )
    }

    image.alpha_composite(
        watermark,
        positions[corner]
    )

    return image


# ============================================================
# PROCESS INDIVIDUAL IMAGE
# ============================================================

# ============================================================
# METADATA PRESERVATION
# ============================================================

def copy_metadata(source_path, output_path):

    exiftool = shutil.which("exiftool")

    if not exiftool:

        raise RuntimeError(
            "ExifTool is not installed or cannot be found."
        )

    result = subprocess.run(
        [
            exiftool,
            "-TagsFromFile",
            str(source_path),
            "-all:all",
            "-overwrite_original",
            str(output_path)
        ],
        capture_output=True,
        text=True
    )

    if result.returncode != 0:

        raise RuntimeError(
            f"ExifTool metadata transfer failed:\n{result.stderr}"
        )

    if result.stderr.strip():

        print(f"[METADATA WARNING] {result.stderr.strip()}")

def process_image(source_path):

    relative_path = source_path.relative_to(
        SOURCE_DIR
    )

    # Change output extension to .webp
    output_path = (
        OUTPUT_DIR / relative_path
    ).with_suffix(".webp")

    output_path.parent.mkdir(
        parents=True,
        exist_ok=True
    )

    with Image.open(source_path) as original:

        image = ImageOps.exif_transpose(original)

        exif = image.info.get("exif")
        icc_profile = image.info.get("icc_profile")

        corner, watermark_colour = get_darkest_quadrant(image)

        watermarked = add_watermark(
            image,
            corner,
            watermark_colour
        )

        # WebP supports RGB and RGBA
        watermarked = watermarked.convert("RGB")

        save_options = {
            "format": "WEBP",
            "quality": 95,
            "lossless": False,
            "method": 4
        }

        if exif:
            save_options["exif"] = exif

        if icc_profile:
            save_options["icc_profile"] = icc_profile

            watermarked.save(
            output_path,
            **save_options
        )

    # Restore all transferable metadata from original TIFF
    copy_metadata(
        source_path,
        output_path
    )


# ============================================================
# MAIN
# ============================================================

def main():

    if not SOURCE_DIR.exists():

        print(f"[ERROR] Source directory not found: {SOURCE_DIR}")
        sys.exit(1)

    for path in WATERMARKS.values():

        if not path.exists():

            print(f"[ERROR] Missing watermark: {path}")
            sys.exit(1)

    OUTPUT_DIR.mkdir(
        parents=True,
        exist_ok=True
    )

    cache = load_cache()

    settings_hash = get_settings_hash()

    # Find all original images
    image_files = sorted([
        path
        for path in SOURCE_DIR.rglob("*")
        if path.is_file()
        and path.suffix.lower() in SUPPORTED_FORMATS
    ])

    current_files = {
        str(path.relative_to(SOURCE_DIR).with_suffix(".webp"))
        for path in image_files
    }

    updated_cache = {}

    processed = 0
    skipped = 0
    removed = 0

    print("\n========================================")
    print("       HUGO IMAGE WATERMARKING")
    print("========================================\n")

    print(f"Images found: {len(image_files)}\n")

    for source_path in image_files:

        relative_path = str(
            source_path.relative_to(SOURCE_DIR)
        )

        output_path = (
            OUTPUT_DIR / source_path.relative_to(SOURCE_DIR)
        ).with_suffix(".webp")

        try:

            signature = get_file_signature(
                source_path
            )

            previous = cache.get(relative_path, {})

            output_exists = output_path.exists()

            unchanged = (
                previous.get("signature") == signature
                and previous.get("settings_hash") == settings_hash
                and output_exists
            )

            if unchanged:

                skipped += 1

                updated_cache[relative_path] = previous

                print(f"[SKIPPED] {relative_path}")

                continue

            process_image(source_path)

            updated_cache[relative_path] = {
                "signature": signature,
                "settings_hash": settings_hash
            }

            processed += 1

            print(f"[WATERMARKED] {relative_path}")

        except Exception as error:

            print(f"[ERROR] {relative_path}: {error}")

            sys.exit(1)

    # Remove generated images whose originals no longer exist
    for output_path in OUTPUT_DIR.rglob("*"):

        if not output_path.is_file():
            continue

        relative_path = str(
            output_path.relative_to(OUTPUT_DIR)
        )

        if relative_path not in current_files:

            output_path.unlink()

            removed += 1

            print(f"[REMOVED] {relative_path}")

    # Remove empty directories
    for directory in sorted(
        OUTPUT_DIR.rglob("*"),
        reverse=True
    ):

        if directory.is_dir() and not any(directory.iterdir()):
            directory.rmdir()

    # Save updated cache only after successful processing
    save_cache(updated_cache)

    print("\n========================================")
    print("       WATERMARKING COMPLETED")
    print("========================================")

    print(f"Total images:       {len(image_files)}")
    print(f"New/updated:        {processed}")
    print(f"Unchanged/skipped:  {skipped}")
    print(f"Deleted:            {removed}")

    print("========================================\n")


if __name__ == "__main__":
    main()
