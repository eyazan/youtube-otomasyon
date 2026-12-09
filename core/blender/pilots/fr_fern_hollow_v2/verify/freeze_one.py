"""Isolation test: freeze ONE named object (new_from_object at a given frame) in memory, then render.
Usage: Blender -b anim_A.blend -P freeze_one.py -o <out> -f 140 -- <name> <freeze_frame>"""
import bpy, sys
argv = sys.argv[sys.argv.index("--") + 1:]
name, ff = argv[0], int(argv[1])
S = bpy.context.scene
bpy.data.objects["clog_glow"].hide_render = True
S.frame_set(ff); dg = bpy.context.evaluated_depsgraph_get(); o = bpy.data.objects[name]
me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
print("ONE", name, [m.type for m in o.modifiers], "subsurf levels", [(m.levels, m.render_levels) for m in o.modifiers if m.type == "SUBSURF"])
o.modifiers.clear(); o.data = me
S.frame_set(1)
