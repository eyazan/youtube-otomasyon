"""Camera clearance: per frame, distance from the camera to the nearest visible mesh surface, and whether the
camera point lies inside a closed mesh (odd ray-crossing count). Usage: Blender -b X.blend -P cam_clearance.py -- a-b out.json"""
import bpy, sys, json
from mathutils import Vector
argv = sys.argv[sys.argv.index("--") + 1:]
a, b = (int(x) for x in argv[0].split("-")); out = argv[1]
S = bpy.context.scene; cam = S.camera; res = {}
for f in range(a, b + 1):
    S.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); p = cam.matrix_world.translation.copy()
    best = (1e9, None)
    for o in S.objects:
        if o.type != "MESH" or o.hide_render: continue
        ev = o.evaluated_get(dg); mw = ev.matrix_world
        # quick reject by bounding sphere
        c = mw @ (sum((Vector(v) for v in ev.bound_box), Vector()) / 8); r = max((mw @ Vector(v) - c).length for v in ev.bound_box)
        if (p - c).length - r > best[0]: continue
        ok, loc, nrm, idx = ev.closest_point_on_mesh(mw.inverted() @ p)
        if ok:
            d = (mw @ loc - p).length
            if d < best[0]: best = (d, o.name)
    # inside test: count crossings along +Z
    n = 0; q = p.copy()
    for _ in range(50):
        hit, loc, nrm, idx, ob, m = S.ray_cast(dg, q, Vector((0, 0, 1)))
        if not hit: break
        n += 1; q = loc + Vector((0, 0, 1e-4))
    res[f] = {"nearest_m": round(best[0], 3), "nearest_obj": best[1], "cam": [round(x, 2) for x in p], "z_crossings": n}
    print("CLR", f, res[f], flush=True)
json.dump(res, open(out, "w"), indent=1)
