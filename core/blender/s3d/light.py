"""Lighting rigs per channel identity (see config/blender-channels.json)."""
import math
import bpy


def _light(kind, name, energy, color, loc=(0, 0, 10), rot=(0, 0, 0), size=None):
    ld = bpy.data.lights.new(name, kind); ld.energy = energy; ld.color = color
    if size is not None and hasattr(ld, "angle") and kind == "SUN":
        ld.angle = size
    elif size is not None and hasattr(ld, "shadow_soft_size"):
        ld.shadow_soft_size = size
    ob = bpy.data.objects.new(name, ld); bpy.context.scene.collection.objects.link(ob)
    ob.location = loc; ob.rotation_euler = rot
    return ob


def rig(identity):
    """identity: dict with key/fill/rim colours and sun elevation/azimuth (degrees)."""
    el = math.radians(identity.get("sun_elevation", 35)); az = math.radians(identity.get("sun_azimuth", 135))
    key = _light("SUN", "key", identity.get("key_energy", 3.0), identity["key"], rot=(math.pi / 2 - el, 0, az), size=math.radians(identity.get("sun_softness", 3)))
    rim = _light("SUN", "rim", identity.get("rim_energy", 1.5), identity["rim"], rot=(math.pi / 2 - math.radians(15), 0, az + math.pi))
    return key, rim
