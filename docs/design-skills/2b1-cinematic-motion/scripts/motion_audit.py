"""Inspect a user-supplied JSON array of RAF intervals; no rendering-FPS claims."""
import json
import math
import sys
from pathlib import Path

values = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
if not isinstance(values, list) or not values or any(not isinstance(v, (int, float)) or not math.isfinite(v) or v <= 0 for v in values):
    raise SystemExit("Supply a nonempty JSON array of positive finite millisecond intervals.")
ordered = sorted(values)
print(json.dumps({"samples": len(values), "mean_interval_ms": round(sum(values)/len(values), 2), "p95_interval_ms": round(ordered[max(0, math.ceil(len(values)*.95)-1)], 2), "over_33_3_ms": sum(v > 33.3 for v in values), "scope": "RAF callback cadence, not GPU rendering or a field performance guarantee"}, indent=2))
