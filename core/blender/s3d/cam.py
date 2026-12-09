"""Camera director: one camera, a look-at target, eased moves, lens changes and impact shake.
Shots are (t, camera_location, target_location, lens_mm). Cuts are two keys 1 frame apart."""
import math, random
import bpy
from . import anim


def rig(lens=35.0):
    s = bpy.context.scene
    cd = bpy.data.cameras.new("cam"); cd.lens = lens; cd.clip_start = 0.05; cd.clip_end = 2000
    cam = bpy.data.objects.new("cam", cd); s.collection.objects.link(cam)
    tgt = bpy.data.objects.new("cam_target", None); s.collection.objects.link(tgt)
    c = cam.constraints.new("TRACK_TO"); c.target = tgt; c.track_axis = "TRACK_NEGATIVE_Z"; c.up_axis = "UP_Y"
    s.camera = cam
    return cam, tgt


def shots(cam, tgt, keys):
    """keys: [(t, loc, target, lens, cut)] — cut=True jumps instead of easing into this key."""
    prev = None
    for t, loc, target, lens, cut in keys:
        if cut and prev is not None:
            pt = t - 1.0 / anim.FPS
            anim.path(cam, "location", [(pt, prev[0])]); anim.path(tgt, "location", [(pt, prev[1])])
            anim.path(cam.data, "lens", [(pt, prev[2])])
        anim.path(cam, "location", [(t, loc)]); anim.path(tgt, "location", [(t, target)])
        anim.path(cam.data, "lens", [(t, lens)])
        prev = (loc, target, lens)


def shake(cam, events, seed=3):
    """events: [(t0, dur, amp)]. Offsets live on one parent empty, so the main camera path stays clean."""
    rnd = random.Random(seed)
    s = bpy.context.scene
    pe = bpy.data.objects.new("cam_shake", None); s.collection.objects.link(pe)
    cam.parent = pe
    keys = [(0.0, (0, 0, 0))]
    for t0, dur, amp in sorted(events):
        n = int(dur * anim.FPS)
        keys.append((t0 - 0.05, (0, 0, 0)))
        for i in range(0, n, 2):
            k = 1 - i / n
            keys.append((t0 + i / anim.FPS, (rnd.uniform(-1, 1) * amp * k, rnd.uniform(-1, 1) * amp * k * 0.5, rnd.uniform(-1, 1) * amp * k)))
        keys.append((t0 + dur, (0, 0, 0)))
    anim.path(pe, "location", keys, interp="LINEAR")
