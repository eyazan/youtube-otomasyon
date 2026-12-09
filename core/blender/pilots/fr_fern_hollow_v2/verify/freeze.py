import bpy, time
S = bpy.context.scene
S.frame_set(120)
n_lat = 0
for o in list(S.objects):
    for m in list(o.modifiers):
        if m.type == "LATTICE":
            o.modifiers.remove(m); n_lat += 1
for o in list(S.objects):
    if any(m.type == "BOOLEAN" for m in o.modifiers):
        dg = bpy.context.evaluated_depsgraph_get(); ev = o.evaluated_get(dg)
        me = bpy.data.meshes.new_from_object(ev, preserve_all_data_layers=True, depsgraph=dg)
        o.modifiers.clear(); o.data = me
        print("FREEZE", o.name, len(me.polygons), "parent", o.parent.name if o.parent else None)
print("FREEZE lattice removed", n_lat)
S.frame_set(1)
t = time.time(); S.frame_set(2); bpy.context.evaluated_depsgraph_get().update()
print("FREEZE frame_set", round(time.time() - t, 3))
out = bpy.data.filepath.replace("anim_A.blend", "anim_A_fast.blend")
bpy.ops.wm.save_as_mainfile(filepath=out, copy=True)
print("FREEZE saved", out)
