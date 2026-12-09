"""Dump per-frame scene state for verification (run on a .blend in background).
Usage: Blender -b X.blend -P tools/dump_state.py -- <out_dir> [glow]
 - state.json: per frame, every object's world matrix, hide_render, camera lens/fstop, accent emission
 - mesh_<frame>.npz: evaluated world-space vertices of every mesh object that has modifiers in the file
 - glow.json (with 'glow'): per frame projected pixel area / on-screen / unoccluded samples of clog_glow
"""
import bpy, sys, json, os
import numpy as np
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view

argv = sys.argv[sys.argv.index("--") + 1:]
out = argv[0]; os.makedirs(out, exist_ok=True)
S = bpy.context.scene; cam = S.camera
FR = [1, 10, 20, 32, 40, 48, 60, 75, 90, 105, 120, 135, 150]
CHECK = ["tie_plate", "leg-1-1"]  # plus every object that had a LATTICE/BOOLEAN modifier in the original
state = {}
for f in FR:
    S.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
    st = {"cam_lens": cam.data.lens, "fstop": cam.data.dof.aperture_fstop, "cam": [list(r) for r in cam.matrix_world],
          "objs": {o.name: [round(v, 6) for r in o.matrix_world for v in r] for o in S.objects},
          "hidden": sorted(o.name for o in S.objects if o.hide_render)}
    try:
        st["accent"] = bpy.data.materials["accent"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value
    except Exception:
        st["accent"] = None
    state[f] = st
    arrs = {}
    for o in S.objects:
        if o.type != "MESH": continue
        if not (o.name in CHECK or o.name.startswith(("deck", "girder", "leg", "tie", "bolt", "rail", "super", "clog", "puddle", "foot"))):
            continue
        ev = o.evaluated_get(dg); me = ev.to_mesh()
        co = np.empty(len(me.vertices) * 3, dtype=np.float64); me.vertices.foreach_get("co", co); co = co.reshape(-1, 3)
        M = np.array(ev.matrix_world); co = co @ M[:3, :3].T + M[:3, 3]
        arrs[o.name] = co.astype(np.float32); ev.to_mesh_clear()
    np.savez_compressed(f"{out}/mesh_{f:03d}.npz", **arrs)
json.dump(state, open(f"{out}/state.json", "w"))

if len(argv) > 1 and argv[1] == "glow":
    g = bpy.data.objects["clog_glow"]; W, H = S.render.resolution_x, S.render.resolution_y
    me = g.data; pts = [g.matrix_world @ v.co for v in me.vertices]
    res = {}
    for f in range(1, S.frame_end + 1 if S.frame_end >= 150 else 151):
        S.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
        pts = [g.matrix_world @ v.co for v in me.vertices]
        prj = [world_to_camera_view(S, cam, p) for p in pts]
        inside = [p for p in prj if 0 <= p.x <= 1 and 0 <= p.y <= 1 and p.z > 0]
        xs = [p.x * W for p in prj if p.z > 0]; ys = [p.y * H for p in prj if p.z > 0]
        area = (max(xs) - min(xs)) * (max(ys) - min(ys)) if xs else 0.0
        # occlusion: cast from camera to each vertex; visible if the first hit is the glow itself (or nothing before it)
        co = cam.matrix_world.translation; vis = 0
        for p in pts:
            d = p - co; L = d.length; d.normalize()
            hit, loc, nrm, idx, ob, mtx = S.ray_cast(dg, co, d, distance=L + 0.01)
            if hit and ob is not None and ob.original.name == "clog_glow": vis += 1
        res[f] = {"onscreen_pts": len(inside), "bbox_px": round(area, 1), "unoccluded_pts": vis, "n": len(pts)}
    json.dump(res, open(f"{out}/glow.json", "w"))
print("DUMP done", out)
