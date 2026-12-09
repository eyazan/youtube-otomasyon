"""Technical quality gate for a rendered 3D Short (objective checks only; content checks stay human).

  python3 core/blender/qc.py <video.mp4> [--long] [--json out.json]

Checks: container integrity, resolution, fps, duration window, black frames, frozen stretches,
loudness and true peak, audio/video length match, shot variety (scene cuts per 10 s).
Exit code 1 if any check FAILS. An LLM score is never a pass criterion here.
"""
import argparse, json, re, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("video"); ap.add_argument("--long", action="store_true"); ap.add_argument("--json")
a = ap.parse_args()


def run(args):
    return subprocess.run(args, capture_output=True, text=True)


res = {}
pr = run(["ffprobe", "-v", "error", "-show_entries", "stream=codec_type,codec_name,width,height,r_frame_rate,duration:format=duration", "-of", "json", a.video])
if pr.returncode:
    print("FAIL integrity", pr.stderr[:200]); sys.exit(1)
info = json.loads(pr.stdout)
v = next(s for s in info["streams"] if s["codec_type"] == "video")
au = next((s for s in info["streams"] if s["codec_type"] == "audio"), None)
dur = float(info["format"]["duration"])
num, den = (int(x) for x in v["r_frame_rate"].split("/"))
want = (1920, 1080) if a.long else (1080, 1920)
res["resolution"] = ((v["width"], v["height"]) == want, f'{v["width"]}x{v["height"]}')
res["fps"] = (abs(num / den - 30) < 0.01, round(num / den, 2))
res["codec"] = (v["codec_name"] == "h264" and au is not None and au["codec_name"] == "aac", f'{v["codec_name"]}/{au["codec_name"] if au else None}')
res["duration"] = ((60 <= dur) if a.long else (15 <= dur <= 60), round(dur, 2))
if au and au.get("duration"):
    res["av_length_match"] = (abs(float(au["duration"]) - float(v.get("duration", dur))) < 0.25, f'a={float(au["duration"]):.2f} v={float(v.get("duration", dur)):.2f}')
o = run(["ffmpeg", "-nostdin", "-i", a.video, "-vf", "blackdetect=d=0.2:pix_th=0.06,freezedetect=n=0.002:d=2.5", "-af", "ebur128=peak=true", "-f", "null", "-"]).stderr
blacks = re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", o)
res["black_frames"] = (not blacks, blacks[:3])
freezes = re.findall(r"freeze_start: ([\d.]+)", o)
res["frozen_over_2_5s"] = (not freezes, freezes[:3])
I = re.findall(r"I:\s+(-?[\d.]+) LUFS", o); TP = re.findall(r"Peak:\s+(-?[\d.]+) dBFS", o)
lufs = float(I[-1]) if I else None; tp = float(TP[-1]) if TP else None
res["loudness"] = (lufs is not None and -16.5 <= lufs <= -12.5, lufs)
res["true_peak"] = (tp is not None and tp <= -0.5, tp)
sc = run(["ffmpeg", "-nostdin", "-i", a.video, "-vf", "select='gt(scene,0.25)',showinfo", "-an", "-f", "null", "-"]).stderr
cuts = len(re.findall(r"pts_time:", sc))
res["shot_variety"] = (cuts / max(1, dur) * 10 >= 1.0, f"{cuts} cuts / {dur:.0f} s")
ok = all(r[0] for r in res.values())
for k, (p, val) in res.items():
    print(("PASS" if p else "FAIL"), k, val)
if a.json:
    json.dump({"video": a.video, "pass": ok, "checks": {k: {"pass": p, "value": val} for k, (p, val) in res.items()}}, open(a.json, "w"), indent=1)
sys.exit(0 if ok else 1)
