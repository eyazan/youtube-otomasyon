"""Frame-by-frame render with resume: existing PNGs are skipped, so a crash or a usage limit never
forces a full re-render. Writes progress.json next to the frames."""
import json, os, time
import bpy


def frames(out_dir, start=None, end=None, every=1):
    s = bpy.context.scene
    os.makedirs(out_dir, exist_ok=True)
    a = start or s.frame_start; b = end or s.frame_end
    done = skipped = 0; t0 = time.time()
    prog = os.path.join(out_dir, "progress.json")
    for fr in range(a, b + 1, every):
        path = os.path.join(out_dir, f"{fr:05d}.png")
        if os.path.exists(path) and os.path.getsize(path) > 0:
            skipped += 1
            continue
        s.frame_set(fr)
        s.render.filepath = path
        for attempt in range(3):  # retry transient GPU/driver failures
            try:
                bpy.ops.render.render(write_still=True)
                break
            except RuntimeError:
                if attempt == 2:
                    raise
        done += 1
        if done % 10 == 0 or fr == b:
            el = time.time() - t0
            json.dump({"frame": fr, "end": b, "rendered": done, "skipped": skipped, "sec_per_frame": round(el / done, 3)}, open(prog, "w"))
    el = time.time() - t0
    return {"rendered": done, "skipped": skipped, "seconds": round(el, 1), "sec_per_frame": round(el / done, 3) if done else None}
