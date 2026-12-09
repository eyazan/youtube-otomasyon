import bpy
bpy.context.scene.render.use_motion_blur = False
bpy.data.objects["clog_glow"].hide_render = True
print("MB off")
