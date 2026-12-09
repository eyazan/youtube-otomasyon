"""Headless entry point (no UI, no MCP): build a scene and render frames with resume.

  python core/blender/run.py <scene_module> <workdir> [--profile preview|production] [--stills 0.5,3,8]
                             [--frames a-b] [--save-blend]
<workdir>/narration.json comes from core/blender/narrate.js. Frames go to <workdir>/frames_<profile>/.
Works with the `bpy` wheel (python) or a Blender binary: blender -b --python run.py -- <args>.
"""
import argparse, importlib, json, os, sys, time
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "scenes"))
import bpy  # noqa: E402
from s3d import perf, render  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else sys.argv[1:]
ap = argparse.ArgumentParser()
ap.add_argument("scene"); ap.add_argument("work")
ap.add_argument("--profile", default="preview")
ap.add_argument("--stills", default="")
ap.add_argument("--frames", default="")
ap.add_argument("--save-blend", action="store_true")
ap.add_argument("--samples", type=int, default=0, help="override EEVEE samples (benchmark: 4 looks like 16 here)")
ap.add_argument("--no-freeze", action="store_true",
                help="skip s3d.perf.freeze_invariant_stacks (on by default: bakes boolean/lattice stacks whose result never changes)")
a = ap.parse_args(argv)

tl = json.load(open(os.path.join(a.work, "narration.json")))
ident = {}
cfg = os.path.join(HERE, "..", "..", "config", "blender-channels.json")
mod = importlib.import_module(a.scene)
spec_path = os.path.join(HERE, "scenes", a.scene + ".json")
if os.path.exists(cfg) and os.path.exists(spec_path):
    ch = json.load(open(spec_path)).get("channel")
    ident = json.load(open(cfg)).get("channels", {}).get(ch, {}).get("light", {})
t0 = time.time()
info = mod.build(tl, a.profile, ident)
if a.samples:
    bpy.context.scene.eevee.taa_render_samples = a.samples
info["build_seconds"] = round(time.time() - t0, 1)
if not a.no_freeze:  # 9 Ara 2026: a per-frame EXACT boolean cost ~115 s of a 121 s frame on the M1
    t1 = time.time()
    info["depsgraph_s_before"] = perf.depsgraph_cost()
    info["freeze"] = perf.freeze_invariant_stacks()
    info["depsgraph_s_after"] = perf.depsgraph_cost()
    info["freeze"]["seconds"] = round(time.time() - t1, 1)
json.dump(info, open(os.path.join(a.work, "scene_info.json"), "w"), indent=1)
print("built", info)
if a.save_blend:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(a.work, a.scene + ".blend"))
s = bpy.context.scene
if a.stills:
    os.makedirs(os.path.join(a.work, "stills"), exist_ok=True)
    for t in a.stills.split(","):
        fr = int(round(float(t) * 30)) + 1
        s.frame_set(fr); s.render.filepath = os.path.join(a.work, "stills", f"t{float(t):06.2f}.png")
        t1 = time.time(); bpy.ops.render.render(write_still=True); print("still", t, round(time.time() - t1, 2), "s")
else:
    lo, hi = (int(x) for x in a.frames.split("-")) if a.frames else (None, None)
    res = render.frames(os.path.join(a.work, f"frames_{a.profile}"), lo, hi)
    print("render", res)
    json.dump(res, open(os.path.join(a.work, f"render_{a.profile}.json"), "w"))
