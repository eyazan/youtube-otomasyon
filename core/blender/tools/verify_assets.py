import json, os, hashlib, urllib.request
UA = {"User-Agent": "blender-asset-fetch/1.0"}; A = os.path.expanduser("~/yt3d-work/assets")
def api(p): return json.load(urllib.request.urlopen(urllib.request.Request("https://api.polyhaven.com/" + p, headers=UA), timeout=60))
def walk(d, out):
    if isinstance(d, dict):
        if "url" in d and "md5" in d: out.append(d)
        for v in d.values(): walk(v, out)
    return out
want = {}
for kind, ids in (("hdri", ["rural_winter_roadside", "snow_field", "passendorf_snow"]), ("tex", ["rusty_painted_metal", "rusty_metal_02", "rust_coarse_01", "metal_plate", "concrete", "asphalt_snow", "snow_02", "brown_mud_leaves_01", "dry_decay_leaves", "bark_brown_02", "chipped_concrete"]), ("model", ["dead_tree_trunk", "dead_tree_trunk_02", "dry_branches_medium_01", "fir_sapling", "boulder_01"])):
    for i in ids:
        for e in walk(api("files/" + i), []): want[e["url"].split("/")[-1]] = e["md5"]
bad = []; ok = 0
for root, _, files in os.walk(A):
    for f in files:
        if f in want:
            h = hashlib.md5(open(os.path.join(root, f), "rb").read()).hexdigest()
            if h != want[f]: bad.append(os.path.join(root, f))
            else: ok += 1
print("ok", ok, "bad", len(bad)); [print("BAD", b) for b in bad]
json.dump(bad, open("/tmp/yt3d/bad_files.json", "w"))
