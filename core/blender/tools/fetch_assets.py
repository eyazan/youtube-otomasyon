import json, os, urllib.request, time
UA={"User-Agent": "blender-asset-fetch/1.0"}
A = os.path.expanduser("~/yt3d-work/assets"); rec = []
def get(url, dst):
    if not os.path.exists(dst):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=300).read(); open(dst + ".part", "wb").write(data); os.replace(dst + ".part", dst)
    return os.path.getsize(dst)
def api(p): return json.load(urllib.request.urlopen(urllib.request.Request("https://api.polyhaven.com/" + p, headers=UA), timeout=60))
def ph(kind, aid, res="2k"):
    info = api("info/" + aid); files = api("files/" + aid); out = []
    if kind == "hdri":
        u = files["hdri"][res]["hdr"]["url"]; d = f"{A}/hdri/{aid}_{res}.hdr"; get(u, d); out.append(d)
    elif kind == "tex":
        for m in ["Diffuse", "Rough", "nor_gl", "Displacement", "AO", "arm", "Metal"]:
            if m in files and res in files[m]:
                f = files[m][res]; fmt = "jpg" if "jpg" in f else "png" if "png" in f else list(f)[0]
                u = f[fmt]["url"]; d = f"{A}/tex/{aid}/{aid}_{m}_{res}.{fmt}"; get(u, d); out.append(d)
    elif kind == "model":
        g = files["gltf"][res]["gltf"]; d = f"{A}/models/{aid}/{aid}_{res}.gltf"; get(g["url"], d); out.append(d)
        for rel, v in g.get("include", {}).items():
            dd = f"{A}/models/{aid}/{rel}"; get(v["url"], dd); out.append(dd)
    rec.append({"id": aid, "kind": kind, "source": "Poly Haven", "page": f"https://polyhaven.com/a/{aid}",
                "license": "CC0 1.0 (Poly Haven: all assets CC0)", "authors": list(info.get("authors", {}).keys()),
                "resolution": res, "files": [os.path.relpath(x, A) for x in out], "downloaded": time.strftime("%Y-%m-%dT%H:%M:%S")})
    print(kind, aid, len(out), "files")
for h in ["rural_winter_roadside", "snow_field", "passendorf_snow"]: ph("hdri", h)
for t in ["rusty_painted_metal", "rusty_metal_02", "rust_coarse_01", "metal_plate", "concrete", "asphalt_snow", "snow_02", "brown_mud_leaves_01", "dry_decay_leaves", "bark_brown_02", "chipped_concrete"]: ph("tex", t)
for m in ["dead_tree_trunk", "dead_tree_trunk_02", "dry_branches_medium_01", "fir_sapling", "boulder_01"]: ph("model", m, "1k")
# CC-BY low-poly bus for comparison (attribution required)
get("https://static.poly.pizza/acc9ab7a-ed54-4c1c-adb1-f5fe161eebd5.glb", f"{A}/models/montreal_bus_polypizza/montreal_bus.glb")
rec.append({"id": "montreal_bus", "kind": "model", "source": "Poly Pizza", "page": "https://poly.pizza/m/fFCCghvRImG",
            "license": "CC-BY 3.0 (attribution required: 'Montreal Bus' by Nick Ladd via Poly Pizza)", "authors": ["Nick Ladd"],
            "files": ["models/montreal_bus_polypizza/montreal_bus.glb"], "downloaded": time.strftime("%Y-%m-%dT%H:%M:%S"), "note": "low-poly; evaluation only"})
json.dump(rec, open(f"{A}/licenses.json", "w"), indent=1)
