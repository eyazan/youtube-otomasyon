"""FR pilot Short: "How a Clogged Drain Dropped a Bridge 100 Feet" (Fern Hollow, NTSB HIR-24/02).

Procedural model in metres, proportioned from the report: 447 ft (136 m) long, 64 ft (19.5 m) wide,
deck ~100 ft (30 m) above the park, three-span rigid K-frame on slanted legs, tie plate at the leg foot.
The tie plate is drawn thicker than real (0.75 in.) so it reads on a phone; the cutaway shows the ratio.
All beats are keyed to the narration's measured word times (timeline dict from narration.json).
"""
import math, random
import bpy
from mathutils import Vector
from s3d import anim, cam as camd, fx, geo, light, mat, scene as sc

DECK_Z = 35.5          # deck top
GIRDER_Y = 7.0         # two girder lines
LEG_TOP_X = 26.0
LEG_FOOT_X = 46.0


def ground_h(x, y):
    u = max(0.0, min(1.0, (abs(x) - 32) / 30))
    base = 36 * u * u * (3 - 2 * u)
    return base + 0.6 * math.sin(x * 0.21 + y * 0.13) + 0.4 * math.sin(y * 0.37 - x * 0.05)


def word_time(tl, line, pattern, default=None):
    a, b = tl["lineTimes"][line]["start"], tl["lineTimes"][line]["end"]
    for w in tl["words"]:
        if a - 0.05 <= w["start"] < b and w["text"].lower().startswith(pattern):
            return w["start"]
    return a if default is None else default


