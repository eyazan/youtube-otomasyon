import bpy, time
S = bpy.context.scene
def tf(f):
    t = time.time(); S.frame_set(f); dg = bpy.context.evaluated_depsgraph_get(); dg.update(); return time.time() - t
print("PROF base", [round(tf(f), 2) for f in (2, 3, 4)])
mods = [(o, m) for o in S.objects for m in o.modifiers]
from collections import Counter
print("PROF mods", Counter(m.type for o, m in mods))
for o, m in mods:
    if m.type == "BOOLEAN": m.show_render = m.show_viewport = False
print("PROF noBool", [round(tf(f), 2) for f in (5, 6)])
for o, m in mods:
    if m.type == "LATTICE": m.show_render = m.show_viewport = False
print("PROF noBool+noLat", [round(tf(f), 2) for f in (7, 8)])
for o, m in mods:
    if m.type in ("SUBSURF", "DISPLACE"): m.show_render = m.show_viewport = False
print("PROF noBool+noLat+noSub", [round(tf(f), 2) for f in (9, 10)])
ad = [(x.id_data.name, len(x.action.fcurves) if x.action else 0) for x in [m.node_tree.animation_data for m in bpy.data.materials if m.node_tree] if x]
print("PROF mat anim", ad[:20])
print("PROF objs", len(S.objects), "animated", sum(1 for o in S.objects if o.animation_data))
