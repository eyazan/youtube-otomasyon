"""Pixel comparison of frame pairs (run with Blender's python, which has numpy).
Usage: python compare_frames.py <out.json> <label> <dirA> <dirB> <frame,frame,...> [--heat <dir>]
Metrics per frame: SSIM (luma, 8x8 box windows), PSNR, mean/max abs diff, pixels changed by >12/255, and the
bounding box of the changed pixels. With --heat, writes an amplified diff image per frame.
"""
import json, subprocess, sys, os
import numpy as np
W, H = 1080, 1920

def load(p):
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", p, "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(H, W, 3).astype(np.float64)

def box(x, k=8):
    c = np.cumsum(np.cumsum(np.pad(x, ((1, 0), (1, 0))), 0), 1)
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)

def ssim(a, b):
    ya = a @ [0.299, 0.587, 0.114]; yb = b @ [0.299, 0.587, 0.114]
    C1, C2 = (0.01 * 255) ** 2, (0.03 * 255) ** 2
    ma, mb = box(ya), box(yb); va = box(ya * ya) - ma * ma; vb = box(yb * yb) - mb * mb; cv = box(ya * yb) - ma * mb
    s = ((2 * ma * mb + C1) * (2 * cv + C2)) / ((ma * ma + mb * mb + C1) * (va + vb + C2))
    return float(s.mean()), float(s.min())

out, label, A, B, frames = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
frames = list(range(int(frames.split("-")[0]), int(frames.split("-")[1]) + 1)) if "-" in frames else [int(x) for x in frames.split(",")]
heat = sys.argv[sys.argv.index("--heat") + 1] if "--heat" in sys.argv else None
res = json.load(open(out)) if os.path.exists(out) else {}
res[label] = {}
for f in frames:
    a, b = load(f"{A}/{f:05d}.png"), load(f"{B}/{f:05d}.png")
    d = np.abs(a - b).max(2); mse = float(((a - b) ** 2).mean())
    ch = d > 12; ys, xs = np.nonzero(ch)
    sm, smin = ssim(a, b)
    res[label][f] = {"ssim_mean": round(sm, 5), "ssim_min_window": round(smin, 4), "psnr_db": round(10 * np.log10(255 ** 2 / mse), 2) if mse else "inf",
                     "mean_abs": round(float(d.mean()), 3), "max_abs": int(d.max()), "px_changed_gt12": int(ch.sum()),
                     "changed_bbox_xywh": [int(xs.min()), int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)] if len(xs) else None}
    if heat:
        os.makedirs(heat, exist_ok=True)
        img = np.clip(d * 8, 0, 255).astype(np.uint8)
        subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{W}x{H}", "-i", "-", "-vf", "scale=360:-1",
                        f"{heat}/{label}_{f:05d}.png"], input=img.tobytes(), check=True)
    print(label, f, res[label][f], flush=True)
json.dump(res, open(out, "w"), indent=1)
