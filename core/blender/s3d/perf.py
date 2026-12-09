"""Render-time performance: freeze modifier stacks whose result never changes over the animation.

Why (measured 9 Ara 2026, Fern Hollow v2, M1): an EXACT boolean on a 55k-poly tie plate parented to an
animated leg was re-evaluated on every frame. Depsgraph cost 10.1-10.6 s per frame_set (0.02 s without it)
and the EEVEE frame took ~121 s instead of ~6.2 s. The holes are rigid with the leg, so the result in the
object's own space is the same on every frame and can be computed once.

Safety rule (no guessing): a stack is frozen only if its evaluated vertices in OBJECT space are identical
(within `tol` metres, default 0.1 mm) on every sampled frame and the topology does not change.
`tol`: an EXACT boolean under a rotating parent shows ~0.04 mm float noise in object space (measured on the
tie plate); 0.1 mm is ~0.1 px even in the 1 m-wide macro close-up, so it is below anything a frame can show.
Anything that varies (an animated lattice, a moving boolean cutter, a time-driven displace) is left untouched and reported.
The object keeps its own animation (transform, parent); only the mesh data is replaced.

Scope (measured, 9 Ara 2026): stacks with a BOOLEAN are frozen (tie plate: macro close-up SSIM 0.99991,
max 7/255 = render noise); stacks of only LATTICE/BEVEL are frozen (446 objects, frames 32/48/100: max 1/255).
A stack that mixes SUBSURF/DISPLACE with a lattice but has no boolean is NOT frozen: freezing the mud clog
(BEVEL+SUBSURF+DISPLACE+LATTICE) gave identical evaluated vertices/normals yet a reproducible 29/255 texture
deviation on 33 px (cause not found; not motion blur). Those stacks are cheap, so they stay live.
"""
import bpy
import numpy as np


def _local_coords(ob, depsgraph):
    ev = ob.evaluated_get(depsgraph)
    me = ev.to_mesh()
    try:
        co = np.empty(len(me.vertices) * 3, dtype=np.float64)
        me.vertices.foreach_get("co", co)
        return co.reshape(-1, 3), len(me.polygons)
    finally:
        ev.to_mesh_clear()


SAFE_WITHOUT_BOOLEAN = {"LATTICE", "BEVEL"}


def _eligible(ob, types):
    kinds = {m.type for m in ob.modifiers}
    if not kinds & set(types):
        return False, None
    if "BOOLEAN" in kinds or kinds <= SAFE_WITHOUT_BOOLEAN:
        return True, None
    return False, "mixed stack without boolean (" + "+".join(m.type for m in ob.modifiers) + "): kept live, see module doc"


def _sample_frames(scene, n=5):
    a, b = scene.frame_start, scene.frame_end
    if b <= a:
        return [a]
    return sorted({int(round(a + (b - a) * i / (n - 1))) for i in range(n)})


def freeze_invariant_stacks(scene=None, types=("BOOLEAN", "LATTICE"), frames=None, tol=1e-4, dry_run=False):
    """Freeze every mesh object whose modifier stack contains one of `types` and whose evaluated
    object-space geometry is identical on all `frames` (default: 5 frames spread over the scene range).
    Returns a report: {"frozen": [...], "kept": [{name, reason}], "frames": [...]}."""
    scene = scene or bpy.context.scene
    frames = frames or _sample_frames(scene)
    rep = {"frozen": [], "kept": [], "frames": frames}
    cand = []
    for o in scene.objects:
        if o.type != "MESH":
            continue
        ok, why = _eligible(o, types)
        if ok:
            cand.append(o)
        elif why:
            rep["kept"].append({"name": o.name, "reason": why})
    if not cand:
        return rep
    keep_frame = scene.frame_current
    ref = {}
    varying = {}
    for f in frames:
        scene.frame_set(f)
        dg = bpy.context.evaluated_depsgraph_get()
        for o in cand:
            if o.name in varying:
                continue
            co, npoly = _local_coords(o, dg)
            if o.name not in ref:
                ref[o.name] = (co, npoly)
                continue
            co0, np0 = ref[o.name]
            if co.shape != co0.shape or npoly != np0:
                varying[o.name] = f"topology changes at frame {f}"
            elif len(co) and float(np.abs(co - co0).max()) > tol:
                varying[o.name] = f"geometry moves in object space at frame {f} (max {float(np.abs(co - co0).max()):.4g} m)"
    scene.frame_set(frames[0])
    dg = bpy.context.evaluated_depsgraph_get()
    for o in cand:
        if o.name in varying:
            rep["kept"].append({"name": o.name, "reason": varying[o.name]})
            continue
        mods = [m.type for m in o.modifiers]
        if not dry_run:
            me = bpy.data.meshes.new_from_object(o.evaluated_get(dg), preserve_all_data_layers=True, depsgraph=dg)
            o.modifiers.clear()
            o.data = me
        rep["frozen"].append({"name": o.name, "modifiers": mods, "polygons": ref[o.name][1]})
    scene.frame_set(keep_frame)
    return rep


def depsgraph_cost(scene=None, frames=None):
    """Seconds spent re-evaluating the scene per frame change (the part of a frame that is not sampling)."""
    import time
    scene = scene or bpy.context.scene
    frames = frames or _sample_frames(scene, 3)
    out = {}
    for f in frames:
        t = time.time()
        scene.frame_set(f)
        bpy.context.evaluated_depsgraph_get().update()
        out[f] = round(time.time() - t, 3)
    return out
