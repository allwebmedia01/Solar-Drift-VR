"""Validate source assets without starting Unity; not a compiler or a device test."""
import json
import pathlib
import sys
ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "Assets" / "Resources"
errors = []
warnings = []
def check(condition, message):
    if not condition:
        errors.append(message)
def read_json(path):
    try:
        return json.loads(path.read_text(encoding="utf-8-sig"))
    except (ValueError, OSError) as exc:
        errors.append(f"{path.relative_to(ROOT)}: {exc}")
        return {}
planets = ["sun","mercury","venus","earth","mars","jupiter","saturn","uranus","neptune"]
for name in planets + ["earth_clouds","earth_night","saturn_ring","milky_way","moon","io","europa","titan"]:
    check(any(p.stat().st_size > 1024 for p in (ASSETS / "Planets").glob(name + ".*") if p.suffix.lower() in (".jpg",".jpeg",".png",".webp")), "Missing texture: " + name)
for name in ["SolarSurface","SolarShell","SpaceTrail"]:
    check((ASSETS / (name + ".shader")).is_file(), "Missing shader: " + name)
check((ASSETS / "Fonts/Sarabun-Regular.ttf").is_file(), "Missing Thai font")
manifest = read_json(ROOT / "Packages/manifest.json")
for key in ["com.unity.xr.openxr","com.unity.xr.hands","com.unity.inputsystem"]:
    check(key in manifest.get("dependencies", {}), "Missing package: " + key)
thai = read_json(ROOT / "docs/narration-th.json")
astra = read_json(ROOT / "docs/astra-narration-th.json")
for name in planets + ["intro","complete"]:
    check(bool(thai.get(name)), "Missing narration script: " + name)
for name in ["launch","brake","energy","one_minute","correct","retry","chapter_1","chapter_2","chapter_3"]:
    check(bool(astra.get("astra_" + name)), "Missing ASTRA script: " + name)
for name in list(thai) + list(astra):
    if not any(p.stat().st_size > 1024 for p in (ASSETS / "Audio/VO").glob(name + ".*") if p.suffix.lower() in (".mp3",".wav",".ogg")):
        warnings.append("Missing recorded VO: " + name)
for folder in ["Assets/Scripts","Assets/Editor"]:
    for path in (ROOT / folder).glob("*.cs"):
        check(path.stat().st_size > 0, "Empty source: " + path.name)
for msg in warnings:
    print("WARNING:", msg)
for msg in errors:
    print("ERROR:", msg)
print(f"Preflight: {len(errors)} errors, {len(warnings)} warnings. Unity compilation not tested.")
sys.exit(bool(errors))
