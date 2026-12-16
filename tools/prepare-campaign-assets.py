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
