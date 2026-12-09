"""Render a scene in chunks, each in a fresh Blender process (crash isolation + resume).

  python3 core/blender/render_queue.py <python-or-blender> <scene> <workdir> [--chunk 12] [--samples N] [--profile preview]

Why: long renders in one process can crash (seen: segfault every ~17 frames with software GL).
Each chunk re-uses already rendered frames (render.frames skips existing PNGs), retries a failed
chunk up to 3 times, and appends to <workdir>/queue.log. Max one render process at a time.
"""
import argparse, json, os, subprocess, sys, time

ap = argparse.ArgumentParser()
ap.add_argument("exe"); ap.add_argument("scene"); ap.add_argument("work")
ap.add_argument("--chunk", type=int, default=12); ap.add_argument("--samples", type=int, default=0)
ap.add_argument("--profile", default="preview")
a = ap.parse_args()
here = os.path.dirname(os.path.abspath(__file__))
run = os.path.join(here, "run.py")
info_p = os.path.join(a.work, "scene_info.json")
base = [a.exe] + ([] if a.exe.endswith(("python", "python3")) else ["-b", "--python"]) + [run] + ([] if a.exe.endswith(("python", "python3")) else ["--"])
args = [a.scene, a.work, "--profile", a.profile] + (["--samples", str(a.samples)] if a.samples else [])
if not os.path.exists(info_p):
    subprocess.run(base + args + ["--frames", "1-1"], check=True, capture_output=True)
end = int(round(json.load(open(info_p))["duration"] * 30)) + 1
out = os.path.join(a.work, f"frames_{a.profile}")
log = open(os.path.join(a.work, "queue.log"), "a")
t0 = time.time()
for lo in range(1, end + 1, a.chunk):
    hi = min(end, lo + a.chunk - 1)
    if all(os.path.exists(os.path.join(out, f"{f:05d}.png")) for f in range(lo, hi + 1)):
        continue
    for attempt in range(3):
        r = subprocess.run(base + args + ["--frames", f"{lo}-{hi}"], capture_output=True, text=True)
        missing = [f for f in range(lo, hi + 1) if not os.path.exists(os.path.join(out, f"{f:05d}.png"))]
        log.write(f"{time.strftime('%H:%M:%S')} chunk {lo}-{hi} attempt {attempt + 1} exit {r.returncode} missing {len(missing)}\n"); log.flush()
        if not missing:
            break
    else:
        print("FAILED chunk", lo, hi); sys.exit(1)
print(json.dumps({"frames": end, "seconds": round(time.time() - t0, 1)}))
