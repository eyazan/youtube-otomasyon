import sys
import numpy as np
a, b = np.load(sys.argv[1]), np.load(sys.argv[2])
objs = sorted({k.split("#")[0] for k in a.files})
diffs = []
for o in objs:
    for part in ("co", "cn", "sm", "mi", "mats"):
        k = f"{o}#{part}"
        if k not in b.files:
            diffs.append((o, part, "missing")); continue
        x, y = a[k], b[k]
        if x.shape != y.shape:
            diffs.append((o, part, f"shape {x.shape} vs {y.shape}")); continue
        if part in ("co", "cn"):
            d = float(np.abs(x - y).max()) if x.size else 0.0
            if d > (1e-4 if part == "co" else 1e-3): diffs.append((o, part, round(d, 5)))
        elif not np.array_equal(x, y):
            diffs.append((o, part, f"{int((x != y).sum())} differ" if part != "mats" else f"{x[0]} -> {y[0]}"))
print("objects", len(objs), "differences", len(diffs))
from collections import Counter
print(Counter((p, str(v)[:20]) for o, p, v in diffs).most_common(8))
for d in diffs[:15]: print(d)
