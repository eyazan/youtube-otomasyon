"""Material library: procedural, texture-free (no downloads), so renders are reproducible offline."""
import bpy

_cache = {}


def _new(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    return m, m.node_tree, m.node_tree.nodes["Principled BSDF"]


def flat(name, color, rough=0.6, metal=0.0, emit=0.0):
    if name in _cache:
        return _cache[name]
    m, nt, p = _new(name)
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    if emit:
        p.inputs["Emission Color"].default_value = (*color, 1)
        p.inputs["Emission Strength"].default_value = emit
    _cache[name] = m
    return m


def noisy(name, c1, c2, scale=8.0, rough=0.8, metal=0.0, bump=0.3):
    """Two-tone procedural surface (concrete, asphalt, ground) with matching bump."""
    if name in _cache:
        return _cache[name]
    m, nt, p = _new(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = scale
    nz.inputs["Detail"].default_value = 8
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*c1, 1)
    ramp.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    nt.links.new(nz.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = bump
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs["Normal"], p.inputs["Normal"])
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    _cache[name] = m
    return m


def corrodible(name, steel=(0.30, 0.31, 0.33), rust=(0.42, 0.12, 0.03), scale=14.0):
    """Steel that rusts over time. Returns (material, amount_socket): animate amount 0 -> 1.
    The rust spreads through a noise mask, so it creeps in patches rather than fading uniformly."""
    m, nt, p = _new(name)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = scale
    nz.inputs["Detail"].default_value = 10
    nz.inputs["Roughness"].default_value = 0.65
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    amt = nt.nodes.new("ShaderNodeValue")
    amt.label = "rust_amount"
    amt.outputs[0].default_value = 0.0
    # mask = smoothstep(1-amount-0.08, 1-amount+0.08, noise)
    inv = nt.nodes.new("ShaderNodeMath"); inv.operation = "SUBTRACT"; inv.inputs[0].default_value = 1.0
    nt.links.new(amt.outputs[0], inv.inputs[1])
    lo = nt.nodes.new("ShaderNodeMath"); lo.operation = "SUBTRACT"; lo.inputs[1].default_value = 0.08
    hi = nt.nodes.new("ShaderNodeMath"); hi.operation = "ADD"; hi.inputs[1].default_value = 0.08
    nt.links.new(inv.outputs[0], lo.inputs[0]); nt.links.new(inv.outputs[0], hi.inputs[0])
    mr = nt.nodes.new("ShaderNodeMapRange"); mr.interpolation_type = "SMOOTHSTEP"
    nt.links.new(nz.outputs["Fac"], mr.inputs["Value"])
    nt.links.new(lo.outputs[0], mr.inputs["From Min"]); nt.links.new(hi.outputs[0], mr.inputs["From Max"])
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = "RGBA"
    mix.inputs["A"].default_value = (*steel, 1); mix.inputs["B"].default_value = (*rust, 1)
    nt.links.new(mr.outputs["Result"], mix.inputs["Factor"])
    nt.links.new(mix.outputs["Result"], p.inputs["Base Color"])
    rr = nt.nodes.new("ShaderNodeMapRange")
    rr.inputs["To Min"].default_value = 0.45; rr.inputs["To Max"].default_value = 0.95
    nt.links.new(mr.outputs["Result"], rr.inputs["Value"])
    nt.links.new(rr.outputs["Result"], p.inputs["Roughness"])
    mt = nt.nodes.new("ShaderNodeMapRange")
    mt.inputs["To Min"].default_value = 0.7; mt.inputs["To Max"].default_value = 0.0
    nt.links.new(mr.outputs["Result"], mt.inputs["Value"])
    nt.links.new(mt.outputs["Result"], p.inputs["Metallic"])
    bp = nt.nodes.new("ShaderNodeBump"); bp.inputs["Strength"].default_value = 0.5
    nt.links.new(mr.outputs["Result"], bp.inputs["Height"]); nt.links.new(bp.outputs["Normal"], p.inputs["Normal"])
    return m, amt.outputs[0]


def glow(name, color, strength=6.0):
    """Highlight material for callouts (emissive, reads at a glance on a phone)."""
    return flat(name, color, rough=0.4, emit=strength)


def water(name="water"):
    if name in _cache:
        return _cache[name]
    m, nt, p = _new(name)
    p.inputs["Base Color"].default_value = (0.35, 0.65, 1.0, 1)
    p.inputs["Roughness"].default_value = 0.05
    p.inputs["Emission Color"].default_value = (0.25, 0.6, 1.0, 1)
    p.inputs["Emission Strength"].default_value = 2.5
    _cache[name] = m
    return m
