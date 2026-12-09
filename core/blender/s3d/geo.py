"""Procedural modeling: primitives with bevels, structural members, terrain, scattered trees."""
import math, random
import bpy, bmesh
from mathutils import Vector


def _link(obj, parent=None):
    bpy.context.scene.collection.objects.link(obj)
    if parent:
        obj.parent = parent
    return obj


def box(name, size, loc=(0, 0, 0), mat=None, rot=(0, 0, 0), bevel=0.0, parent=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts:
        v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    bm.to_mesh(me); bm.free()
    ob = _link(bpy.data.objects.new(name, me), parent)
    ob.location = loc; ob.rotation_euler = rot
    if bevel:
        md = ob.modifiers.new("bevel", "BEVEL"); md.width = bevel; md.segments = 2
    if mat:
        me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = False
    return ob


def cyl(name, r, h, loc=(0, 0, 0), mat=None, rot=(0, 0, 0), verts=24, parent=None):
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=h)
    bm.to_mesh(me); bm.free()
    ob = _link(bpy.data.objects.new(name, me), parent)
    ob.location = loc; ob.rotation_euler = rot
    if mat:
        me.materials.append(mat)
    for p in me.polygons:
        p.use_smooth = True
    return ob


def member(name, a, b, w, d, mat=None, parent=None, flange=True):
    """Steel member from point a to b. flange=True builds a welded box/I look: web + two flanges."""
    a, b = Vector(a), Vector(b)
    L = (b - a).length
    root = bpy.data.objects.new(name, None)
    _link(root, parent)
    root.location = (a + b) / 2
    root.rotation_mode = "QUATERNION"
    root.rotation_quaternion = (b - a).to_track_quat("Z", "Y")
    if flange:
        box(name + "_web", (w * 0.18, d, L), (0, 0, 0), mat, parent=root)
        box(name + "_f1", (w, d * 0.16, L), (0, d / 2, 0), mat, parent=root)
        box(name + "_f2", (w, d * 0.16, L), (0, -d / 2, 0), mat, parent=root)
    else:
        box(name + "_b", (w, d, L), (0, 0, 0), mat, parent=root)
    return root


def terrain(name, size, res, height_fn, mat=None):
    """Grid mesh displaced by height_fn(x, y) -> z (pure Python, deterministic)."""
    me = bpy.data.meshes.new(name)
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=res, y_segments=res, size=size / 2)
    for v in bm.verts:
        v.co.z = height_fn(v.co.x, v.co.y)
    bm.to_mesh(me); bm.free()
    for p in me.polygons:
        p.use_smooth = True
    ob = _link(bpy.data.objects.new(name, me))
    if mat:
        me.materials.append(mat)
    return ob


def tree(name, loc, h, trunk_mat, leaf_mat, seed=0, bare=False):
    """Low-poly conifer (or bare winter tree): trunk + stacked cones, jittered so no two match."""
    rnd = random.Random(seed)
    root = _link(bpy.data.objects.new(name, None))
    root.location = loc
    root.rotation_euler = (rnd.uniform(-0.05, 0.05), rnd.uniform(-0.05, 0.05), rnd.uniform(0, 6.28))
    cyl(name + "_t", h * 0.035, h * (0.9 if bare else 0.4), (0, 0, h * (0.45 if bare else 0.2)), trunk_mat, verts=6, parent=root)
    if bare:
        for i in range(5):
            a = rnd.uniform(0, 6.28); z = h * rnd.uniform(0.4, 0.85); L = h * rnd.uniform(0.2, 0.35)
            member(f"{name}_br{i}", (0, 0, z), (math.cos(a) * L, math.sin(a) * L, z + L * 0.8), h * 0.02, h * 0.02, trunk_mat, parent=root, flange=False)
        return root
    for i in range(3):
        r = h * (0.28 - i * 0.07) * rnd.uniform(0.9, 1.1)
        me = bpy.data.meshes.new(f"{name}_c{i}")
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=7, radius1=r, radius2=0, depth=h * 0.45)
        bm.to_mesh(me); bm.free()
        c = bpy.data.objects.new(f"{name}_c{i}", me); _link(c, root)
        c.location = (0, 0, h * (0.45 + i * 0.18)); me.materials.append(leaf_mat)
    return root


def torus(name, R, r, loc=(0, 0, 0), mat=None, parent=None):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=64, minor_segments=10, location=loc)
    ob = bpy.context.active_object; ob.name = name
    if parent:
        ob.parent = parent
    if mat:
        ob.data.materials.append(mat)
    return ob
