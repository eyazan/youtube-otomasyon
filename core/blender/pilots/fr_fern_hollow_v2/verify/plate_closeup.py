"""Macro test of the tie plate: put the camera 1.7 m in front of the plate (it faces -y), lens 38, frame 120.
Optional freeze of the plate (arg 'freeze'). Usage: Blender -b anim_A.blend -P plate_closeup.py -o <out> -f 120 -- [freeze]"""
import bpy, sys
from mathutils import Vector
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
S = bpy.context.scene
bpy.data.objects["clog_glow"].hide_render = True
S.frame_set(120)
p = bpy.data.objects["tie_plate"]
if "freeze" in argv:
    dg = bpy.context.evaluated_depsgraph_get()
    me = bpy.data.meshes.new_from_object(p.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
    p.modifiers.clear(); p.data = me
    print("PLATE frozen")
cam = S.camera
cam.animation_data_clear(); cam.data.animation_data_clear()
for c in list(cam.constraints): cam.constraints.remove(c)
c = sum((p.matrix_world @ Vector(v) for v in p.bound_box), Vector()) / 8
cam.location = c + Vector((0.3, -1.7, 0.45))
cam.rotation_mode = "QUATERNION"; cam.rotation_quaternion = (c - cam.location).to_track_quat("-Z", "Y")
cam.data.lens = 38; cam.data.dof.use_dof = False
print("PLATE cam", tuple(round(x, 2) for x in cam.location))
