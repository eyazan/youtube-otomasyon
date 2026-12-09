"""Fern Hollow v2 look-dev + 5 s preview (Blender 5.3, EEVEE on Apple Metal).

  Blender -b --factory-startup -P fh_v2.py -- --style A --mode stills --shots hook,foot --out DIR
  Blender -b --factory-startup -P fh_v2.py -- --style A --mode anim --frames 1-150 --out DIR

Assets: ~/yt3d-work/assets (Poly Haven CC0; licences in assets/licenses.json).
Animation is baked as one LINEAR key per frame from closed-form functions of time (exact, resumable,
motion-blur safe). Story timing follows STORYBOARD-v2.md (S1 flash-forward fall, S2 rewind, S3 drain).
"""
import bpy, bmesh, math, random, sys, os, json, time
from mathutils import Vector, Quaternion

W = os.path.expanduser("~/yt3d-work"); A = W + "/assets"
argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
opt = {"style": "A", "mode": "stills", "shots": "hook,foot", "frames": "1-150", "out": W + "/fr-fern-hollow-v2/out",
       "res": "1080x1920", "samples": "64", "save": "", "rust": "1.0"}
for i in range(0, len(argv) - 1, 2):
    opt[argv[i].lstrip("-")] = argv[i + 1]
STYLE = opt["style"]; FPS = 30
RX, RY = (int(v) for v in opt["res"].split("x"))
DECK_Z = 35.5; HALF_W = 7.3; GIRDER_Y = 5.2
LEG_TOP_X, LEG_FOOT_X = 26.0, 46.0
rnd = random.Random(7)


def fr(t): return int(round(t * FPS)) + 1
def smooth(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def ground_h(x, y): return 36 * smooth((abs(x) - 32) / 30) + 0.6 * math.sin(x * 0.11 + y * 0.07) + 0.4 * math.sin(y * 0.19)


# ---------------------------------------------------------------- materials
def _img(nt, path, non_color, vec):
    t = nt.nodes.new("ShaderNodeTexImage"); t.image = bpy.data.images.load(path, check_existing=True)
    t.projection = "BOX"; t.projection_blend = 0.25
    if non_color: t.image.colorspace_settings.name = "Non-Color"
    nt.links.new(vec, t.inputs["Vector"]); return t


def _maps(tex):
    d = f"{A}/tex/{tex}"; out = {}
    for f in os.listdir(d):
        for k in ("Diffuse", "Rough", "nor_gl", "Displacement", "arm", "Metal", "AO"):
            if f"_{k}_" in f: out[k] = os.path.join(d, f)
    return out


def pbr_layer(nt, tex, scale, vec_src):
    """Returns dict of sockets (color, rough, normal_color, disp, metal) for a Poly Haven texture set."""
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale,) * 3
    nt.links.new(vec_src, mp.inputs["Vector"]); v = mp.outputs[0]; m = _maps(tex); s = {}
    s["color"] = _img(nt, m["Diffuse"], False, v).outputs["Color"]
    if "Rough" in m: s["rough"] = _img(nt, m["Rough"], True, v).outputs["Color"]
    elif "arm" in m:
        sep = nt.nodes.new("ShaderNodeSeparateColor"); nt.links.new(_img(nt, m["arm"], True, v).outputs["Color"], sep.inputs[0]); s["rough"] = sep.outputs[1]; s["metal"] = sep.outputs[2]
    if "Metal" in m: s["metal"] = _img(nt, m["Metal"], True, v).outputs["Color"]
    if "nor_gl" in m: s["nor"] = _img(nt, m["nor_gl"], True, v).outputs["Color"]
    if "Displacement" in m: s["disp"] = _img(nt, m["Displacement"], True, v).outputs["Color"]
    return s


def new_mat(name):
    m = bpy.data.materials.new(name); m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes["Principled BSDF"]


def coords(nt): return nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]


def finish(nt, bsdf, col, rough, nor, disp=None, bump=1.0, metal=None, tint=None):
    L = nt.links.new
    if tint is not None:
        mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.blend_type = "MULTIPLY"; mix.inputs[0].default_value = 1.0
        L(col, mix.inputs[6]); mix.inputs[7].default_value = (*tint, 1); col = mix.outputs[2]
    L(col, bsdf.inputs["Base Color"])
    if rough is not None: L(rough, bsdf.inputs["Roughness"])
    if metal is not None: L(metal, bsdf.inputs["Metallic"])
    nm = nt.nodes.new("ShaderNodeNormalMap"); L(nor, nm.inputs["Color"])
    if disp is not None:
        b = nt.nodes.new("ShaderNodeBump"); b.inputs["Strength"].default_value = 0.35 * bump; b.inputs["Distance"].default_value = 0.02
        L(disp, b.inputs["Height"]); L(nm.outputs[0], b.inputs["Normal"]); L(b.outputs[0], bsdf.inputs["Normal"])
    else:
        L(nm.outputs[0], bsdf.inputs["Normal"])


def mat_simple(name, tex, scale, metal=0.0, tint=None, bump=1.0, sat=None):
    m, nt, b = new_mat(name); s = pbr_layer(nt, tex, scale, coords(nt))
    if sat is not None:
        hs = nt.nodes.new("ShaderNodeHueSaturation"); hs.inputs["Saturation"].default_value = sat; hs.inputs["Value"].default_value = 0.75
        nt.links.new(s["color"], hs.inputs["Color"]); s["color"] = hs.outputs[0]
    finish(nt, b, s["color"], s.get("rough"), s["nor"], s.get("disp"), bump, s.get("metal"), tint)
    if metal and "metal" not in s: b.inputs["Metallic"].default_value = metal
    return m


