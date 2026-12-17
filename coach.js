/* coach.js - Part B. In-page camera coach (overlay inside index.html, no page navigation).
   MediaPipe runs on this device only. No video or frames leave the device, none are stored. */
(function (root) {
  const COUNTING = { signal: 'knee_angle', req: ['sh', 'hip', 'kn', 'an'], down: 110, up: 160, min_phase_ms: 400, consecutive_frames: 5 }; // mechanical, not clinical
  const MODEL = 'models/pose_landmarker_lite.task';
  const LABEL = { in_range: 'In range', adjust: 'Adjust', cant_see: "Can't see you" };
  const esc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let landmarkerCache = null;

  function open(P) { // P: {id,name,reps,set,sets,steps,range,onDone}
    const ov = document.createElement('div'); ov.id = 'coach';
    ov.style.cssText = 'position:fixed;inset:0;z-index:50;background:#0e1514;color:#e8f0ee;overflow:auto;-webkit-overflow-scrolling:touch';
    ov.innerHTML = '<div class="cw"></div>'; document.body.appendChild(ov); const W = ov.firstChild;
    W.style.cssText = 'max-width:640px;margin:0 auto;padding:14px';
    let stage = 'intro', demo = false, hidden = false, source = null, video = null, lm = null, raf = 0, t0 = 0, msg = '', av3 = null, lastPanel = '';
    let setup = new Engine.SetupCheck({ signal: COUNTING.signal, req: COUNTING.req }), rc = null, run = null, finished = false;
    const q = s => W.querySelector(s);
    const btn = 'font:inherit;border:0;border-radius:10px;padding:12px 16px;background:#2dd4bf;color:#04211d;font-weight:700;cursor:pointer';
    const ghost = 'font:inherit;border-radius:10px;padding:12px 16px;background:transparent;color:#e8f0ee;border:1px solid #26342f;cursor:pointer';
    const card = 'background:#16201e;border:1px solid #26342f;border-radius:14px;padding:14px;margin-bottom:12px';

    function intro() {
      if (av3) { av3.dispose(); av3 = null }
      W.innerHTML = `<div style="${card}"><h2 style="margin:0 0 6px">${esc(P.name)}</h2><p style="color:#9bb0ab;margin:0">Set ${P.set} of ${P.sets} · target ${P.reps} reps</p>
        <div id="av3" style="margin-top:10px"></div><p id="cap" style="text-align:center;color:#9bb0ab;min-height:1.4em;margin:6px 0"></p>
        <ol>${(P.steps || []).map(s => `<li>${esc(s)}</li>`).join('')}</ol>
        <div style="background:#14302b;border-radius:10px;padding:10px 12px;font-size:.9rem">Camera hint: put your phone about 2 metres away at about hip height, side on, with your whole body and the chair in view. Wear fitted clothing. Video stays on this phone and is never saved or sent.</div></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap"><button id="cam" style="${btn};flex:1 1 140px">Use my camera</button><button id="prac" style="${ghost};flex:1 1 140px">Practice without camera</button></div>
        <p style="color:#9bb0ab;font-size:.9rem">${esc(msg)}</p><button id="x" style="${ghost}">Back to my plan</button>`;
      av3 = Avatar3D.mount(q('#av3'), P.id, { height: 220, onCaption: c => { const e = q('#cap'); if (e && e.textContent !== c) e.textContent = c } });
      q('#cam').onclick = () => begin(false); q('#prac').onclick = () => begin(true); q('#x').onclick = () => close(null);
    }
    async function begin(isDemo) {
      demo = isDemo; msg = '';
      if (!demo) {
        try {
          if (!root.isSecureContext) throw new Error('The camera needs a secure page. Open the app from its https link (not a downloaded file).');
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('This browser cannot open the camera.');
          source = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false });
          if (!landmarkerCache) {
            const vis = await import('./vendor/vision_bundle.mjs'); const fs = await vis.FilesetResolver.forVisionTasks('vendor/wasm');
            const mk = async d => vis.PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: (await fetch(MODEL, {method:'HEAD'}).then(r=>r.ok).catch(()=>false)) ? MODEL : 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/latest/pose_landmarker_lite.task', delegate: d }, runningMode: 'VIDEO', numPoses: 1 });
            try { landmarkerCache = await mk('GPU') } catch (e) { landmarkerCache = await mk('CPU') }
          }
          lm = landmarkerCache;
        } catch (e) {
          if (source) { source.getTracks().forEach(t => t.stop()); source = null }
          msg = 'Could not start the camera coach: ' + (e.message || e) + ' You can still practise without the camera or count yourself.'; intro(); return;
        }
      }
      if (av3) { av3.dispose(); av3 = null }
      stage = 'setup'; setup = new Engine.SetupCheck({ signal: COUNTING.signal, req: COUNTING.req }); lastPanel = '';
      W.innerHTML = `<div style="position:relative;border-radius:12px;overflow:hidden;background:#000;aspect-ratio:3/4"><div style="position:absolute;inset:0;transform:scaleX(-1)"><video id="v" playsinline muted style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover"></video><canvas id="ov" style="position:absolute;inset:0;width:100%;height:100%"></canvas></div>
        <div style="position:absolute;left:10px;top:10px;right:10px;display:flex;justify-content:space-between;align-items:flex-start;pointer-events:none"><div><div id="n" style="font-size:3.4rem;font-weight:800;line-height:1;text-shadow:0 2px 8px #000">0</div><div style="color:#9bb0ab">of ${P.reps}</div></div><span id="pill" style="padding:4px 12px;border-radius:99px;font-weight:700;background:#0008;border:2px solid #9aa5a2"></span></div>
        <canvas id="pip" width="200" height="200" style="position:absolute;right:10px;bottom:10px;width:30%;aspect-ratio:1;background:#0b100fcc;border-radius:10px"></canvas></div>
        <div id="panel" style="${card};margin-top:12px"></div><button id="stop" style="${ghost}">Stop</button>
        <button id="pain" style="position:fixed;right:14px;bottom:14px;background:#b91c1c;color:#fff;border:0;font:inherit;font-weight:700;padding:16px 22px;border-radius:99px;z-index:60">Pain – stop</button>`;
      video = q('#v'); if (!demo) { video.srcObject = source; video.play() }
      q('#stop').onclick = () => finish(false, true); q('#pain').onclick = () => finish(true, false);
      loop();
    }
    function panel(h) { const p = q('#panel'); if (p && h !== lastPanel) { p.innerHTML = h; lastPanel = h; bind() } }
    function bind() { const s = q('#go'); if (s) s.onclick = startCount; const h = q('#hide'); if (h) h.onchange = e => hidden = e.target.checked }
    function demoLandmarks(t) {
      const p = Avatar.poseAt(P.id, t), a = []; for (let i = 0; i < 33; i++) a.push({ x: .5, y: .5, visibility: .05 }); if (!p) return a; const v = hidden ? .2 : .99;
      [['sh', 12], ['hip', 24], ['kn', 26], ['an', 28]].forEach(([n, i]) => a[i] = { x: p.joints[n][0] / 100, y: p.joints[n][1] / 100, visibility: v }); return a;
    }
    function brightness() { const c = brightness.c || (brightness.c = document.createElement('canvas')); c.width = c.height = 16; const x = c.getContext('2d', { willReadFrequently: true }); try { x.drawImage(video, 0, 0, 16, 16); const d = x.getImageData(0, 0, 16, 16).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; return s / 256 } catch (e) { return null } }
    function landmarks(t) { if (demo) return demoLandmarks(stage === 'run' ? t - t0 : 0); if (!video || video.readyState < 2 || !lm) return null; const r = lm.detectForVideo(video, t); return r && r.landmarks && r.landmarks[0] || null }
    function loop() {
      if (finished) return; raf = requestAnimationFrame(loop); const t = performance.now(), L = landmarks(t), ov = q('#ov'); if (!ov) return;
      if (!demo && video.videoWidth) { ov.width = video.videoWidth; ov.height = video.videoHeight } else { ov.width = 360; ov.height = 480 }
      if (stage === 'setup') {
        const st = setup.push(L, demo ? 150 : brightness());
        panel(`<h2 style="margin:0 0 6px">Quick setup check</h2>${st.items.map(i => `<div style="display:flex;gap:8px;align-items:center;padding:4px 0"><span style="width:14px;height:14px;border-radius:50%;background:${i.pass ? '#4ade80' : '#9aa5a2'}"></span>${i.label}</div>`).join('')}
          <p style="color:#9bb0ab;font-size:.9rem">${st.noiseFloor != null ? 'Movement noise measured on this phone: ' + st.noiseFloor.toFixed(1) + '°' : 'Measuring…'}</p>
          ${demo ? `<label style="color:#9bb0ab;font-size:.9rem"><input type="checkbox" id="hide" ${hidden ? 'checked' : ''}> Pretend I'm out of view</label><br>` : ''}<button id="go" style="${btn}" ${st.ok ? '' : 'disabled'}>Start</button>`);
        skeleton(L, 'cant_see');
      } else if (stage === 'count') skeleton(L, 'cant_see'); else if (stage === 'run') tick(L, t);
      const pip = q('#pip'); if (pip) Avatar.draw(pip.getContext('2d'), P.id, t, '#2dd4bf');
    }
    function startCount() { stage = 'count'; let n = 3; panel(`<div style="font-size:5rem;font-weight:800;text-align:center">3</div>`); const iv = setInterval(() => { n--; if (n <= 0) { clearInterval(iv); startRun() } else panel(`<div style="font-size:5rem;font-weight:800;text-align:center">${n}</div>`) }, 1000) }
    function startRun() {
      rc = new Engine.RepCounter(COUNTING); const now = performance.now(); run = { reps: 0, inRange: 0, adjust: 0, cantMs: 0, lastT: now, startT: now, repBad: false, last: null, flash: 0 }; t0 = now; stage = 'run';
      panel(`<p style="color:#9bb0ab;margin:0">Move at your own pace. Press Pain at any time to stop.</p>${demo ? `<label style="color:#9bb0ab;font-size:.9rem"><input type="checkbox" id="hide"> Pretend I'm out of view</label>` : ''}`);
    }
    function tick(L, t) {
      const r = Engine.read(L, COUNTING.signal, COUNTING.req), dt = t - run.lastT; run.lastT = t; if (!r.ok) { run.cantMs += dt; run.repBad = true }
      const ev = rc.update(r.value, r.ok, t);
      if (ev) { run.reps = ev.n; const fs = Engine.repFormState(ev.extreme, !run.repBad, P.range); run.repBad = false; if (fs === 'in_range') run.inRange++; else if (fs === 'adjust') run.adjust++; if (fs) { run.last = fs; run.flash = t + 1500 } }
      const shown = !r.ok ? 'cant_see' : (P.range && t < run.flash ? run.last : null);
      q('#n').textContent = run.reps; const pill = q('#pill'), col = { in_range: '#4ade80', adjust: '#f87171', cant_see: '#9aa5a2' }[shown] || '#2dd4bf';
      pill.style.borderColor = col; pill.style.color = col; pill.textContent = shown ? LABEL[shown] : (P.range ? '' : 'Counting only'); skeleton(L, shown);
      if (run.reps >= P.reps) finish(false, false);
    }
    function skeleton(L, state) {
      const ov = q('#ov'); if (!ov) return; const x = ov.getContext('2d'); x.clearRect(0, 0, ov.width, ov.height); if (!L) return;
      const col = { in_range: '#4ade80', adjust: '#f87171', cant_see: '#9aa5a2' }[state] || '#2dd4bf'; x.strokeStyle = x.fillStyle = col; x.lineWidth = 4;
      const sd = Engine.pickSide(L, COUNTING.req).side; if (!sd) return; const pts = COUNTING.req.map(k => L[Engine.LM[sd][k]]);
      x.beginPath(); pts.forEach((p, i) => { const X = p.x * ov.width, Y = p.y * ov.height; i ? x.lineTo(X, Y) : x.moveTo(X, Y) }); x.stroke(); pts.forEach(p => { x.beginPath(); x.arc(p.x * ov.width, p.y * ov.height, 6, 0, 7); x.fill() });
    }
    function finish(pain, stopped) {
      if (finished) return; finished = true; cancelAnimationFrame(raf); if (source) source.getTracks().forEach(t => t.stop());
      const res = { item: P.item, set: P.set, reps_done: run ? run.reps : 0, in_range_reps: run ? run.inRange : 0, adjust_reps: run ? run.adjust : 0, cant_see_seconds: run ? Math.round(run.cantMs / 1000) : 0,
        set_seconds: run ? Math.round((performance.now() - run.startT) / 1000) : 0, completed: !pain && !stopped && !!run && run.reps >= P.reps, pain: !!pain, stopped: !!stopped, mode: demo ? 'practice' : 'camera' };
      if (demo && !pain) { W.innerHTML = `<div style="${card}"><h2 style="margin:0 0 6px">Practice finished</h2><p>You counted ${res.reps_done} reps. Practice is not saved.</p><button id="ok" style="${btn}">Back to my plan</button></div>`; q('#ok').onclick = () => close(null); const pb = document.getElementById('pain'); if (pb) pb.remove(); return }
      close(res);
    }
    function close(res) { finished = true; cancelAnimationFrame(raf); if (av3) av3.dispose(); if (source) source.getTracks().forEach(t => t.stop()); ov.remove(); const pb = document.getElementById('pain'); if (pb) pb.remove(); P.onDone && P.onDone(res) }
    intro();
  }
  root.Coach = { open };
})(window);
