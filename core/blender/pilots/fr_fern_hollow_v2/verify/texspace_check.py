import bpy
names = ["clog", "tie_plate", "deck_slab", "girder1", "bus0"]
for n in names:
    o = bpy.data.objects.get(n)
    if not o: continue
    uses = set()
    for slot in o.material_slots:
        m = slot.material
        if m and m.node_tree:
            for nd in m.node_tree.nodes:
                if nd.type == "TEX_COORD":
                    uses |= {s.name for s in nd.outputs if s.is_linked}
                if nd.type.startswith("TEX_") and nd.type != "TEX_COORD" and not nd.inputs.get("Vector", None) is None and not nd.inputs["Vector"].is_linked:
                    uses.add(f"implicit:{nd.type}")
    me = o.data
    print("TEX", n, sorted(uses), "uv", len(me.uv_layers), "auto_texspace", me.use_auto_texspace, tuple(round(x, 3) for x in me.texspace_location), tuple(round(x, 3) for x in me.texspace_size))
