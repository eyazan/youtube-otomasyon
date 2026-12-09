import bpy
bpy.data.objects["clog_glow"].hide_render = True  # in-memory only; the original .blend is not saved
print("GLOW hidden (not saved)")
