"""Keyframe helpers: every motion is eased (no linear robot moves) and set per frame-accurate time."""
import bpy

FPS = 30


def f(t):
    """Seconds -> frame number (1-based, Blender's default start)."""
    return int(round(t * FPS)) + 1


def _fcurves(action):
    """Blender 4.4+ layered actions keep F-curves in channelbags; older ones on action.fcurves."""
    if hasattr(action, "fcurves") and len(getattr(action, "fcurves", [])):
        return list(action.fcurves)
    out = []
    for layer in getattr(action, "layers", []):
        for strip in layer.strips:
            for bag in getattr(strip, "channelbags", []):
                out.extend(bag.fcurves)
    return out


def path(obj, attr, frames, interp="BEZIER"):
    """frames: [(t, value), ...] -> keyframes. value may be a tuple for vector props."""
    for t, v in frames:
        setattr(obj, attr, v)
        obj.keyframe_insert(data_path=attr, frame=f(t))
    owner = obj.id_data if hasattr(obj, "id_data") else obj
    if owner.animation_data and owner.animation_data.action:
        for fc in _fcurves(owner.animation_data.action):
            for kp in fc.keyframe_points:
                kp.interpolation = interp


def socket(node_input, frames, interp="BEZIER"):
    """Animate a shader node input's default_value: frames [(t, v)]."""
    for t, v in frames:
        node_input.default_value = v
        node_input.keyframe_insert("default_value", frame=f(t))