def mat_weathering_steel(name, rust_amount=0.6, foot_z=None, detail=1.0):
    """Painted steel that has failed: paint layer (rusty_painted_metal) blended to heavy scale (rust_coarse_01)
    by a mask = noise x height-above-foot (water runs down and sits at the foot). Rust is structure, not tint:
    it changes roughness, normal, bump height and kills the paint's specular."""
    m, nt, b = new_mat(name); L = nt.links.new; co = coords(nt)
    paint = pbr_layer(nt, "rusty_painted_metal", 0.6 * detail, co); scale = pbr_layer(nt, "rust_coarse_01", 1.1 * detail, co)
    noise = nt.nodes.new("ShaderNodeTexNoise"); noise.inputs["Scale"].default_value = 0.9; noise.inputs["Detail"].default_value = 8; noise.inputs["Roughness"].default_value = 0.65
    L(co, noise.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB"); L(noise.outputs["Fac"], ramp.inputs[0])
    amt = nt.nodes.new("ShaderNodeValue"); amt.name = "rust_amount"; amt.outputs[0].default_value = rust_amount
    # mask = smoothstep(1 - amount*1.3, ..) over noise, boosted near the foot (object -Z end)
    sep = nt.nodes.new("ShaderNodeSeparateXYZ"); L(co, sep.inputs[0])
    grad = nt.nodes.new("ShaderNodeMapRange"); grad.inputs["From Min"].default_value = 0.0; grad.inputs["From Max"].default_value = 9.0
    grad.inputs["To Min"].default_value = 0.55; grad.inputs["To Max"].default_value = -0.25; L(sep.outputs[2], grad.inputs["Value"])
    add = nt.nodes.new("ShaderNodeMath"); add.operation = "ADD"; L(noise.outputs["Fac"], add.inputs[0]); L(grad.outputs[0], add.inputs[1])
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; L(add.outputs[0], mul.inputs[0]); L(amt.outputs[0], mul.inputs[1])
    mask = nt.nodes.new("ShaderNodeMapRange"); mask.inputs["From Min"].default_value = 0.45; mask.inputs["From Max"].default_value = 0.62; L(mul.outputs[0], mask.inputs["Value"])
    def mix(a, bb, rgba=True):
        x = nt.nodes.new("ShaderNodeMix"); x.data_type = "RGBA" if rgba else "FLOAT"; L(mask.outputs[0], x.inputs[0])
        if rgba: L(a, x.inputs[6]); L(bb, x.inputs[7]); return x.outputs[2]
        L(a, x.inputs[2]); L(bb, x.inputs[3]); return x.outputs[0]
    col = mix(paint["color"], scale["color"]); rough = mix(paint["rough"], scale["rough"], False)
    nor = mix(paint["nor"], scale["nor"]); disp = mix(paint["disp"], scale["disp"], False)
    finish(nt, b, col, rough, nor, disp, 1.6)
    b.inputs["Metallic"].default_value = 0.35
    return m


def mat_water(name):
    m, nt, b = new_mat(name); L = nt.links.new
    b.inputs["Base Color"].default_value = (0.03, 0.035, 0.03, 1); b.inputs["Roughness"].default_value = 0.02
    b.inputs["IOR"].default_value = 1.33; b.inputs["Transmission Weight"].default_value = 0.0
    b.inputs["Base Color"].default_value = (0.045, 0.04, 0.032, 1); b.inputs["Specular IOR Level"].default_value = 0.65
    n = nt.nodes.new("ShaderNodeTexNoise"); n.noise_dimensions = "4D"; n.inputs["Scale"].default_value = 9; n.name = "ripple"
    L(coords(nt), n.inputs["Vector"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.08; L(n.outputs["Fac"], bp.inputs["Height"]); L(bp.outputs[0], b.inputs["Normal"])
    return m


def mat_flat(name, rgb, rough=0.5, metal=0.0, emit=0.0):
    m, nt, b = new_mat(name); b.inputs["Base Color"].default_value = (*rgb, 1); b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    if emit: b.inputs["Emission Color"].default_value = (*rgb, 1); b.inputs["Emission Strength"].default_value = emit
    return m


def mat_volume(name, rgb, density):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    nt.nodes.remove(nt.nodes["Principled BSDF"]); v = nt.nodes.new("ShaderNodeVolumePrincipled")
    v.inputs["Color"].default_value = (*rgb, 1); v.inputs["Density"].default_value = density
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 1.6; nz.inputs["Detail"].default_value = 4
    gr = nt.nodes.new("ShaderNodeTexGradient"); gr.gradient_type = "SPHERICAL"
    tc = nt.nodes.new("ShaderNodeTexCoord"); nt.links.new(tc.outputs["Object"], gr.inputs[0]); nt.links.new(tc.outputs["Object"], nz.inputs[0])
    pw = nt.nodes.new("ShaderNodeMath"); pw.operation = "POWER"; pw.inputs[1].default_value = 3.0; nt.links.new(nz.outputs[0], pw.inputs[0])
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; nt.links.new(gr.outputs[0], mul.inputs[0]); nt.links.new(pw.outputs[0], mul.inputs[1])
    mul2 = nt.nodes.new("ShaderNodeMath"); mul2.operation = "MULTIPLY"; mul2.inputs[1].default_value = density; mul2.name = "dens"
    nt.links.new(mul.outputs[0], mul2.inputs[0]); nt.links.new(mul2.outputs[0], v.inputs["Density"])
    nt.links.new(v.outputs[0], nt.nodes["Material Output"].inputs["Volume"]); return m


# ---------------------------------------------------------------- geometry
COL = bpy.data.collections


def link(ob, parent=None, coll=None):
    (coll or bpy.context.scene.collection).objects.link(ob)
    if parent: ob.parent = parent
    return ob


def box(name, size, loc, mat, rot=(0, 0, 0), bevel=0.0, parent=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0)
    for v in bm.verts: v.co = Vector((v.co.x * size[0], v.co.y * size[1], v.co.z * size[2]))
    bm.to_mesh(me); bm.free(); ob = link(bpy.data.objects.new(name, me), parent)
    ob.location = loc; ob.rotation_euler = rot; me.materials.append(mat)
    if bevel:
        md = ob.modifiers.new("bevel", "BEVEL"); md.width = bevel; md.segments = 2; md.limit_method = "ANGLE"
    for p in me.polygons: p.use_smooth = False
    return ob


def ibeam(name, a, b, depth, width, tw, tf, mat, parent=None, stiff_every=0.0):
    """I-section between points a and b (web plane contains world Z where possible)."""
    a, b = Vector(a), Vector(b); L = (b - a).length; me = bpy.data.meshes.new(name); bm = bmesh.new()
    def part(sx, sy, sz, cx, cy, cz):
        r = bmesh.ops.create_cube(bm, size=1.0)
        for v in r["verts"]: v.co = Vector((v.co.x * sx + cx, v.co.y * sy + cy, v.co.z * sz + cz))
    part(tw, depth - 2 * tf, L, 0, 0, L / 2)
    part(width, tf, L, 0, depth / 2 - tf / 2, L / 2); part(width, tf, L, 0, -depth / 2 + tf / 2, L / 2)
    if stiff_every:
        n = int(L / stiff_every)
        for k in range(1, n):
            for s in (-1, 1): part(0.02, depth - 2 * tf, 0.02 + 0.0, s * (width / 4 + tw / 4), 0, k * stiff_every)
    bm.to_mesh(me); bm.free(); ob = link(bpy.data.objects.new(name, me), parent)
    d = (b - a).normalized(); ob.rotation_mode = "QUATERNION"; ob.rotation_quaternion = d.to_track_quat("Z", "Y")
    ob.location = a; me.materials.append(mat)
    md = ob.modifiers.new("bevel", "BEVEL"); md.width = 0.012; md.segments = 1; md.limit_method = "ANGLE"
    return ob


def cyl(name, r, h, loc, mat, rot=(0, 0, 0), verts=24, parent=None):
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=verts, radius1=r, radius2=r, depth=h)
    bm.to_mesh(me); bm.free(); ob = link(bpy.data.objects.new(name, me), parent)
    ob.location = loc; ob.rotation_euler = rot; me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    return ob


def terrain(mat):
    nx, ny, x0, x1, y0, y1 = 150, 110, -150, 150, -110, 110
    me = bpy.data.meshes.new("ravine"); bm = bmesh.new(); vs = []
    for j in range(ny + 1):
        row = []
        for i in range(nx + 1):
            x = x0 + (x1 - x0) * i / nx; y = y0 + (y1 - y0) * j / ny; row.append(bm.verts.new((x, y, ground_h(x, y))))
        vs.append(row)
    for j in range(ny):
        for i in range(nx): bm.faces.new((vs[j][i], vs[j][i + 1], vs[j + 1][i + 1], vs[j + 1][i]))
    bm.to_mesh(me); bm.free(); ob = link(bpy.data.objects.new("ravine", me)); me.materials.append(mat)
    for p in me.polygons: p.use_smooth = True
    return ob


def mat_ground():
    """Snow on gentle slopes, leaf litter + mud where steep or where noise opens the snow."""
    m, nt, b = new_mat("ground"); L = nt.links.new; co = coords(nt)
    snow = pbr_layer(nt, "snow_02", 0.9, co); mud = pbr_layer(nt, "brown_mud_leaves_01", 0.4, co)
    sm = nt.nodes.new("ShaderNodeMix"); sm.data_type = "RGBA"; sm.inputs[0].default_value = 0.3; L(snow["color"], sm.inputs[6]); sm.inputs[7].default_value = (0.8, 0.83, 0.88, 1); snow["color"] = sm.outputs[2]
    dk = nt.nodes.new("ShaderNodeHueSaturation"); dk.inputs["Saturation"].default_value = 0.55; dk.inputs["Value"].default_value = 0.7; nt.links.new(mud["color"], dk.inputs["Color"]); mud["color"] = dk.outputs[0]
    geo = nt.nodes.new("ShaderNodeNewGeometry"); sep = nt.nodes.new("ShaderNodeSeparateXYZ"); L(geo.outputs["Normal"], sep.inputs[0])
    nz = nt.nodes.new("ShaderNodeTexNoise"); nz.inputs["Scale"].default_value = 0.08; nz.inputs["Detail"].default_value = 6; L(co, nz.inputs["Vector"])
    add = nt.nodes.new("ShaderNodeMath"); add.operation = "ADD"; L(sep.outputs[2], add.inputs[0])
    sub = nt.nodes.new("ShaderNodeMath"); sub.operation = "MULTIPLY"; sub.inputs[1].default_value = 0.35; L(nz.outputs["Fac"], sub.inputs[0]); L(sub.outputs[0], add.inputs[1])
    mk = nt.nodes.new("ShaderNodeMapRange"); mk.inputs["From Min"].default_value = 0.42; mk.inputs["From Max"].default_value = 0.60; L(add.outputs[0], mk.inputs["Value"])
    def mix(x, y, rgba=True):
        n = nt.nodes.new("ShaderNodeMix"); n.data_type = "RGBA" if rgba else "FLOAT"; L(mk.outputs[0], n.inputs[0])
        if rgba: L(x, n.inputs[6]); L(y, n.inputs[7]); return n.outputs[2]
        L(x, n.inputs[2]); L(y, n.inputs[3]); return n.outputs[0]
    finish(nt, b, mix(mud["color"], snow["color"]), mix(mud["rough"], snow["rough"], False), mix(mud["nor"], snow["nor"]), mix(mud["disp"], snow["disp"], False), 1.2)
    return m


def import_gltf(path, coll_name):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    new = [o for o in bpy.data.objects if o not in before]
    c = bpy.data.collections.new(coll_name)
    for o in new:
        for uc in list(o.users_collection): uc.objects.unlink(o)
        c.objects.link(o)
    for o in new:  # put the root at origin
        if o.parent is None: o.location = (0, 0, 0)
    return c


def instance(coll, name, loc, rot_z, s, parent=None):
    e = bpy.data.objects.new(name, None); e.instance_type = "COLLECTION"; e.instance_collection = coll
    e.location = loc; e.rotation_euler = (0, 0, rot_z); e.scale = (s, s, s); return link(e, parent)


# ---------------------------------------------------------------- scene
bpy.ops.wm.read_factory_settings(use_empty=True)
S = bpy.context.scene; S.render.engine = "BLENDER_EEVEE"
S.render.resolution_x, S.render.resolution_y = RX, RY; S.render.fps = FPS
S.eevee.taa_render_samples = int(opt["samples"])
for attr, val in (("use_raytracing", True), ("use_shadows", True), ("volumetric_tile_size", "8")):
    if hasattr(S.eevee, attr):
        try: setattr(S.eevee, attr, val)
        except Exception: pass
S.view_settings.view_transform = "AgX"
looks = [l.name for l in []]
try: S.view_settings.look = {"A": "AgX - Base Contrast", "B": "AgX - Punchy", "C": "AgX - Medium Low Contrast"}[STYLE]
except Exception: pass
S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGB"

# world
wd = bpy.data.worlds.new("world"); S.world = wd; wd.use_nodes = True; wn = wd.node_tree
bg = wn.nodes["Background"]
if STYLE in ("A", "B"):
    env = wn.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(f"{A}/hdri/rural_winter_roadside_2k.hdr")
    mp = wn.nodes.new("ShaderNodeMapping"); tc = wn.nodes.new("ShaderNodeTexCoord"); wn.links.new(tc.outputs["Generated"], mp.inputs[0]); wn.links.new(mp.outputs[0], env.inputs[0])
    mp.inputs["Rotation"].default_value[2] = math.radians(140 if STYLE == "A" else 220)
    wn.links.new(env.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = 1.0 if STYLE == "A" else 0.35
else:
    bg.inputs[0].default_value = (0.62, 0.64, 0.68, 1); bg.inputs[1].default_value = 1.1

sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN")); link(sun)
if STYLE == "A": sun.data.energy = 2.2; sun.data.color = (1.0, 0.95, 0.88); sun.rotation_euler = (math.radians(68), 0, math.radians(35)); sun.data.angle = math.radians(3)
elif STYLE == "B": sun.data.energy = 4.5; sun.data.color = (1.0, 0.66, 0.42); sun.rotation_euler = (math.radians(83), 0, math.radians(-35)); sun.data.angle = math.radians(1.5)
else: sun.data.energy = 3.0; sun.data.color = (1, 1, 1); sun.rotation_euler = (math.radians(50), 0, math.radians(30)); sun.data.angle = math.radians(12)

# materials
M = {}
M["steel"] = mat_weathering_steel("steel_paint", rust_amount=0.35)
M["steel_fail"] = mat_weathering_steel("steel_fail", rust_amount=float(opt["rust"]), detail=1.8)
M["concrete"] = mat_simple("concrete", "chipped_concrete", 1.3)
M["asphalt"] = mat_simple("asphalt_snow", "asphalt_snow", 0.25)
M["rail"] = mat_flat("galvanised", (0.55, 0.57, 0.6), 0.38, 1.0)
M["grate"] = mat_simple("cast_iron", "metal_plate", 2.0, metal=0.8, tint=(0.18, 0.17, 0.16))
M["shoe"] = mat_simple("shoe_rust", "rusty_metal_02", 0.9, metal=0.4, tint=(0.33, 0.28, 0.25))
M["pit"] = mat_flat("drain_pit", (0.008, 0.008, 0.008), 0.9)
M["wet"] = mat_flat("wet_streak", (0.02, 0.018, 0.015), 0.04)
M["leafs"] = [mat_flat(f"leaf{i}", c, 0.55) for i, c in enumerate(((0.2, 0.09, 0.03), (0.28, 0.13, 0.035), (0.08, 0.045, 0.02), (0.15, 0.11, 0.045)))]
M["leaves"] = mat_simple("leaf_litter", "dry_decay_leaves", 1.5, bump=2.0)
M["mud"] = mat_simple("mud", "brown_mud_leaves_01", 1.2, bump=2.0, sat=0.6, tint=(0.75, 0.58, 0.42))
M["water"] = mat_water("water")
M["ground"] = mat_ground()
M["paint_bus"] = mat_flat("bus_paint", (0.82, 0.84, 0.86), 0.25, 0.0)
M["bus_blue"] = mat_flat("bus_blue", (0.05, 0.15, 0.42), 0.3)
M["glass"] = mat_flat("glass", (0.02, 0.025, 0.03), 0.05, 0.0)
M["tyre"] = mat_flat("tyre", (0.02, 0.02, 0.02), 0.7)
M["rim"] = mat_flat("rim", (0.6, 0.6, 0.62), 0.3, 1.0)
M["accent"] = mat_flat("accent_glow", (1.0, 0.42, 0.08), 0.4, 0.0, emit=0.0)
M["dust"] = mat_volume("dust", (0.52, 0.48, 0.43), 0.0)

FAIL = set()  # objects on the failure path (style C keeps them in full PBR)
terrain(M["ground"])

# superstructure: one root empty so the whole span falls/rewinds together
root = link(bpy.data.objects.new("superstructure", None))
L_SPAN = 68.0
box("deck_slab", (2 * L_SPAN, 2 * HALF_W, 0.28), (0, 0, DECK_Z - 0.14), M["concrete"], parent=root, bevel=0.03)
box("asphalt", (2 * L_SPAN, 2 * HALF_W - 2.4, 0.06), (0, 0, DECK_Z + 0.03), M["asphalt"], parent=root)
for s in (-1, 1):
    box(f"curb{s}", (2 * L_SPAN, 1.2, 0.22), (0, s * (HALF_W - 0.6), DECK_Z + 0.11), M["concrete"], parent=root, bevel=0.03)
    ibeam(f"girder{s}", (-L_SPAN, s * GIRDER_Y, DECK_Z - 1.6), (L_SPAN, s * GIRDER_Y, DECK_Z - 1.6), 2.6, 0.75, 0.035, 0.06, M["steel"], root, stiff_every=3.0)
    box(f"railtop{s}", (2 * L_SPAN, 0.09, 0.09), (0, s * (HALF_W - 0.1), DECK_Z + 1.25), M["rail"], parent=root, bevel=0.015)
    box(f"railmid{s}", (2 * L_SPAN, 0.05, 0.05), (0, s * (HALF_W - 0.1), DECK_Z + 0.75), M["rail"], parent=root)
    for k in range(-34, 35):
        box(f"post{s}_{k}", (0.07, 0.07, 1.05), (k * 2.0, s * (HALF_W - 0.1), DECK_Z + 0.75), M["rail"], parent=root)
for k in range(-11, 12):  # cross frames (X bracing) between girders
    x = k * 6.0
    ibeam(f"xf_a{k}", (x, -GIRDER_Y, DECK_Z - 2.7), (x, GIRDER_Y, DECK_Z - 0.5), 0.2, 0.15, 0.012, 0.012, M["steel"], root)
    ibeam(f"xf_b{k}", (x, -GIRDER_Y, DECK_Z - 0.5), (x, GIRDER_Y, DECK_Z - 2.7), 0.2, 0.15, 0.012, 0.012, M["steel"], root)

# legs: K-frame, 2 per abutment side, per girder line
legs = {}; LEG_BASE = {}
for sx in (-1, 1):
    for sy in (-1, 1):
        top = Vector((sx * LEG_TOP_X, sy * GIRDER_Y, DECK_Z - 2.9))
        foot = Vector((sx * LEG_FOOT_X, sy * GIRDER_Y, ground_h(sx * LEG_FOOT_X, sy * GIRDER_Y) + 1.6))
        mat = M["steel_fail"] if (sx, sy) == (-1, -1) else M["steel"]
        box(f"shoe{sx}{sy}", (2.7, 1.5, 0.14), foot + Vector((-sx * 0.35, 0, 0.05)), M["shoe"], bevel=0.02)
        dd = (top - foot - Vector((0, 0, 0.12))).normalized()
        lg = ibeam(f"leg{sx}{sy}", foot + Vector((0, 0, 0.12)) - dd * 0.9, top, 1.4, 0.7, 0.03, 0.05, mat, None, stiff_every=2.5); LEG_BASE[lg.name] = (lg.rotation_quaternion.copy(), sx)
        legs[(sx, sy)] = (lg, top, foot)
        tb = box(f"thrust{sx}{sy}", (3.3, 2.4, 8.0), foot + Vector((-sx * 0.35, 0, -4.02)), M["concrete"], bevel=0.05)  # embedded: slope falls away downhill
    ibeam(f"tie_strut{sx}", legs[(sx, -1)][2] + Vector((0, 0, 0.9)), legs[(sx, 1)][2] + Vector((0, 0, 0.9)), 0.6, 0.35, 0.02, 0.03, M["steel"], None)
sw_leg, sw_top, sw_foot = legs[(-1, -1)]; FAIL.add(sw_leg.name)

# transverse tie plate at the SW foot: pitted, perforated (real holes) - the part that failed
dleg = (sw_top - (sw_foot + Vector((0, 0, 0.12))))
LEG_LEN = dleg.length; dleg = dleg.normalized(); TH = math.atan2(dleg.x, dleg.z)
def on_leg(along, dx=0.0, dy=0.0, dz=0.0):
    """world point at `along` metres up the SW leg axis, offset (dx, dz) in the web plane, dy normal to it."""
    c, s_ = math.cos(TH), math.sin(TH)
    return sw_foot + Vector((0, 0, 0.12)) + dleg * along + Vector((dx * c + dz * s_, dy, -dx * s_ + dz * c))
def stick(ob):
    bpy.context.view_layer.update(); mw = ob.matrix_world.copy(); ob.parent = sw_leg; ob.matrix_world = mw
tp = box("tie_plate", (1.0, 0.06, 0.9), on_leg(0.65, dy=-0.045), M["steel_fail"], rot=(0, TH, 0), bevel=0.008)
FAIL.add(tp.name)
sub = tp.modifiers.new("sub", "SUBSURF"); sub.subdivision_type = "SIMPLE"; sub.levels = sub.render_levels = 5
tx = bpy.data.textures.new("pits", "CLOUDS"); tx.noise_scale = 0.05; tx.noise_depth = 3
dm = tp.modifiers.new("pitting", "DISPLACE"); dm.texture = tx; dm.strength = -0.022; dm.mid_level = 0.75; dm.texture_coords = "OBJECT"
hole_cutters = []
for k in range(12):
    r2 = random.Random(40 + k)
    c = cyl(f"holecut{k}", r2.uniform(0.03, 0.09), 0.3, on_leg(0.65, r2.uniform(-0.42, 0.42), -0.045, -0.36 + 0.5 * r2.random() ** 2), M["steel"], rot=(math.radians(90), 0, 0), verts=20)
    for v in c.data.vertices:  # ragged outline: radial jitter per angle (same on both caps)
        a = math.atan2(v.co.y, v.co.x); f = 0.55 + 0.45 * (0.5 + 0.5 * math.sin(3 * a + k)) + 0.35 * random.Random(int((a + 4) * 10) + 100 * k).random()
        v.co.x *= f; v.co.y *= f
    c.hide_render = True; c.hide_viewport = True; hole_cutters.append(c)
holes = bpy.data.collections.new("holes"); [holes.objects.link(c) for c in hole_cutters]
for c in hole_cutters: S.collection.objects.unlink(c)
bo = tp.modifiers.new("holes", "BOOLEAN"); bo.operand_type = "COLLECTION"; bo.collection = holes; bo.solver = "EXACT"
for c in hole_cutters: stick(c)
stick(tp)
for k, (dx, dz) in enumerate([(-0.38, 0.32), (-0.38, -0.32), (0.38, 0.32), (0.38, -0.32), (-0.38, 0.0), (0.38, 0.0)]):
    h = cyl(f"bolt{k}", 0.035, 0.09, on_leg(0.65, dx, -0.105, dz), M["steel_fail"], rot=(math.radians(90), 0, 0), verts=6)
    FAIL.add(h.name); stick(h)
# wet streak: drainage water running down the web front face to the foot
streak = box("wet_streak", (0.16, 0.006, LEG_LEN - 0.3), on_leg(LEG_LEN / 2 + 0.1, 0.22, -0.018), M["wet"], rot=(0, TH, 0))
FAIL.add(streak.name); stick(streak); streak.hide_render = True  # used from S4 on
# leaf litter and wet mud trapped around the foot
for k in range(0):  # flat litter slabs removed (floated on the 45 deg slope); see foot_mud heap
    r2 = random.Random(70 + k)
    mound = box(f"litter{k}", (r2.uniform(2.0, 3.0), r2.uniform(1.6, 2.4), 0.25), Vector((sw_foot.x + r2.uniform(-1.8, 1.8), sw_foot.y + r2.uniform(-1.6, 1.6), ground_h(sw_foot.x, sw_foot.y) + 0.05)), M["leaves"] if k else M["mud"], bevel=0.12)
    md = mound.modifiers.new("sub", "SUBSURF"); md.levels = md.render_levels = 3

# drains: curb scupper over the SW leg, grate clogged with leaves, standing water
scup = Vector((-LEG_TOP_X + 1.5, -(HALF_W - 1.45), DECK_Z + 0.06))
for k in range(7):
    box(f"grate_bar{k}", (0.05, 0.55, 0.05), scup + Vector((-0.27 + k * 0.09, 0, 0)), M["grate"], parent=root)
box("grate_frame", (0.72, 0.68, 0.04), scup + Vector((0, 0, -0.01)), M["grate"], parent=root)
box("drain_pit", (0.66, 0.6, 0.004), scup + Vector((0, 0, 0.002)), M["pit"], parent=root)
clog = box("clog", (0.36, 0.6, 0.045), scup + Vector((0.17, 0.0, 0.03)), M["mud"], parent=root, bevel=0.02)
cm = clog.modifiers.new("sub", "SUBSURF"); cm.levels = cm.render_levels = 3
dsp = clog.modifiers.new("lumps", "DISPLACE"); t2 = bpy.data.textures.new("lumps", "CLOUDS"); t2.noise_scale = 0.08; dsp.texture = t2; dsp.strength = 0.02
lm = bpy.data.meshes.new("leaf"); bm = bmesh.new(); ctr = bm.verts.new((0, 0, 0.006)); ring = []
for i in range(12):
    a = 2 * math.pi * i / 12; ring.append(bm.verts.new((0.045 * math.cos(a) * (1 - 0.25 * abs(math.sin(a))), 0.026 * math.sin(a), 0.004 * abs(math.cos(a)))))
for i in range(12): bm.faces.new((ctr, ring[i], ring[(i + 1) % 12]))
bm.to_mesh(lm); bm.free(); lm.materials.append(M["leafs"][0])
lr = random.Random(321)
for k in range(220):
    on_grate = k < 150
    if on_grate: dx, dy, dz = lr.uniform(-0.12, 0.38), lr.uniform(-0.31, 0.31), 0.03 + lr.uniform(0, 0.05) * (1 - abs(lr.uniform(-1, 1)))
    else: dx, dy, dz = lr.uniform(0.3, 2.0), lr.uniform(-0.2, 0.9), 0.006
    lf = bpy.data.objects.new(f"leaf{k}", lm.copy() if k < 4 else lm); link(lf, root)
    lf.location = scup + Vector((dx, dy, dz)); lf.rotation_euler = (lr.uniform(-0.5, 0.5), lr.uniform(-0.5, 0.5), lr.uniform(0, 6.28))
    s_ = lr.uniform(0.7, 1.5); lf.scale = (s_, s_, s_)
    lf.material_slots[0].link = "OBJECT"; lf.material_slots[0].material = lr.choice(M["leafs"]); FAIL.add(lf.name)
pm = bpy.data.meshes.new("puddle"); bm = bmesh.new(); pr = random.Random(5); vv = []
for i in range(72):
    a = 2 * math.pi * i / 72; r = 1 + 0.12 * math.sin(3 * a + 1) + 0.07 * math.sin(7 * a) + 0.03 * pr.uniform(-1, 1)
    vv.append(bm.verts.new((1.35 * r * math.cos(a), 0.64 * r * math.sin(a), 0)))
bm.faces.new(vv); bm.to_mesh(pm); bm.free(); pm.materials.append(M["water"])
puddle = link(bpy.data.objects.new("puddle", pm), root); puddle.location = scup + Vector((0.95, 0.38, 0.005))
FAIL.update({clog.name, puddle.name})
glow = cyl("clog_glow", 0.5, 0.004, scup + Vector((0.05, 0.02, 0.1)), M["accent"], verts=48, parent=root); glow.scale = (0.85, 0.75, 1)
glow.hide_render = True
cyl("downspout", 0.1, 2.6, scup + Vector((0, -0.45, -1.6)), M["rail"], verts=16, parent=root)
# debris trapped ON the SW bearing: wet mud mound + leaves against the leg (keeps the steel wet)
fme = bpy.data.meshes.new("foot_mud"); bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1.0); bm.to_mesh(fme); bm.free()
fme.materials.append(M["mud"]); fm = link(bpy.data.objects.new("foot_mud", fme)); fm.location = sw_foot + Vector((0.2, -0.1, 0.1)); fm.scale = (0.85, 0.65, 0.2)
for p_ in fme.polygons: p_.use_smooth = True
tx3 = bpy.data.textures.new("heap", "CLOUDS"); tx3.noise_scale = 0.35
fdp = fm.modifiers.new("lumps", "DISPLACE"); fdp.texture = tx3; fdp.strength = 0.35; fdp.texture_coords = "GLOBAL"; FAIL.add(fm.name)
fr_ = random.Random(77)
for k in range(140):
    a = fr_.uniform(0, 6.28); r = 0.95 * fr_.random() ** 0.6
    lf = bpy.data.objects.new(f"footleaf{k}", lm); link(lf)
    lf.location = sw_foot + Vector((0.25 + r * math.cos(a) * 1.1, -0.05 + r * math.sin(a) * 0.75, 0.13 + 0.2 * (1 - r) + fr_.uniform(0, 0.03)))
    lf.rotation_euler = (fr_.uniform(-0.6, 0.6), fr_.uniform(-0.6, 0.6), fr_.uniform(0, 6.28)); s_ = fr_.uniform(1.4, 2.4); lf.scale = (s_, s_, s_)
    lf.material_slots[0].link = "OBJECT"; lf.material_slots[0].material = fr_.choice(M["leafs"]); FAIL.add(lf.name)

# bus (procedural articulated city bus; placeholder until a licensed model passes review - see ASSET-LIBRARY.md)
def bus(x0, y, parent):
    for seg, (x, ln) in enumerate([(x0, 11.0), (x0 + 11.9, 6.8)]):
        b = box(f"bus{seg}", (ln, 2.55, 2.75), (x + ln / 2, y, DECK_Z + 0.45 + 1.375), M["paint_bus"], bevel=0.18, parent=parent)
        box(f"bus{seg}_win", (ln - 0.6, 2.57, 1.0), (x + ln / 2, y, DECK_Z + 0.45 + 1.85), M["glass"], bevel=0.06, parent=parent)
        box(f"bus{seg}_stripe", (ln - 0.2, 2.58, 0.18), (x + ln / 2, y, DECK_Z + 0.45 + 0.95), M["bus_blue"], parent=parent)
        for wx in ((x + 2.2, x + ln - 2.4) if seg == 0 else (x + ln - 2.0,)):
            for s in (-1, 1):
                cyl(f"tyre{seg}{wx}{s}", 0.5, 0.32, (wx, y + s * 1.2, DECK_Z + 0.5), M["tyre"], rot=(math.radians(90), 0, 0), verts=24, parent=parent)
                cyl(f"rim{seg}{wx}{s}", 0.3, 0.34, (wx, y + s * 1.2, DECK_Z + 0.5), M["rim"], rot=(math.radians(90), 0, 0), verts=16, parent=parent)
    box("bus_joint", (0.9, 2.4, 2.5), (x0 + 11.45, y, DECK_Z + 0.45 + 1.3), M["tyre"], bevel=0.1, parent=parent)
bus(-6, -2.0, root)

# trees. January in Frick Park: mostly bare deciduous trees + a few young firs.
# Bare trees: procedural tapered branch curves with Poly Haven bark PBR (6 variants, instanced).
# Firs: Poly Haven `fir_sapling` (CC0, 24 MB). Poly Haven's full-size fir is 478 MB of geometry - rejected (8 GB Mac).
M["bark"] = mat_simple("bark", "bark_brown_02", 1.2, bump=1.5) if os.path.isdir(f"{A}/tex/bark_brown_02") else mat_flat("bark", (0.16, 0.13, 0.11), 0.8)


def bare_tree(name, seed, height):
    rr = random.Random(seed); cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"
    cu.bevel_depth = 1.0; cu.bevel_resolution = 2; cu.use_fill_caps = True
    def branch(p, d, length, radius, depth):
        sp = cu.splines.new("NURBS"); n = 5; sp.points.add(n - 1); q = p.copy(); dd = d.copy()
        for i in range(n):
            sp.points[i].co = (*q, 1); sp.points[i].radius = radius * (1 - 0.85 * i / (n - 1))
            dd = (dd + Vector((rr.uniform(-.25, .25), rr.uniform(-.25, .25), rr.uniform(-.05, .2)))).normalized(); q = q + dd * length / (n - 1)
        sp.use_endpoint_u = True; sp.order_u = 3
        if depth < 3:
            for k in range(rr.randint(3, 5) if depth else rr.randint(4, 6)):
                f = rr.uniform(0.35, 0.92); i = int(f * (n - 1)); base = Vector(sp.points[i].co[:3])
                nd = (dd + Vector((rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-0.1, 0.7)))).normalized()
                branch(base, nd, length * rr.uniform(0.38, 0.6), sp.points[i].radius * 0.55, depth + 1)
    branch(Vector((0, 0, -0.5)), Vector((0, 0, 1)), height, 0.22 * height / 14, 0)
    ob = bpy.data.objects.new(name, cu); cu.materials.append(M["bark"]); return ob


tree_libs = []
for k in range(6):
    o = bare_tree(f"bare{k}", 300 + k, random.Random(k).uniform(11, 17))
    c = bpy.data.collections.new(f"lib_bare{k}"); c.objects.link(o); tree_libs.append(c)
fir_lib = None
p = f"{A}/models/fir_sapling/fir_sapling_1k.gltf"
if os.path.exists(p): fir_lib = import_gltf(p, "lib_fir")
tr = random.Random(11); placed = 0
while placed < 150:
    x = tr.uniform(-140, 140); y = tr.uniform(-100, 100)
    if abs(y) < 16 and abs(x) < 80: continue
    if abs(x) < 36 and y < -14: continue      # keep the park-side camera corridor clear
    if abs(x) < 28: continue                  # creek floor stays open
    fir = fir_lib is not None and tr.random() < 0.22
    instance(fir_lib if fir else tr.choice(tree_libs), f"tree{placed}", (x, y, ground_h(x, y) - 0.2), tr.uniform(0, 6.28),
             tr.uniform(2.8, 4.2) if fir else tr.uniform(0.8, 1.25)); placed += 1
for name, n, sc in (("dead_tree_trunk", 6, 1.0), ("dry_branches_medium_01", 10, 1.4), ("boulder_01", 8, 1.6)):
    p = f"{A}/models/{name}/{name}_1k.gltf"
    if not os.path.exists(p): continue
    c = import_gltf(p, "lib_" + name)
    for k in range(n):
        r2 = random.Random(sum(map(ord, name)) + k); x = r2.uniform(-24, 24); y = r2.uniform(-40, 40)
        instance(c, f"{name}{k}", (x, y, ground_h(x, y) - 0.05), r2.uniform(0, 6.28), sc * r2.uniform(0.8, 1.3))

# dust + debris (impact)
dusts = []
for k in range(10):
    r2 = random.Random(500 + k)
    d = cyl(f"dust{k}", 1.0, 2.0, (r2.uniform(-45, 45), r2.uniform(-7, 7), 0), M["dust"], verts=16)
    d.data.materials[0] = M["dust"]; dusts.append((d, r2.uniform(7, 12), r2.uniform(-45, 45), r2.uniform(-8, 6)))
debris = []
for k in range(40):
    r2 = random.Random(900 + k)
    sz = r2.uniform(0.35, 1.1)
    d = box(f"debris{k}", (sz, sz * 0.8, sz * 0.6), (0, 0, -50), M["concrete"] if k % 3 else M["mud"], bevel=0.03)
    debris.append((d, Vector((r2.uniform(-45, 45), r2.uniform(-7, 7), 0)), Vector((r2.uniform(-5, 5), r2.uniform(-6, 6), r2.uniform(4, 11))), Vector((r2.uniform(-8, 8), r2.uniform(-8, 8), r2.uniform(-8, 8)))))

# style C: clay world, only the failure path keeps its real materials
if STYLE == "C":
    clay = mat_flat("clay", (0.72, 0.72, 0.73), 0.6)
    for o in bpy.data.objects:
        if o.type == "MESH" and o.name not in FAIL and not o.name.startswith(("dust", "glow")) and o.data.materials and o.data.materials[0] not in (M["water"], M["dust"]):
            o.data.materials[0] = clay
    # tree instances: swap their library materials to clay too
    for c in tree_libs:
        for o in c.objects:
            if o.type == "MESH":
                for i in range(len(o.data.materials)): o.data.materials[i] = clay
if STYLE == "B":  # atmosphere across the ravine
    haze = box("haze", (320, 240, 70), (0, 0, 30), mat_volume("haze", (0.75, 0.82, 0.95), 0.0))
    haze.data.materials[0].node_tree.nodes["dens"].inputs[1].default_value = 0.0
    haze.data.materials[0].node_tree.nodes["Principled Volume"].inputs["Density"].default_value = 0.004
    # remove the spherical gradient link: uniform haze
    nt = haze.data.materials[0].node_tree; [nt.links.remove(l) for l in list(nt.links) if l.to_node.name == "Principled Volume" and l.to_socket.name == "Density"]


# deck sag at impact: long parts get length-wise cuts, then ONE lattice (world-space, consistent for every part)
for o in list(root.children):
    if o.type != "MESH": continue
    me = o.data; bm = bmesh.new(); bm.from_mesh(me)
    long_e = [e for e in bm.edges if (e.verts[0].co - e.verts[1].co).length > 8.0]
    if long_e:
        n = max(1, int(max((e.verts[0].co - e.verts[1].co).length for e in long_e) / 2.0))
        bmesh.ops.subdivide_edges(bm, edges=long_e, cuts=n, use_grid_fill=True); bm.to_mesh(me)
    bm.free()
lat_d = bpy.data.lattices.new("sag"); lat_d.points_u, lat_d.points_v, lat_d.points_w = 11, 2, 2
lat_d.interpolation_type_u = "KEY_BSPLINE"
lat = link(bpy.data.objects.new("sag_lattice", lat_d), root); lat.location = (0, 0, DECK_Z - 1.0); lat.scale = (150, 20, 9)
lat.shape_key_add(name="Basis"); sag_k = lat.shape_key_add(name="sag", from_mix=False); SAG_M = 0.0  # tested 12 m: ends rising to the abutments read as an intact arch -> off
for i, pt in enumerate(lat_d.points):
    x = pt.co_deform.x; sag_k.data[i].co = pt.co_deform + Vector((0, 0, SAG_M * (2 * x) ** 2 / 9.0))
for o in list(root.children):
    if o.type == "MESH":
        md = o.modifiers.new("sag", "LATTICE"); md.object = lat


# ---------------------------------------------------------------- time functions (S1-S3)
T_IMP = 1.05; FALL_T = 2.57; T0 = T_IMP - FALL_T; DROP = 30.5  # girders land on the creek floor (~30 m, NTSB: ~100 ft)
def super_state(t):
    """(z, rot_x, rot_y) of the span. t<1.6: flash-forward fall + settle; 1.6-2.3 rewind; after: intact."""
    if t < T_IMP:
        u = (t - T0) / FALL_T; z = -DROP * u * u; ry = math.radians(-5.0) * u * u; rx = math.radians(-4.0) * u * u
    elif t < 1.6:
        k = (t - T_IMP) / 0.55; z = -DROP + 0.45 * math.sin(math.pi * min(1, k * 1.6)) * (1 - k); ry = math.radians(-5.0); rx = math.radians(-4.0)
    elif t < 2.3:
        e = smooth((t - 1.6) / 0.7); z = -DROP * (1 - e); ry = math.radians(-5.0) * (1 - e); rx = math.radians(-4.0) * (1 - e)
    else:
        z = ry = rx = 0.0
    return z, rx, ry


def rewind_age(t):
    """Seconds since impact for impact effects; plays backwards during the rewind; None = not visible."""
    if t < T_IMP: return None
    if t < 1.6: return t - T_IMP
    if t < 2.3: return (1.6 - T_IMP) * (1 - smooth((t - 1.6) / 0.7))
    return None


def apply_state(t):
    z, rx, ry = super_state(t); root.location = (0, 0, z); root.rotation_euler = (rx, ry, 0)
    if t < 1.6: sg = smooth((t - (T_IMP - 0.12)) / 0.3)
    elif t < 2.3: sg = 1 - smooth((t - 1.6) / 0.7)
    else: sg = 0.0
    lat.data.shape_keys.key_blocks["sag"].value = sg
    # SW leg kicks out while falling (pivot approx at the foot: rotate the leg about its own origin = foot)
    kick = smooth((t - 0.0) / T_IMP) if t < 1.6 else (1 - smooth((t - 1.6) / 0.7)) if t < 2.3 else 0
    fallu = 0.0
    if t < T_IMP: fallu = max(0.0, (t - T0) / FALL_T) ** 2
    elif t < 1.6: fallu = 1.0
    elif t < 2.3: fallu = 1 - smooth((t - 1.6) / 0.7)
    for nm, (q0, sx) in LEG_BASE.items():
        o = bpy.data.objects[nm]; ang = -sx * (1.45 if nm == sw_leg.name else 1.05) * fallu
        o.rotation_quaternion = Quaternion((0, 1, 0), ang) @ q0
    age = rewind_age(t)
    for d, size, x, y in dusts:
        if age is None: d.scale = (0.001,) * 3; d.location = (x, y, -40)
        else:
            g = 1 - (1 - min(1, age / 0.35)) ** 2; d.location = (x, y, ground_h(x, y) + 1.0 + age * 3.0); s = size * (0.35 + 0.85 * g); d.scale = (s, s, s * 0.65)
    M["dust"].node_tree.nodes["dens"].inputs[1].default_value = 0.0 if age is None else 6.0 * max(0.0, 1 - age / 2.0)
    for d, p0, v, w in debris:
        if age is None: d.location = (0, 0, -60)
        else:
            a = min(age, 0.9); gz = ground_h(p0.x, p0.y) + 0.8
            d.location = (p0.x + v.x * a, p0.y + v.y * a, max(gz - 0.6, gz + v.z * a - 4.9 * a * a)); d.rotation_euler = tuple(w * a)
    M["water"].node_tree.nodes["ripple"].inputs["W"].default_value = t * 0.9


def key_all(objs, f):
    for o in objs:
        o.keyframe_insert("location", frame=f)
        o.keyframe_insert("rotation_quaternion" if o.rotation_mode == "QUATERNION" else "rotation_euler", frame=f)
        if o.name.startswith(("dust",)): o.keyframe_insert("scale", frame=f)
    M["dust"].node_tree.nodes["dens"].inputs[1].keyframe_insert("default_value", frame=f)
    lat.data.shape_keys.key_blocks["sag"].keyframe_insert("value", frame=f)
    M["water"].node_tree.nodes["ripple"].inputs["W"].keyframe_insert("default_value", frame=f)


# ---------------------------------------------------------------- cameras
cam = link(bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))); S.camera = cam
tgt = link(bpy.data.objects.new("cam_tgt", None)); con = cam.constraints.new("TRACK_TO"); con.target = tgt
con.track_axis = "TRACK_NEGATIVE_Z"; con.up_axis = "UP_Y"; cam.data.sensor_width = 36
SHOTS = {
    "foot": dict(t=4.0, loc=tuple(sw_foot + Vector((5.5, -7.5, 1.2))), tgt=tuple(sw_foot + Vector((0, 0, 0.9))), lens=32),
    "hook": dict(t=1.2, loc=(20.6, -32.1, 17.5), tgt=(-8, 0, 10.0), lens=22),
    "fall": dict(t=0.6, loc=(22.7, -35.7, 19.0), tgt=(-6, 0, 10.5), lens=22),
    "drain": dict(t=4.0, loc=tuple(scup + Vector((1.35, 1.75, 1.2))), tgt=tuple(scup + Vector((0.0, -0.35, -0.12))), lens=28, dof=scup, fstop=4.0),
    "rust": dict(t=4.0, loc=tuple(on_leg(0.65, 0.3, -1.7, 0.0) + Vector((0, 0, 0.45))), tgt=tuple(on_leg(0.6, 0.0, 0, -0.1)), lens=38, dof=on_leg(0.65, 0, -0.08, 0), fstop=5.6),
    "mech": dict(t=4.0, loc=tuple(sw_foot + Vector((2.3, -3.3, 1.7))), tgt=tuple(sw_foot + Vector((0.4, 0, 0.8))), lens=26, dof=on_leg(0.65, 0, -0.08, 0), fstop=5.6),
}


