import bpy
o = bpy.data.objects["clog_glow"]
o.hide_render = True
print("GLOW hidden", o.hide_render, "anim", bool(o.animation_data))
bpy.ops.wm.save_mainfile()
