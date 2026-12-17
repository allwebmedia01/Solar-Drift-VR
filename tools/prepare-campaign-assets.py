#!/usr/bin/env python3
"""Prepare pinned CC0 game models; verify SHA256 before serving or deploying."""
import hashlib, pathlib, urllib.request, subprocess, tempfile, tarfile, shutil
root = pathlib.Path("WebLive")
assets = root / "assets" / "campaign"
assets.mkdir(parents=True, exist_ok=True)
models = [
 ("interceptor.glb","https://tevy.dev/models/scifi-fighter/v1/lod1.glb","df7c9a67d803d2cea41872a6fc841bda8fb338515fdc70d4b3093a7e99ea5c44",720172),
 ("mothership.glb","https://tevy.dev/models/scifi-dropship/v1/lod1.glb","365af9eb3c6755a40b70adf31391a8021d28f66906cf4a967d7105d2c48fbd01",849876),
]
for name,url,digest,size in models:
    dest=assets/name
    if dest.exists() and hashlib.sha256(dest.read_bytes()).hexdigest()==digest: continue
    with urllib.request.urlopen(url,timeout=60) as r: data=r.read(size+1)
    if len(data)!=size or hashlib.sha256(data).hexdigest()!=digest or data[:4]!=b"glTF": raise SystemExit("Asset verification failed: "+name)
    dest.write_bytes(data)
    print("Verified",name,size)
# Match the vendored Three.js revision exactly. Use official npm release, not runtime CDNs.
with tempfile.TemporaryDirectory() as temp:
    subprocess.run(["npm","pack","three@0.180.0","--ignore-scripts","--pack-destination",temp,"--silent"],check=True)
    with tarfile.open(pathlib.Path(temp)/"three-0.180.0.tgz") as tar:
        for item in tar.getmembers():
            n=item.name
            if not item.isfile() or not n.startswith("package/examples/jsm/"): continue
            rel=n.removeprefix("package/examples/jsm/")
            if rel in ("loaders/KTX2Loader.js","loaders/DRACOLoader.js") or rel.startswith("libs/draco/gltf/") and pathlib.Path(rel).suffix in (".js",".wasm") or rel.startswith("libs/basis/") and pathlib.Path(rel).suffix in (".js",".wasm",".txt") or rel in ("libs/ktx-parse.module.js","libs/zstddec.module.js","libs/meshopt_decoder.module.js","utils/WorkerPool.js","utils/BufferGeometryUtils.js","math/ColorSpaces.js"):
                dest=root/"vendor"/rel
                dest.parent.mkdir(parents=True,exist_ok=True)
                dest.write_bytes(tar.extractfile(item).read())
print("Campaign assets and matching compressed-texture decoders ready.")

# NASA SVS #3895, 4096x2048 celestial star map. Keep a local copy, no runtime hotlink.
def jpeg_size(data):
    if data[:2] != b"\xff\xd8": raise ValueError("Not JPEG")
    i=2
    while i+8<len(data):
        if data[i]!=255: raise ValueError("Invalid JPEG marker")
        while data[i]==255: i+=1
        marker=data[i]; i+=1
        if marker in (0xd8,0xd9): continue
        n=int.from_bytes(data[i:i+2],"big")
        if marker in (0xc0,0xc1,0xc2,0xc3):
            return (int.from_bytes(data[i+5:i+7],"big"),int.from_bytes(data[i+3:i+5],"big"))
        if n<2: break
        i+=n
    raise ValueError("No JPEG dimensions")
sky=assets/"nasa-starfield-4k.jpg"
if not sky.exists() or jpeg_size(sky.read_bytes())!=(4096,2048):
    url="https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a003800/a003895/starmap_4k.jpg"
    req=urllib.request.Request(url,headers={"User-Agent":"SolarDrift-Educational-Exhibit/1.0"})
    with urllib.request.urlopen(req,timeout=60) as r: data=r.read(16*1024*1024+1)
    if len(data)>16*1024*1024 or jpeg_size(data)!=(4096,2048): raise SystemExit("NASA starfield size mismatch")
    sky.write_bytes(data)
print("NASA SVS starfield 4096x2048",hashlib.sha256(sky.read_bytes()).hexdigest())