def cam_anim(t):
    """S1 push-in + impact shake, S2 crane to the deck, S3 glide onto the clogged drain."""
    p0, p1 = Vector((24, -38, 20.0)), Vector((20, -31, 17.0)); g0 = Vector((-6, 0, 10.5))
    d_end = scup + Vector((1.35, 1.75, 1.2)); d_tgt = scup + Vector((0.0, -0.35, -0.12)); d_pre = scup + Vector((2.3, 2.9, 2.2))
    crane = Vector((-12, -30, DECK_Z + 9)); crane_tgt = Vector((-22, -5, DECK_Z))
    if t < 1.6:
        u = smooth(t / 1.6); p = p0.lerp(p1, u); g = g0.copy(); lens = 22
        if t > T_IMP:
            a = 0.55 * math.exp(-(t - T_IMP) * 5.5); rr = random.Random(int(t * 60))
            p += Vector((rr.uniform(-a, a), rr.uniform(-a, a), rr.uniform(-a, a)))
    elif t < 2.3:
        u = smooth((t - 1.6) / 0.7); p = p1.lerp(crane, u); g = g0.lerp(crane_tgt, u); lens = 22 + 6 * u
    else:
        u = smooth((t - 2.3) / 0.8); p = crane.lerp(d_pre, u); g = crane_tgt.lerp(d_tgt, u); lens = 28
        if t > 3.1:
            v = smooth((t - 3.1) / 1.9); p = d_pre.lerp(d_end, v)
    return p, g, lens


