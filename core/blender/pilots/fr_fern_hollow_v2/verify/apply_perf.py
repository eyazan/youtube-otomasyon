"""Run the repo's generic s3d.perf.freeze_invariant_stacks on the ORIGINAL anim_A.blend and save a copy.
Glow hidden in memory (same as the final). Usage: Blender -b anim_A.blend -P tools/apply_perf.py -- out.blend report.json"""
import bpy, sys, json, os, time
sys.path.insert(0, os.path.expanduser("~/yt3d-work/tools"))
import s3d_perf as perf
argv = sys.argv[sys.argv.index("--") + 1:]
bpy.data.objects["clog_glow"].hide_render = True
t = time.time()
rep = {"depsgraph_s_before": perf.depsgraph_cost()}
fz = perf.freeze_invariant_stacks()
rep["depsgraph_s_after"] = perf.depsgraph_cost()
rep["seconds"] = round(time.time() - t, 1)
rep["frozen_count"] = len(fz["frozen"]); rep["kept"] = fz["kept"]; rep["frames"] = fz["frames"]
rep["frozen_types"] = sorted({tuple(x["modifiers"]) for x in fz["frozen"]}, key=str)
rep["frozen_non_lattice"] = [x for x in fz["frozen"] if x["modifiers"] != ["LATTICE"]]
json.dump(rep, open(argv[1], "w"), indent=1, default=list)
bpy.ops.wm.save_as_mainfile(filepath=argv[0], copy=True)
print("PERF", json.dumps({k: rep[k] for k in ("depsgraph_s_before", "depsgraph_s_after", "seconds", "frozen_count", "kept")}))