# V29: version-pinned CC0 fictional spacecraft and NASA educational models.
import json, struct
extras = [
 ("freighter.glb","https://tevy.dev/models/scifi-freighter/v1/lod1.glb",4),
 ("shuttle.glb","https://tevy.dev/models/scifi-shuttle/v1/lod1.glb",4),
 ("hangar.glb","https://tevy.dev/models/scifi-hangar/v2/lod1.glb",4),
 ("sentry.glb","https://tevy.dev/models/sentry-turret/v1/lod2.glb",2),
 ("nasa-iss.glb","https://assets.science.nasa.gov/content/dam/science/cds/3d/resources/model/international-space-station-%28iss%29-%28a%29/International%20Space%20Station%20%28ISS%29%20%28A%29.glb",4),
 ("nasa-moon.glb","https://assets.science.nasa.gov/content/dam/science/cds/svs/a010000/a014900/a014959/Moon_NASA_LRO_15k_Grid_Small.glb",12),
]
for name,url,limit_mb in extras:
    dest=assets/name
    req=urllib.request.Request(url,headers={"User-Agent":"SolarDrift-Educational-Exhibit/1.0"})
    with urllib.request.urlopen(req,timeout=90) as response:
        data=response.read(limit_mb*1024*1024+1)
    if len(data)>limit_mb*1024*1024 or len(data)<20 or data[:4]!=b"glTF": raise SystemExit("Invalid GLB "+name)
    version,total,n,kind=struct.unpack_from("<IIII",data,4)
    if version!=2 or total!=len(data) or kind!=0x4e4f534a or n>len(data)-20: raise SystemExit("Invalid GLB container "+name)
    meta=json.loads(data[20:20+n])
    for item in meta.get("buffers",[])+meta.get("images",[]):
        if item.get("uri") and not item["uri"].startswith("data:"): raise SystemExit("External dependency in "+name)
    if not meta.get("meshes"): raise SystemExit("Empty model "+name)
    dest.write_bytes(data)
    print("V29 verified GLB",name,len(data),hashlib.sha256(data).hexdigest())

# V30: CC0 audio from the original authors' OpenGameArt uploads.
import io, zipfile
audio_dir=root/"assets"/"arcade"
audio_dir.mkdir(parents=True,exist_ok=True)
def verified_download(url,digest,limit):
    with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"SolarDrift-Educational-Exhibit/1.0"}),timeout=90) as r:
        data=r.read(limit+1)
    if len(data)>limit or hashlib.sha256(data).hexdigest()!=digest: raise SystemExit("Audio/asset checksum mismatch: "+url)
    return data
archive=verified_download("https://opengameart.org/sites/default/files/sci-fi_sounds.zip","119340f351a5098ad814f78719438c0da355a9ce8a4c8a3af6a8d48aa3d49e04",12*1024*1024)
mapping={"laser":"laserSmall_000","plasma":"laserLarge_001","ion":"laserLarge_004","emp":"forceField_002","hit":"impactMetal_001","destroy":"explosionCrunch_002","impact":"lowFrequency_explosion_000","boss":"spaceEngineLarge_001","start":"computerNoise_000","pickup":"laserRetro_002","combo":"laserRetro_004","clear":"forceField_004","lose":"lowFrequency_explosion_001"}
with zipfile.ZipFile(io.BytesIO(archive)) as z:
    members={pathlib.PurePosixPath(n).name:n for n in z.namelist()}
    for key,source in mapping.items():
        data=z.read(members[source+".ogg"])
        if not data.startswith(b"OggS"): raise SystemExit("Invalid OGG "+source)
        (audio_dir/(key+".ogg")).write_bytes(data)
# V32 cinematic orchestral/electronic tracks (CC0, Vitalezzz).
for local,source,digest in [
    ("menu","outworld","1f7f99d3499ba918a95fe56488ead5add03331d603e17126279cbf9bcdb24d65"),
    ("battle","joining_forces","aa28c585a15ffaed4fecf956636baf6e30fa36c9b78b71c70e4393120f85cea7"),
    ("boss-music","eclipse_legion","ae533fd103cb2339dcc810801fcae7f43e2e87ceec23689cd3b1bc8f24b48f5d"),
]:
    data=verified_download("https://opengameart.org/sites/default/files/"+source+".mp3",digest,12*1024*1024)
    (audio_dir/(local+".mp3")).write_bytes(data)
print("V32 verified 13 CC0 Kenney samples and three Vitalezzz cinematic tracks")
