"""Per-object shading state at one frame: world verts, corner normals, smooth flags, material per slot.
Usage: Blender -b X.blend -P dump_shading.py -- <frame> <out.npz>"""
import bpy, sys
import numpy as np
argv = sys.argv[sys.argv.index("--") + 1:]
f, out = int(argv[0]), argv[1]
S = bpy.context.scene; S.frame_set(f); dg = bpy.context.evaluated_depsgraph_get()
data = {}
for o in S.objects:
    if o.type != "MESH" or o.hide_render: continue
    ev = o.evaluated_get(dg); me = ev.to_mesh()
    n = len(me.vertices)
    co = np.empty(n * 3); me.vertices.foreach_get("co", co)
    cn = np.empty(len(me.loops) * 3); me.corner_normals.foreach_get("vector", cn) if hasattr(me, "corner_normals") else None
    sm = np.empty(len(me.polygons), dtype=bool); me.polygons.foreach_get("use_smooth", sm)
    mi = np.empty(len(me.polygons), dtype=np.int32); me.polygons.foreach_get("material_index", mi)
    mats = "|".join((s.material.name if s.material else "-") + ":" + s.link for s in o.material_slots)
    data[o.name + "#co"] = co; data[o.name + "#cn"] = cn; data[o.name + "#sm"] = sm; data[o.name + "#mi"] = mi
    data[o.name + "#mats"] = np.array([mats])
    ev.to_mesh_clear()
np.savez_compressed(out, **data)
print("SHADE done", len(data) // 5)
