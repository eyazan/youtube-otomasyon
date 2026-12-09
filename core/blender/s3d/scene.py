"""Scene reset, colour management, world and render profiles (preview / production)."""
import bpy
from . import anim

PROFILES = {
    # EEVEE in Blender 5.x is "BLENDER_EEVEE". Samples are EEVEE TAA render samples.
    "preview": {"res": (540, 960), "samples": 16},
    "production": {"res": (1080, 1920), "samples": 64},
    "preview_long": {"res": (960, 540), "samples": 16},
    "production_long": {"res": (1920, 1080), "samples": 64},
}


def reset(duration_s, profile="preview"):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.fps = anim.FPS
    s.frame_start = 1
    s.frame_end = anim.f(duration_s)
    p = PROFILES[profile]
    s.render.engine = "BLENDER_EEVEE"
    s.render.resolution_x, s.render.resolution_y = p["res"]
    s.render.resolution_percentage = 100
    s.eevee.taa_render_samples = p["samples"]
    for attr, val in (("use_shadows", True), ("use_raytracing", False)):
        if hasattr(s.eevee, attr):
            setattr(s.eevee, attr, val)
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Punchy" if "AgX - Punchy" in [i.identifier for i in s.view_settings.bl_rna.properties["look"].enum_items] else "None"
    s.render.image_settings.file_format = "PNG"
    s.render.image_settings.color_mode = "RGB"
    s.render.film_transparent = False
    return s


def world(color=(0.02, 0.03, 0.05), strength=1.0, horizon=None):
    """Gradient sky: horizon colour near the horizon, `color` overhead."""
    w = bpy.data.worlds.new("World")
    bpy.context.scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes["Background"]
    if horizon:
        tc = nt.nodes.new("ShaderNodeTexCoord")
        sep = nt.nodes.new("ShaderNodeSeparateXYZ")
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        nt.links.new(tc.outputs["Generated"], sep.inputs[0])
        nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
        ramp.color_ramp.elements[0].position = 0.45
        ramp.color_ramp.elements[0].color = (*horizon, 1)
        ramp.color_ramp.elements[1].position = 0.75
        ramp.color_ramp.elements[1].color = (*color, 1)
        nt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    else:
        bg.inputs["Color"].default_value = (*color, 1)
    bg.inputs["Strength"].default_value = strength
    return w


def mist(start=20.0, depth=200.0):
    s = bpy.context.scene
    s.world.mist_settings.start = start
    s.world.mist_settings.depth = depth
