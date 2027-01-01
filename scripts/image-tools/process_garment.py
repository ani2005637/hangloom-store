"""
Free local garment image processing pipeline (Python + OpenCV + Pillow + RMBG/rembg).
Zero paid APIs. Processes a garment photo locally:
  1. Removes studio background with open-source rembg (u2net / bria-rmbg).
  2. Cleans stray edge islands with OpenCV connected components.
  3. Crops tightly with balanced padding and saves transparent WebP.

Usage:
  python scripts/image-tools/process_garment.py assets/photos/men-polo.jpg public/garments/men-polo.webp
"""
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image
from rembg import new_session, remove


def clean_largest_component(rgba: np.ndarray) -> np.ndarray:
    alpha = (rgba[:, :, 3] > 35).astype(np.uint8)
    num_labels, labels, stats, _ = cv2.connectedComponentsWithStats(alpha, connectivity=8)
    if num_labels <= 1:
        return rgba
    largest = 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))
    keep = (labels == largest).astype(np.uint8)
    out = rgba.copy()
    out[:, :, 3] = np.where(keep == 1, out[:, :, 3], 0)
    return out


def trim_with_padding(rgba: np.ndarray, pad: int = 12) -> np.ndarray:
    ys, xs = np.where(rgba[:, :, 3] > 20)
    if len(xs) == 0 or len(ys) == 0:
        return rgba
    h, w = rgba.shape[:2]
    x0 = max(0, int(xs.min()) - pad)
    x1 = min(w, int(xs.max()) + pad + 1)
    y0 = max(0, int(ys.min()) - pad)
    y1 = min(h, int(ys.max()) + pad + 1)
    return rgba[y0:y1, x0:x1]


def process(src: Path, dst: Path, model_name: str = "u2net"):
    img = Image.open(src).convert("RGB")
    session = new_session(model_name)
    cut = remove(img, session=session)
    rgba = np.array(cut)
    rgba = clean_largest_component(rgba)
    rgba = trim_with_padding(rgba, pad=12)
    dst.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(rgba).save(dst, format="WEBP", quality=88, method=6)
    print(f"Saved clean cutout: {dst} ({rgba.shape[1]}x{rgba.shape[0]})")


if __name__ == "__main__":
    if len(sys.argv) < 3:
        print("Usage: python process_garment.py <input> <output.webp> [u2net|bria-rmbg]")
        sys.exit(1)
    model = sys.argv[3] if len(sys.argv) > 3 else "u2net"
    process(Path(sys.argv[1]), Path(sys.argv[2]), model_name=model)
