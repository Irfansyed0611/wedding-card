"""Cut floral clusters out of the reference frames into transparent sprites, plus a clean paper plate.

usage: python scripts/cutout.py frames public/bg preview.png   (needs numpy, pillow, scipy)
Edit `picks` below to choose which frame/region becomes each sprite.
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

frames_dir, out_dir, preview = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
out_dir.mkdir(parents=True, exist_ok=True)

load = lambda i: np.asarray(Image.open(frames_dir / f"frame-00-{i:02d}.0.png").convert("RGB")).astype(np.float32)

# Paper plate: frame 0 is empty above the bouquet; stretch that band to full height.
f0 = load(0)
H, W, _ = f0.shape
band = Image.fromarray(f0[:660].astype(np.uint8))
plate = np.asarray(band.resize((W, H), Image.LANCZOS)).astype(np.float32)
Image.fromarray(plate.astype(np.uint8)).save(out_dir / "paper.webp", quality=88)
plate_s = ndi.gaussian_filter(plate, sigma=(6, 6, 0))


def mask_for(frame):
    fs = ndi.gaussian_filter(frame, sigma=(1, 1, 0))
    mx, mn = frame.max(axis=2), frame.min(axis=2)
    sat = (mx - mn) / np.maximum(mx, 1)
    # Per-frame paper estimate: normalized blur over pixels that look like plain paper,
    # so uneven lighting/haze in this frame is not mistaken for foreground.
    lum = frame.mean(axis=2)
    paper = (sat < 0.08) & (np.abs(lum - ndi.median_filter(lum, size=25)) < 10)
    w = ndi.gaussian_filter(paper.astype(np.float32), 30)[..., None]
    bg = ndi.gaussian_filter(frame * paper[..., None], sigma=(30, 30, 0)) / np.maximum(w, 1e-3)
    diff = np.abs(fs - bg).max(axis=2)
    m = (diff > 16) | (sat > 0.13)
    m = ndi.binary_opening(m, iterations=1)
    m = ndi.binary_closing(m, iterations=1)
    # fill only small enclosed holes (petal interiors), never the gaps between twigs
    holes = ndi.binary_fill_holes(m) & ~m
    hl, hn = ndi.label(holes)
    if hn:
        hs = ndi.sum(holes, hl, range(1, hn + 1))
        m |= np.isin(hl, 1 + np.flatnonzero(hs < 350))
    lab, n = ndi.label(m)
    sizes = ndi.sum(m, lab, range(1, n + 1))
    keep = np.isin(lab, 1 + np.flatnonzero(sizes > 600))
    return keep


def save_sprite(frame, keep, box, name):
    y0, y1, x0, x1 = box
    alpha = ndi.gaussian_filter(keep.astype(np.float32), 1.2)[y0:y1, x0:x1]
    alpha = np.clip(alpha * 1.6, 0, 1)
    rgba = np.dstack([frame[y0:y1, x0:x1], alpha * 255]).astype(np.uint8)
    # trim fully transparent margins
    ys, xs = np.nonzero(rgba[..., 3] > 8)
    rgba = rgba[ys.min(): ys.max() + 1, xs.min(): xs.max() + 1]
    Image.fromarray(rgba).save(out_dir / f"{name}.webp", quality=90)
    return name, rgba.shape[1], rgba.shape[0], (x0 + xs.min()) / W, (y0 + ys.min()) / H


# (frame index, crop box y0,y1,x0,x1 in source px, sprite name)
picks = [
    (0, (560, H, 0, W), "bouquet-bottom"),
    (5, (600, H, 0, 300), "cluster-bottom-left"),
    (5, (330, 860, 300, W), "cluster-right"),
    (12, (0, 330, 0, 260), "corner-top-left"),
    (12, (440, H, 330, W), "corner-bottom-right"),
]

rows = []
tiles = []
for idx, box, name in picks:
    fr = load(idx)
    keep = mask_for(fr)
    rows.append(save_sprite(fr, keep, box, name))
    tiles.append(Image.open(out_dir / f"{name}.webp"))

for r in rows:
    print("%-22s %4dx%-4d  left=%.3f top=%.3f" % r)

# Preview: each sprite on a checkerboard so matte quality is visible.
pad, th = 12, 360
scaled = [t.resize((int(t.width * th / t.height), th)) for t in tiles]
sheet = Image.new("RGB", (sum(s.width for s in scaled) + pad * (len(scaled) + 1), th + 2 * pad), (40, 40, 40))
x = pad
for s in scaled:
    cb = Image.new("RGB", s.size, (200, 60, 160))
    d = ImageDraw.Draw(cb)
    for yy in range(0, s.height, 16):
        for xx in range(0, s.width, 16):
            if (xx // 16 + yy // 16) % 2:
                d.rectangle([xx, yy, xx + 15, yy + 15], fill=(60, 160, 200))
    cb.paste(s, (0, 0), s)
    sheet.paste(cb, (x, pad))
    x += s.width + pad
sheet.save(preview)
