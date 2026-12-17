/* engine.js - Part B. Pure logic: angles, visibility gating, setup check, rep state machine, form state.
   On-device only. Never scores a frame with low landmark visibility: unsure = grey. */
(function (root) {
  const LM = { L: { sh: 11, hip: 23, kn: 25, an: 27 }, R: { sh: 12, hip: 24, kn: 26, an: 28 } };
  const VIS_MIN = 0.6;      // landmark visibility needed to use a frame
  const EDGE = 0.02;        // landmarks must be inside the frame by this margin

  function angle(a, b, c) { // degrees at b, from 2D points {x,y}
    const v1 = { x: a.x - b.x, y: a.y - b.y }, v2 = { x: c.x - b.x, y: c.y - b.y };
    const d = v1.x * v2.x + v1.y * v2.y, m = Math.hypot(v1.x, v1.y) * Math.hypot(v2.x, v2.y);
    if (!m) return NaN;
    return Math.acos(Math.max(-1, Math.min(1, d / m))) * 180 / Math.PI;
  }
  const vis = p => (p && (p.visibility === undefined ? 1 : p.visibility)) || 0;
  const inFrame = p => p && p.x > EDGE && p.x < 1 - EDGE && p.y > EDGE && p.y < 1 - EDGE;

  // Choose the body side the camera sees best (side view). req = ['sh','hip','kn','an']
  function pickSide(lms, req) {
    let best = null, bestScore = -1;
    for (const s of ['L', 'R']) {
      const score = Math.min(...req.map(k => vis(lms[LM[s][k]])));
      if (score > bestScore) { bestScore = score; best = s; }
    }
    return { side: best, minVis: bestScore };
  }

  // Frame reading: returns {ok, reason, value, side}
  function read(lms, signal, req) {
    if (!lms || lms.length < 29) return { ok: false, reason: 'no_body' };
    const { side, minVis } = pickSide(lms, req);
    if (minVis < VIS_MIN) return { ok: false, reason: 'low_visibility', side };
    const pts = {}; req.forEach(k => pts[k] = lms[LM[side][k]]);
    if (!req.every(k => inFrame(pts[k]))) return { ok: false, reason: 'out_of_frame', side };
    let value = NaN;
    if (signal === 'knee_angle') value = angle(pts.hip, pts.kn, pts.an);
    else if (signal === 'hip_angle') value = angle(pts.sh, pts.hip, pts.kn);
    if (!isFinite(value)) return { ok: false, reason: 'bad_geometry', side };
    return { ok: true, value, side };
  }

  // Setup check v1: required landmarks visible, framing, light, stillness with a measured noise floor.
  class SetupCheck {
    constructor(opts) { this.o = Object.assign({ signal: 'knee_angle', req: ['sh', 'hip', 'kn', 'an'], window: 45, stillMax: 6, lightMin: 60 }, opts); this.vals = []; this.last = null; this.brightness = null; }
    push(lms, brightness) {
      this.brightness = brightness;
      const r = read(lms, this.o.signal, this.o.req); this.last = r;
      if (r.ok) { this.vals.push(r.value); if (this.vals.length > this.o.window) this.vals.shift(); } else this.vals.length = 0;
      return this.status();
    }
    noiseFloor() { // standard deviation of the signal while the person holds still (degrees)
      const v = this.vals; if (v.length < 10) return null;
      const m = v.reduce((a, b) => a + b, 0) / v.length;
      return Math.sqrt(v.reduce((a, b) => a + (b - m) ** 2, 0) / v.length);
    }
    status() {
      const r = this.last || { ok: false, reason: 'no_body' }, nf = this.noiseFloor();
      const items = [
        { id: 'visible', label: 'Your whole side is visible', pass: r.ok || (r.reason !== 'low_visibility' && r.reason !== 'no_body') },
        { id: 'framed', label: 'You are fully inside the picture', pass: r.ok },
        { id: 'light', label: 'There is enough light', pass: this.brightness == null ? false : this.brightness >= this.o.lightMin },
        { id: 'still', label: 'Stand or sit still for a moment', pass: nf != null && this.vals.length >= this.o.window && nf <= this.o.stillMax }
      ];
      return { ok: items.every(i => i.pass), items, noiseFloor: nf, reason: r.reason };
    }
  }

  // Rep state machine: EMA smoothing, hysteresis (down < up), consecutive-frame gating, min phase time.
  class RepCounter {
    constructor(c) {
      this.c = Object.assign({ down: 110, up: 160, min_phase_ms: 400, consecutive_frames: 5, alpha: 0.4 }, c);
      this.reset();
    }
    reset() { this.s = null; this.phase = null; this.start = null; this.cnt = 0; this.pend = null; this.pendN = 0; this.phaseT = 0; this.reps = 0; this.curMin = null; this.lastDownMin = null; this.lastEvent = null; }
    // Call every frame. ok=false means unusable frame (grey): nothing is scored and pending evidence resets.
    update(value, ok, tMs) {
      this.lastEvent = null;
      if (!ok) { this.pend = null; this.pendN = 0; return null; }
      this.s = this.s == null ? value : this.s + this.c.alpha * (value - this.s);
      const z = this.s > this.c.up ? 'up' : this.s < this.c.down ? 'down' : null;
      if (this.s < this.c.down) this.curMin = this.curMin == null ? this.s : Math.min(this.curMin, this.s);
      if (!z || z === this.phase) { this.pend = null; this.pendN = 0; return null; }
      if (this.pend !== z) { this.pend = z; this.pendN = 0; }
      if (++this.pendN < this.c.consecutive_frames) return null;
      if (this.phase !== null && tMs - this.phaseT < this.c.min_phase_ms) return null; // too fast: not a real phase
      const prev = this.phase; if (prev === 'down') { this.lastDownMin = this.curMin; } this.curMin = null; this.phase = z; this.phaseT = tMs; this.pend = null; this.pendN = 0;
      if (prev === null) { this.start = z; return null; }
      if (z === this.start) { // completed a cycle back to the starting phase
        this.reps++; const ex = this.lastDownMin == null ? null : this.lastDownMin; this.lastDownMin = null;
        this.lastEvent = { type: 'rep', n: this.reps, extreme: ex };
        return this.lastEvent;
      }
      return null;
    }
  }

  // Form state for one finished rep. null = no physio range set, so no green/red is shown.
  // A wrong green is worse than a grey: green needs the rep fully visible and the extreme strictly inside the range.
  function repFormState(extreme, repFullyVisible, range) {
    if (!range || range.min == null || range.max == null) return null;
    if (!repFullyVisible || extreme == null) return 'cant_see';
    const tol = range.tolerance || 0;
    if (extreme >= range.min + tol && extreme <= range.max - tol) return 'in_range';
    if (extreme < range.min - tol || extreme > range.max + tol) return 'adjust';
    return 'cant_see'; // near the edge: unsure -> grey
  }

  const api = { LM, VIS_MIN, angle, pickSide, read, SetupCheck, RepCounter, repFormState };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Engine = api;
})(typeof window !== 'undefined' ? window : globalThis);
