// Desktop "headset" preview: ?vrpreview=1 draws the game as two eye views side by side (IPD 64 mm) with round lens masks,
// so you can judge layout/readability roughly as in a headset. It is NOT real WebXR: the VR-only logic (anchored menu panel,
// controller rays) still runs in desktop mode. Use the real Quest for final checks.
import * as THREE from 'three';
if (new URLSearchParams(location.search).get('vrpreview')) {
  const t = setInterval(() => {
    const A = globalThis.__solarDrift; if (!A?.renderer) return; clearInterval(t);
    const r = A.renderer, cam = A.camera, stereo = new THREE.StereoCamera(), size = new THREE.Vector2(), render = r.render.bind(r);
    stereo.eyeSep = .064; let busy = false;
    const mask = document.createElement('div'); mask.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:9;background:radial-gradient(circle at 25% 50%,transparent 38%,#000 52%) left/50% 100% no-repeat,radial-gradient(circle at 75% 50%,transparent 38%,#000 52%) right/50% 100% no-repeat,linear-gradient(#000,#000) center/2px 100% no-repeat'; document.body.append(mask);
    r.render = (scene, camera) => {
      if (busy || camera !== cam || r.xr.isPresenting) return render(scene, camera);
      busy = true; r.getSize(size); cam.updateMatrixWorld(); const aspect = cam.aspect; cam.aspect = size.x / 2 / size.y; cam.updateProjectionMatrix(); stereo.update(cam);
      r.setScissorTest(true); r.autoClear = false; r.clear();
      r.setViewport(0, 0, size.x / 2, size.y); r.setScissor(0, 0, size.x / 2, size.y); render(scene, stereo.cameraL);
      r.setViewport(size.x / 2, 0, size.x / 2, size.y); r.setScissor(size.x / 2, 0, size.x / 2, size.y); render(scene, stereo.cameraR);
      r.setScissorTest(false); r.setViewport(0, 0, size.x, size.y); r.autoClear = true; cam.aspect = aspect; cam.updateProjectionMatrix(); busy = false;
    };
  }, 100);
}
