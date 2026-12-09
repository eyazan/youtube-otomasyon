"""Compare verify/orig vs verify/fast dumps. Prints a JSON report (geometry + transforms + camera)."""
import json, sys, glob, os
import numpy as np
A, B = sys.argv[1], sys.argv[2]
sa, sb = json.load(open(f"{A}/state.json")), json.load(open(f"{B}/state.json"))
rep = {"frames": {}, "summary": {}}
worst_obj = 0.0; worst_mesh = 0.0; worst_name = None
for f in sa:
    a, b = sa[f], sb[f]
    common = set(a["objs"]) & set(b["objs"])
    dm = max(max(abs(x - y) for x, y in zip(a["objs"][n], b["objs"][n])) for n in common)
    worst_obj = max(worst_obj, dm)
    ma, mb = np.load(f"{A}/mesh_{int(f):03d}.npz"), np.load(f"{B}/mesh_{int(f):03d}.npz")
    meshes = {}
    for n in ma.files:
        if n not in mb.files: meshes[n] = "missing in fast"; continue
        va, vb = ma[n], mb[n]
        if va.shape != vb.shape:
            meshes[n] = f"vertex count {len(va)} vs {len(vb)}"; continue
        d = float(np.abs(va - vb).max()) if len(va) else 0.0
        if d > worst_mesh: worst_mesh, worst_name = d, n
        if n == "tie_plate": meshes[n] = {"verts": len(va), "max_dev_m": d, "bbox_a": [va.min(0).round(4).tolist(), va.max(0).round(4).tolist()]}
    rep["frames"][f] = {"objects_compared": len(common), "only_orig": sorted(set(a["objs"]) - common), "only_fast": sorted(set(b["objs"]) - common),
                        "max_matrix_dev": dm, "cam_lens": [a["cam_lens"], b["cam_lens"]], "fstop": [a["fstop"], b["fstop"]],
                        "accent": [a["accent"], b["accent"]], "hidden_diff": sorted(set(a["hidden"]) ^ set(b["hidden"])),
                        "meshes_checked": len(ma.files), "notes": meshes}
rep["summary"] = {"max_object_matrix_dev": worst_obj, "max_mesh_vertex_dev_m": worst_mesh, "worst_mesh": worst_name}
print(json.dumps(rep, indent=1))
