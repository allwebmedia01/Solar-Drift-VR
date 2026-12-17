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
            if rel=="loaders/KTX2Loader.js" or rel.startswith("libs/basis/") and pathlib.Path(rel).suffix in (".js",".wasm",".txt") or rel in ("libs/ktx-parse.module.js","libs/zstddec.module.js","libs/meshopt_decoder.module.js","utils/WorkerPool.js","utils/BufferGeometryUtils.js","math/ColorSpaces.js"):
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
