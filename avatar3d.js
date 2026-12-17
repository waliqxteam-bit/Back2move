/* avatar3d.js - Part B. 3D demonstration figure built with three.js from OUR OWN keyframes (avatar.js).
   Original geometry (capsule limbs, spheres) - no third-party character models. Falls back to the 2D avatar if WebGL is missing. */
(function (root) {
  const BONES = [['sh', 'hip', .055], ['hip', 'kn', .06], ['kn', 'an', .045], ['an', 'toe', .035], ['sh', 'el', .04], ['el', 'wr', .033]];
  function mount(box, exId, opts) {
    opts = opts || {};
    let renderer;
    try {
      if (!root.THREE || !Avatar.has(exId)) throw 0;
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) { return fallback(box, exId); }
    const w = box.clientWidth || 320, h = opts.height || 240;
    renderer.setSize(w, h); renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    box.innerHTML = ''; box.appendChild(renderer.domElement); renderer.domElement.style.cssText = 'width:100%;height:' + h + 'px;border-radius:10px;touch-action:none';
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(35, w / h, .1, 50);
    cam.position.set(1.25, .5, 1.75); // side-on, slightly rotated so it reads as 3D
    const ctl = new THREE.OrbitControls(cam, renderer.domElement);
    ctl.target.set(.5, .45, 0); ctl.enablePan = false; ctl.minDistance = 1.5; ctl.maxDistance = 5; ctl.update();
    scene.add(new THREE.HemisphereLight(0xffffff, 0x88aaa5, .9)); const dl = new THREE.DirectionalLight(0xffffff, .6); dl.position.set(2, 3, 2); scene.add(dl);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(4, 2), new THREE.MeshStandardMaterial({ color: 0xb7d3cd })); floor.rotation.x = -Math.PI / 2; floor.position.set(.5, 0, 0); scene.add(floor);
    const d = Avatar.defs[exId], mat = new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: .55 }), furn = new THREE.MeshStandardMaterial({ color: 0x9aa5a2 });
    if (d.furniture === 'chair') { const s = new THREE.Mesh(new THREE.BoxGeometry(.22, .02, .3), furn); s.position.set(.45, .44, 0); scene.add(s); const b = new THREE.Mesh(new THREE.BoxGeometry(.02, .2, .3), furn); b.position.set(.36, .54, 0); scene.add(b); [[.38], [.54]].forEach(([x]) => { const l = new THREE.Mesh(new THREE.BoxGeometry(.02, .42, .02), furn); l.position.set(x, .21, 0); scene.add(l) }); }
    if (d.furniture === 'counter') { const c = new THREE.Mesh(new THREE.BoxGeometry(.4, .03, .5), furn); c.position.set(.72, .54, 0); scene.add(c); }
    const P = j => new THREE.Vector3(j[0] / 100 * 1.0, (88 - j[1]) / 100 * 1.0, 0); // joints in metres-ish, floor at y=0
    const limbs = BONES.map(([a, b, r]) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1, 14), mat); scene.add(m); return { a, b, m }; });
    const balls = ['sh', 'hip', 'kn', 'an', 'el', 'wr'].map(n => { const m = new THREE.Mesh(new THREE.SphereGeometry(.05, 14, 10), mat); scene.add(m); return { n, m } });
    const head = new THREE.Mesh(new THREE.SphereGeometry(.085, 20, 14), mat); scene.add(head);
    const up = new THREE.Vector3(0, 1, 0); let raf = 0, alive = true;
    function frame() {
      if (!alive) return; raf = requestAnimationFrame(frame);
      const p = Avatar.poseAt(exId, performance.now()); if (!p) return; const J = {}; for (const k in p.joints) J[k] = P(p.joints[k]);
      limbs.forEach(l => { const A = J[l.a], B = J[l.b], dir = new THREE.Vector3().subVectors(B, A), len = dir.length(); l.m.position.copy(A).addScaledVector(dir, .5); l.m.scale.set(1, len || .001, 1); l.m.quaternion.setFromUnitVectors(up, dir.normalize()) });
      balls.forEach(b => b.m.position.copy(J[b.n])); head.position.copy(J.head).add(new THREE.Vector3(0, .02, 0));
      ctl.update(); renderer.render(scene, cam);
      if (opts.onCaption) opts.onCaption(p.caption);
    }
    frame();
    return { dispose() { alive = false; cancelAnimationFrame(raf); ctl.dispose(); renderer.dispose(); } };
  }
  function fallback(box, exId) {
    box.innerHTML = '<canvas width="360" height="240" style="width:100%;border-radius:10px;background:var(--soft,#e6f2ef)"></canvas>'; const c = box.firstChild; let alive = true;
    (function f() { if (!alive) return; requestAnimationFrame(f); Avatar.draw(c.getContext('2d'), exId, performance.now()); })();
    return { dispose() { alive = false } };
  }
  root.Avatar3D = { mount };
})(window);
