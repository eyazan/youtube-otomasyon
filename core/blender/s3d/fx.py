"""Effects: water drops that travel along a polyline (deck -> leg -> foot), staggered, looping."""
import bpy
from mathutils import Vector
from . import anim, geo


def drops(name, points, t0, t1, n, travel, mat, r=0.06, seed=1):
    """n drops; each one starts at t0 + i*(t1-t0-travel)/n and moves through `points` in `travel` s.
    Hidden (scale 0) outside its own trip, so the stream looks continuous without a particle system."""
    pts = [Vector(p) for p in points]
    seg = [(pts[i + 1] - pts[i]).length for i in range(len(pts) - 1)]
    total = sum(seg)
    out = []
    for i in range(n):
        d = geo.cyl(f"{name}_{i}", r, r * 2.4, pts[0], mat, verts=10)
        ts = t0 + i * max(0.05, (t1 - t0 - travel) / max(1, n))
        anim.path(d, "scale", [(ts - 0.04, (0, 0, 0)), (ts, (1, 1, 1)), (ts + travel, (1, 1, 1)), (ts + travel + 0.04, (0, 0, 0))], interp="CONSTANT")
        frames = []
        acc = 0.0
        for k, p in enumerate(pts):
            frames.append((ts + travel * (acc / total), tuple(p)))
            if k < len(seg):
                acc += seg[k]
        anim.path(d, "location", frames, interp="LINEAR")
        out.append(d)
    return out
