"""Create a labeled same-width proof sheet; never modify or overwrite inputs."""
from __future__ import annotations

import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps


def positive(value: str) -> int:
    number = int(value)
    if number < 1:
        raise argparse.ArgumentTypeError("must be a positive integer")
    return number


def load_image(path: Path, page: int, width: int) -> Image.Image:
    if path.suffix.lower() == ".pdf":
        try:
            import fitz
        except ImportError as exc:
            raise RuntimeError("PDF input requires PyMuPDF (pip install pymupdf)") from exc
        with fitz.open(path) as doc:
            if page > len(doc):
                raise ValueError(f"{path.name}: page {page} exceeds {len(doc)} pages")
            sheet = doc[page - 1]
            pix = sheet.get_pixmap(matrix=fitz.Matrix(width / sheet.rect.width,
                                                       width / sheet.rect.width), alpha=False)
            return Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
    with Image.open(path) as source:
        rgba = ImageOps.exif_transpose(source).convert("RGBA")
        white = Image.new("RGBA", rgba.size, "white")
        white.alpha_composite(rgba)
        return white.convert("RGB")


def scaled(image: Image.Image, width: int) -> Image.Image:
    height = max(1, round(image.height * width / image.width))
    return image.resize((width, height), Image.Resampling.LANCZOS)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--before", type=Path, required=True)
    parser.add_argument("--after", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--width", type=positive, default=1400)
    parser.add_argument("--before-page", type=positive, default=1)
    parser.add_argument("--after-page", type=positive, default=1)
    parser.add_argument("--before-label", default="Before")
    parser.add_argument("--after-label", default="After")
    args = parser.parse_args()
    if args.output.exists():
        parser.error("output already exists; choose a new filename")
    if args.output.suffix.lower() != ".png":
        parser.error("output must be .png")
    for source in (args.before, args.after):
        if not source.is_file():
            parser.error(f"input not found: {source}")
        if source.resolve() == args.output.resolve():
            parser.error("output must differ from inputs")
    before = scaled(load_image(args.before, args.before_page, args.width), args.width)
    after = scaled(load_image(args.after, args.after_page, args.width), args.width)
    pad = max(12, args.width // 80)
    header = max(36, args.width // 28)
    gap = pad * 2
    canvas = Image.new("RGB", (args.width + pad * 2,
                               before.height + after.height + header * 2 + pad * 2 + gap), "white")
    draw = ImageDraw.Draw(canvas)
    size = max(14, header // 2)
    try:
        font = ImageFont.truetype("DejaVuSans.ttf", size)
    except OSError:
        try:
            font = ImageFont.truetype("arial.ttf", size)
        except OSError:
            font = ImageFont.load_default()
    y = pad
    for image, label in ((before, args.before_label), (after, args.after_label)):
        bbox = draw.textbbox((0, 0), label, font=font)
        if bbox[2] - bbox[0] > args.width:
            parser.error("label is too long for the selected width")
        draw.text((pad, y + (header - size) // 2), label, font=font, fill="#332E3A")
        y += header
        canvas.paste(image, (pad, y))
        y += image.height + gap
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with args.output.open("xb") as output:
        canvas.save(output, format="PNG")
    print(f"Saved {args.output} ({canvas.width} x {canvas.height}); inputs unchanged")


if __name__ == "__main__":
    main()