def set_cam(p, g, lens, dof=None, fstop=2.8):
    cam.location = p; tgt.location = g; cam.data.lens = lens
    cam.data.dof.use_dof = dof is not None
    if dof is not None:
        e = bpy.data.objects.get("dof_focus") or link(bpy.data.objects.new("dof_focus", None)); e.location = dof
        cam.data.dof.focus_object = e; cam.data.dof.aperture_fstop = fstop


# ---------------------------------------------------------------- run
out = opt["out"]; os.makedirs(out, exist_ok=True)
import gpu
log = {"style": STYLE, "mode": opt["mode"], "res": [RX, RY], "samples": S.eevee.taa_render_samples, "engine": S.render.engine,
       "objects": len(bpy.data.objects), "frames": []}
t_build = time.time()
if opt["mode"] == "stills":
    for name in opt["shots"].split(","):
        sh = SHOTS[name]; apply_state(sh["t"]); set_cam(Vector(sh["loc"]), Vector(sh["tgt"]), sh["lens"], sh.get("dof"), sh.get("fstop", 2.8))
        glow.hide_render = name != "drain" or STYLE == "A"
        if glow.hide_render is False: M["accent"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 3.0
        S.render.filepath = f"{out}/{STYLE}_{name}.png"; t1 = time.time()
        bpy.ops.render.render(write_still=True)
        log["frames"].append({"shot": name, "seconds": round(time.time() - t1, 2)}); print("still", STYLE, name, round(time.time() - t1, 2), flush=True)
else:
    lo, hi = (int(x) for x in opt["frames"].split("-")); S.frame_start, S.frame_end = 1, 150
    S.render.use_motion_blur = True; S.render.motion_blur_shutter = 0.5
    anim_objs = [root] + [bpy.data.objects[n] for n in LEG_BASE] + [d for d, *_ in dusts] + [d for d, *_ in debris]
    for f in range(1, 151):
        t = (f - 1) / FPS; apply_state(t); key_all(anim_objs, f)
        p, g, lens = cam_anim(t); cam.location = p; tgt.location = g; cam.data.lens = lens
        cam.keyframe_insert("location", frame=f); tgt.keyframe_insert("location", frame=f); cam.data.keyframe_insert("lens", frame=f)
        on = 3.0 <= t <= 4.3; M["accent"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = (4.0 * math.sin(math.pi * min(1, (t - 3.0) / 1.3))) if on else 0.0
        M["accent"].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].keyframe_insert("default_value", frame=f)
    glow.hide_render = STYLE == "A"  # 9 Ara: in A the opaque glow disk covered the grate (the subject); same as A stills
    e = link(bpy.data.objects.new("dof_focus", None)); e.location = scup
    cam.data.dof.use_dof = True; cam.data.dof.focus_object = e; cam.data.dof.aperture_fstop = 8.0
    cam.data.dof.keyframe_insert("aperture_fstop", frame=fr(2.6)); cam.data.dof.aperture_fstop = 4.0; cam.data.dof.keyframe_insert("aperture_fstop", frame=fr(3.3))
    for ob in bpy.data.objects:
        ad = ob.animation_data
        if ad and ad.action:
            for layer in getattr(ad.action, "layers", []):
                for strip in layer.strips:
                    for bag in strip.channelbags:
                        for fc in bag.fcurves:
                            for kp in fc.keyframe_points: kp.interpolation = "LINEAR"
    os.makedirs(f"{out}/frames", exist_ok=True)
    if opt["mode"] == "bake":  # save a resumable animation .blend; render later in chunks with -s/-e -a
        S.render.filepath = f"{out}/frames/#####"; S.render.use_overwrite = False; S.render.use_placeholder = True
        lo, hi = 1, 0
    # perf (9 Ara): the EXACT boolean on the tie plate re-evaluated every frame (~10 s depsgraph, ~121 s/frame).
    # The repo's s3d.perf freezes stacks whose object-space result never changes (verified: SSIM 1.0, max 1/255
    # on frames 32/48/100/140 vs the unfrozen scene; ~6.2 s/frame). Repo path first, local copy as fallback.
    repo_blender = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
    if os.path.isfile(os.path.join(repo_blender, "s3d", "perf.py")):  # running from core/blender/pilots/<name>/
        sys.path.insert(0, repo_blender); from s3d import perf
    else:  # running from ~/yt3d-work: local copy of the same module
        sys.path.insert(0, W + "/tools"); import s3d_perf as perf
    log["freeze"] = perf.freeze_invariant_stacks(S)
    log["freeze"] = {"frozen": len(log["freeze"]["frozen"]), "kept": log["freeze"]["kept"]}
    print("FREEZE", log["freeze"], flush=True)
    S.frame_set(1)
    for f in range(lo, hi + 1):
        pth = f"{out}/frames/{f:05d}.png"
        if os.path.exists(pth) and os.path.getsize(pth) > 0: continue
        S.frame_set(f); S.render.filepath = pth; t1 = time.time(); bpy.ops.render.render(write_still=True)
        log["frames"].append({"frame": f, "seconds": round(time.time() - t1, 2)}); print("frame", f, round(time.time() - t1, 2), flush=True)
try:
    log["gpu"] = {"backend": gpu.platform.backend_type_get(), "renderer": gpu.platform.renderer_get(), "vendor": gpu.platform.vendor_get()}
except Exception as ex:
    log["gpu"] = {"error": str(ex)}
log["total_seconds"] = round(time.time() - t_build, 1)
if opt["save"]: bpy.ops.wm.save_as_mainfile(filepath=opt["save"])
json.dump(log, open(f"{out}/log_{STYLE}_{opt['mode']}_{int(time.time())}.json", "w"), indent=1)
print("GPU", log["gpu"], flush=True)