def build(tl, profile="preview", identity=None):
    T = [lt["start"] for lt in tl["lineTimes"]] + [tl["durationSec"]]
    dur = tl["durationSec"] + 0.5
    sc.reset(dur, profile)
    ident = identity or {}
    sc.world(color=tuple(ident.get("sky_top", (0.06, 0.10, 0.20))), horizon=tuple(ident.get("sky_horizon", (0.42, 0.50, 0.62))), strength=0.7)
    light.rig({"key": tuple(ident.get("key", (0.85, 0.9, 1.0))), "rim": tuple(ident.get("rim", (1.0, 0.62, 0.35))),
               "sun_elevation": 22, "sun_azimuth": 210, "key_energy": 5.0, "rim_energy": 2.5, "sun_softness": 3})

    # ---------------- materials ----------------
    snow = mat.noisy("snow", (0.78, 0.82, 0.88), (0.22, 0.19, 0.16), scale=0.09, rough=0.9, bump=0.2)
    concrete = mat.noisy("concrete", (0.48, 0.47, 0.45), (0.33, 0.32, 0.31), scale=3, rough=0.85)
    asphalt = mat.noisy("asphalt", (0.07, 0.07, 0.08), (0.14, 0.14, 0.15), scale=20, rough=0.9)
    steel = mat.noisy("steel", (0.13, 0.09, 0.07), (0.24, 0.15, 0.10), scale=6, rough=0.6, metal=0.3)  # weathering steel
    leg_mat, leg_rust = mat.corrodible("leg_foot_steel", steel=(0.30, 0.24, 0.20), rust=(0.45, 0.13, 0.03))
    plate_mat, plate_rust = mat.corrodible("tie_plate", steel=(0.34, 0.30, 0.27), rust=(0.50, 0.14, 0.03), scale=22)
    bark = mat.flat("bark", (0.10, 0.07, 0.05), 0.9)
    pine = mat.flat("pine", (0.05, 0.12, 0.08), 0.85)
    leaves = mat.noisy("leaves", (0.22, 0.10, 0.03), (0.09, 0.06, 0.03), scale=30, rough=0.95, bump=0.8)
    hot = mat.glow("callout", (1.0, 0.45, 0.08), 7.0)
    water = mat.water()
    rail = mat.flat("rail", (0.55, 0.56, 0.58), 0.4, 0.7)
    bus_m = mat.flat("bus", (0.92, 0.90, 0.85), 0.35)
    glass = mat.flat("glass", (0.95, 0.85, 0.55), 0.2, emit=1.2)
    car_cols = [(0.6, 0.05, 0.05), (0.08, 0.1, 0.25), (0.7, 0.7, 0.72), (0.1, 0.1, 0.1)]

    # ---------------- terrain + trees (January: bare trees, snow) ----------------
    geo.terrain("ravine", 260, 160, ground_h, snow)
    rnd = random.Random(11)
    for i in range(110):
        x = rnd.uniform(-120, 120); y = rnd.uniform(-120, 120)
        if (abs(y) < 14 and abs(x) < 75) or (abs(x) < 30 and y < -14):
            continue
        geo.tree(f"tr{i}", (x, y, ground_h(x, y) - 0.3), rnd.uniform(7, 14), bark, pine, seed=i, bare=rnd.random() < 0.7)

    # ---------------- bridge (parented to one root so it can fall as a unit) ----------------
    br = bpy.data.objects.new("bridge", None); bpy.context.scene.collection.objects.link(br)
    geo.box("deck", (140, 19.5, 0.5), (0, 0, DECK_Z - 0.25), concrete, parent=br)
    geo.box("asphalt", (140, 15.5, 0.08), (0, 0, DECK_Z + 0.04), asphalt, parent=br)
    for side in (-1, 1):
        geo.box(f"girder{side}", (140, 0.5, 2.6), (0, side * GIRDER_Y, DECK_Z - 1.8), steel, parent=br)
        geo.box(f"curb{side}", (140, 1.6, 0.35), (0, side * 8.6, DECK_Z + 0.17), concrete, parent=br)
        for k in range(70):  # railing posts
            geo.box(f"post{side}_{k}", (0.12, 0.12, 1.1), (-69 + k * 2, side * 9.5, DECK_Z + 0.9), rail, parent=br)
        geo.box(f"railtop{side}", (140, 0.12, 0.12), (0, side * 9.5, DECK_Z + 1.45), rail, parent=br)
    for xs in range(-66, 67, 6):  # cross frames between girders
        geo.box(f"xf{xs}", (0.25, 2 * GIRDER_Y, 0.3), (xs, 0, DECK_Z - 2.7), steel, parent=br)
    legs = {}
    for sx in (-1, 1):
        for sy in (-1, 1):
            top = (sx * LEG_TOP_X, sy * GIRDER_Y, DECK_Z - 3.0)
            foot = (sx * LEG_FOOT_X, sy * GIRDER_Y, ground_h(sx * LEG_FOOT_X, sy * GIRDER_Y) + 1.6)
            m = leg_mat if (sx, sy) == (-1, -1) else steel
            legs[(sx, sy)] = geo.member(f"leg{sx}{sy}", top, foot, 1.6, 1.2, m, parent=br)
            geo.box(f"thrust{sx}{sy}", (4.5, 3.5, 3.0), (foot[0] + sx * 0.6, foot[1], foot[2] - 2.2), concrete)
        geo.member(f"strut{sx}", (sx * LEG_TOP_X, -GIRDER_Y, DECK_Z - 3.2), (sx * LEG_TOP_X, GIRDER_Y, DECK_Z - 3.2), 0.6, 0.6, steel, parent=br, flange=False)
    sw_top = Vector((-LEG_TOP_X, -GIRDER_Y, DECK_Z - 3.0))
    sw_foot = Vector((-LEG_FOOT_X, -GIRDER_Y, ground_h(-LEG_FOOT_X, -GIRDER_Y) + 1.6))

    # tie plate at the SW leg foot (transverse, joins the leg flanges just above the shoe)
    leg_dir = (sw_top - sw_foot).normalized()
    plate_c = sw_foot + leg_dir * 0.9
    plate = geo.box("tie_plate", (1.9, 1.6, 0.22), plate_c, plate_mat, parent=br)
    plate.rotation_mode = "QUATERNION"; plate.rotation_quaternion = leg_dir.to_track_quat("Z", "Y")
    for k in range(8):  # bolts
        a = k / 8 * 6.283
        geo.cyl(f"bolt{k}", 0.05, 0.3, plate_c + Vector((math.cos(a) * 0.7, math.sin(a) * 0.55, 0.1)), rail, verts=8, parent=br)
    ring = geo.torus("plate_ring", 1.7, 0.07, plate_c, hot)
    ring.rotation_mode = "QUATERNION"; ring.rotation_quaternion = leg_dir.to_track_quat("Z", "Y")

    # drains: scuppers on the deck edge above the SW leg, clogged with leaves; downspout pipe
    scup = Vector((-LEG_TOP_X + 1.5, -7.3, DECK_Z + 0.09))
    geo.box("scupper", (0.6, 0.45, 0.05), scup, mat.flat("grate", (0.05, 0.05, 0.05), 0.5, 0.6), parent=br)
    for k in range(14):  # leaf pile on the grate
        r2 = random.Random(100 + k)
        geo.cyl(f"leaf{k}", r2.uniform(0.08, 0.16), 0.03, scup + Vector((r2.uniform(-0.35, 0.35), r2.uniform(-0.25, 0.25), 0.04 + k * 0.004)), leaves, verts=7, parent=br)
    clog_ring = geo.torus("clog_ring", 0.75, 0.05, scup + Vector((0, 0, 0.08)), hot)
    geo.cyl("downspout", 0.12, 3.0, scup + Vector((0, -0.5, -2.0)), rail, verts=12, parent=br)

    # debris pile + ponding water around the SW foot
    for k in range(90):
        r2 = random.Random(300 + k)
        p = sw_foot + Vector((r2.uniform(-2.0, 2.0), r2.uniform(-1.8, 1.8), -1.15 + r2.uniform(0, 0.35)))
        d = geo.cyl(f"debris{k}", r2.uniform(0.12, 0.3), r2.uniform(0.04, 0.12), p, leaves, verts=6, rot=(r2.uniform(-0.4, 0.4), r2.uniform(-0.4, 0.4), r2.uniform(0, 3)))
        d.scale = (1, 1, 0)
    puddle = geo.cyl("puddle", 2.4, 0.02, sw_foot + Vector((0, 0, -1.25)), water, verts=48)
    puddle.scale = (0, 0, 1)

    # traffic: articulated bus + four cars (NTSB: all on the bridge at the time)
    def vehicle(name, x, lane, length, h, col, glassy=True):
        b = geo.box(name, (length, 2.3, h), (x, lane, DECK_Z + 0.2 + h / 2), mat.flat(name + "_m", col, 0.35), bevel=0.15, parent=br)
        if glassy:
            geo.box(name + "_g", (length * 0.86, 2.35, h * 0.3), (x, lane, DECK_Z + 0.2 + h * 0.68), glass, parent=br)
        return b
    vehicle("bus_a", -8, -3.5, 11.5, 3.0, (0.92, 0.90, 0.85))
    vehicle("bus_b", 3.2, -3.5, 7.5, 3.0, (0.92, 0.90, 0.85))
    for k, (x, lane) in enumerate([(-30, 3.5), (14, 3.5), (30, -3.5), (-45, 3.5)]):
        vehicle(f"car{k}", x, lane, 4.5, 1.45, car_cols[k])

    # macro cutaway set (off-site at x=400): tie plate cross-section, as built vs what was left
    mx = Vector((400, 0, 10))
    ghost = geo.box("ghost_plate", (6.0, 3.0, 1.0), mx + Vector((0, 0, 0.5)), mat.glow("ghost", (0.55, 0.75, 1.0), 3.0))
    wf = ghost.modifiers.new("wire", "WIREFRAME"); wf.thickness = 0.04
    left = geo.box("left_plate", (6.0, 3.0, 1.0 / 8), mx + Vector((0, 0, 1.0 / 16)), plate_mat)
    left.scale = (1, 1, 8)  # starts full thickness, animates down to 1/8
    geo.box("macro_floor", (60, 60, 0.1), mx + Vector((0, 0, -0.06)), mat.flat("studio", (0.03, 0.035, 0.045), 1.0))

    def text3d(name, body, loc, size, m, rot=(math.radians(75), 0, 0)):
        cu = bpy.data.curves.new(name, "FONT"); cu.body = body; cu.size = size; cu.align_x = "CENTER"; cu.extrude = 0.02
        ob = bpy.data.objects.new(name, cu); bpy.context.scene.collection.objects.link(ob)
        ob.location = loc; ob.rotation_euler = rot; cu.materials.append(m)
        ob.visible_shadow = False  # a back-lit label threw a mirrored-looking shadow on the studio floor
        return ob
    white = mat.flat("label_white", (1, 1, 1), 0.4, emit=2.0)
    t_built = text3d("lbl_built", "AS BUILT  0.75 in", mx + Vector((0, -2.0, 1.55)), 0.42, white)
    t_left = text3d("lbl_left", "LEFT:  ABOUT 1/8", mx + Vector((0.9, -1.9, 0.3)), 0.4, hot, rot=(math.radians(90), 0, 0))
    t_left.scale = (0, 0, 0)

    # ---------------- beats (word-timed) ----------------
    t_fell = word_time(tl, 0, "fell")
    t_across = word_time(tl, 4, "across")
    t_eighth = word_time(tl, 4, "eighth")
    t_backup = word_time(tl, 5, "backup")
    t_gave = word_time(tl, 6, "gave")
    t_drop = word_time(tl, 6, "dropped")

    # hook: the deck lurches down, then time snaps back at "Rainwater..."
    anim.path(br, "location", [(0, (0, 0, 0)), (t_fell, (0, 0, 0)), (T[1] - 0.05, (0, 0, -4.5))], interp="BEZIER")
    anim.path(br, "rotation_euler", [(0, (0, 0, 0)), (t_fell, (0, 0, 0)), (T[1] - 0.05, (0.0, math.radians(-2.5), 0))])
    anim.path(br, "location", [(T[1], (0, 0, 0))], interp="CONSTANT")
    anim.path(br, "rotation_euler", [(T[1], (0, 0, 0))], interp="CONSTANT")
    # clog callout pulses while the drains are named
    clog_ring.scale = (0, 0, 0)
    anim.path(clog_ring, "scale", [(T[1] + 0.6, (0, 0, 0)), (T[1] + 1.0, (1.2, 1.2, 1)), (T[2] + 0.8, (1, 1, 1)), (T[2] + 1.0, (0, 0, 0))])
    # water: from the clogged scupper down the SW leg to the foot, for the drains/legs lines
    path_pts = [scup + Vector((0, -0.6, -0.4)), sw_top + Vector((0, -0.75, 0.2)), sw_foot + Vector((0, -0.75, 0.6)), sw_foot + Vector((0.3, -0.75, -1.1))]
    fx.drops("drop", path_pts, T[2] - 0.3, T[4], 42, 2.6, water, r=0.09)
    # debris grows and the puddle spreads at "At the bottom..."
    for o in bpy.data.objects:
        if o.name.startswith("debris"):
            anim.path(o, "scale", [(T[3], (1, 1, 0)), (T[3] + 1.2 + random.Random(o.name).uniform(0, 0.8), (1, 1, 1))])
    anim.path(puddle, "scale", [(T[3], (0, 0, 1)), (T[3] + 1.5, (1, 1, 1))])
    # rust creeps in across the leg foot and the plate ("So it rusted")
    anim.socket(leg_rust, [(T[3], 0.0), (T[4] + 1.6, 0.85)])
    anim.socket(plate_rust, [(T[3] + 0.5, 0.0), (T[4] + 1.6, 1.0)])
    # cutaway: plate thins from as-built to ~1/8 on "eighth"
    anim.path(left, "scale", [(t_across + 0.2, (1, 1, 8)), (t_eighth + 0.1, (1, 1, 1))])
    anim.path(t_left, "scale", [(t_eighth - 0.05, (0, 0, 0)), (t_eighth + 0.25, (1, 1, 1))])
    # "no backup": the ring around the plate flares
    ring.scale = (0, 0, 0)
    anim.path(ring, "scale", [(T[5], (0, 0, 0)), (T[5] + 0.3, (1.3, 1.3, 1)), (t_backup + 0.4, (1.0, 1.0, 1)), (T[6] - 0.05, (1, 1, 1)), (T[6], (0, 0, 0))])
    # collapse on "gave": the SW leg kicks out, the deck drops ~27 m (gravity: ease-in), slight roll
    t0 = t_gave + 0.15
    fall = 2.3
    frames = []
    for k in range(13):
        u = k / 12
        frames.append((t0 + u * fall, (0, 0, -27.0 * u * u)))
    anim.path(br, "location", [(t0 - 0.02, (0, 0, 0))] + frames, interp="LINEAR")
    anim.path(br, "rotation_euler", [(t0 - 0.02, (0, 0, 0)), (t0 + fall, (math.radians(-3), math.radians(2.5), 0))], interp="BEZIER")
    sw = legs[(-1, -1)]
    anim.path(sw, "rotation_euler", [(t0 - 0.02, tuple(sw.rotation_euler)), (t0 + 0.8, (sw.rotation_euler[0] + 0.5, sw.rotation_euler[1], sw.rotation_euler[2]))])
    # dust on impact
    dust_m = bpy.data.materials.new("dust"); dust_m.use_nodes = True
    pb = dust_m.node_tree.nodes["Principled BSDF"]; pb.inputs["Base Color"].default_value = (0.75, 0.72, 0.68, 1); pb.inputs["Roughness"].default_value = 1
    if hasattr(dust_m, "surface_render_method"):
        dust_m.surface_render_method = "BLENDED"
    for k in range(16):
        r2 = random.Random(500 + k)
        p = Vector((r2.uniform(-60, 60), r2.uniform(-10, 10), ground_h(0, 0) + 3 + r2.uniform(0, 4)))
        s = geo.cyl(f"dustp{k}", 1.0, 1.0, p, dust_m, verts=16)
        s.scale = (0, 0, 0)
        anim.path(s, "scale", [(t0 + fall - 0.05, (0, 0, 0)), (t0 + fall + 1.6, (r2.uniform(3, 6),) * 2 + (r2.uniform(1.5, 3),))])
    anim.socket(pb.inputs["Alpha"], [(t0 + fall, 0.35), (t0 + fall + 3.0, 0.0)])

    # ---------------- camera director ----------------
    cam, tgt = camd.rig(28)
    keys = [
        (0.0, (14, -34, 2.5), (-12, 0, DECK_Z - 2), 20, False),                    # hook: low hero from the park
        (T[1] - 0.05, (12, -28, 3), (-14, 0, DECK_Z - 7), 20, False),
        (T[1], (-36, -26, DECK_Z + 4.5), tuple(scup), 32, True),                 # the drains, on the deck
        (T[2] - 0.05, (-31, -16, DECK_Z + 2.8), tuple(scup), 40, False),
        (T[2], (-22, -30, DECK_Z - 1), tuple(sw_top), 30, True),                 # follow water down the leg
        (T[3] - 0.05, (-38, -27, sw_foot.z + 6), tuple(sw_foot + Vector((0, 0, 2))), 30, False),
        (T[3], (-40, -19, sw_foot.z + 2.5), tuple(sw_foot), 38, True),           # the foot: debris, water
        (t_across, (-42, -15, sw_foot.z + 1.4), tuple(plate_c), 50, False),
        (t_across + 1 / 30, tuple(mx + Vector((6, -11, 1.9))), tuple(mx + Vector((0.5, 0, 0.45))), 45, True),  # cutaway: near side-on so thickness reads
        (T[5] - 0.05, tuple(mx + Vector((4.5, -9.5, 1.5))), tuple(mx + Vector((0.5, 0, 0.4))), 45, False),
        (T[5], (-41, -14, sw_foot.z + 1.6), tuple(plate_c), 45, True),           # no backup: the plate
        (T[6] - 0.05, (-38, -16, sw_foot.z + 3.5), tuple(plate_c), 38, False),
        (T[6], (16, -52, 3), (-10, 0, DECK_Z - 13), 18, True),                  # collapse wide: LOCKED frame so the drop reads as a fall
        (t0 + fall + 1.0, (15.6, -51.2, 3.1), (-10, 0, DECK_Z - 13.5), 18, False),
        (T[7], (20, -70, 40), (0, 0, 9), 28, True),                             # aftermath, high
        (dur, (10, -48, 52), (0, 0, 9), 28, False),
    ]
    camd.shots(cam, tgt, keys)
    camd.shake(cam, [(t_fell, 0.9, 0.35), (t0 + fall - 0.1, 1.2, 0.8)])
    bpy.context.scene.frame_set(1)
    return {"duration": dur, "beats": {"fell": t_fell, "across": t_across, "eighth": t_eighth, "backup": t_backup, "gave": t_gave, "impact": t0 + fall}}
