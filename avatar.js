/* avatar.js - Part B. Original 2D skeleton avatar authored from our own keyframes (joint positions in a 100x100 box).
   Same joint names the engine uses (sh, hip, kn, an), so demonstration and checker agree. Side view, facing right. */
(function (root) {
  const J = ['head', 'sh', 'el', 'wr', 'hip', 'kn', 'an', 'toe'];
  const k = (head, sh, el, wr, hip, kn, an, toe) => ({ head, sh, el, wr, hip, kn, an, toe });
  const AV = {
    sit_to_stand: { view: 'side', furniture: 'chair', ms: [1400, 1400, 1400, 1400], keys: [
      k([47, 20], [47, 32], [53, 44], [60, 50], [44, 56], [62, 58], [62, 80], [71, 80]),
      k([58, 22], [55, 33], [60, 44], [66, 46], [46, 54], [62, 62], [60, 82], [69, 82]),
      k([50, 10], [50, 22], [50, 36], [50, 48], [50, 50], [51, 68], [50, 88], [59, 88]),
      k([58, 22], [55, 33], [60, 44], [66, 46], [46, 54], [62, 62], [60, 82], [69, 82])],
      captions: ['Sit tall, feet flat', 'Lean forward', 'Stand up fully', 'Sit back slowly'] },
    glute_bridge: { view: 'side', ms: [1600, 1600, 1600], keys: [
      k([12, 80], [24, 80], [34, 80], [44, 80], [50, 80], [68, 62], [76, 80], [85, 80]),
      k([12, 80], [24, 80], [34, 80], [44, 80], [50, 66], [68, 58], [76, 80], [85, 80]),
      k([12, 80], [24, 80], [34, 80], [44, 80], [50, 80], [68, 62], [76, 80], [85, 80])],
      captions: ['Lie on your back, knees bent', 'Lift your hips', 'Lower slowly'] },
    heel_raise: { view: 'side', furniture: 'counter', ms: [1300, 1300, 1300], keys: [
      k([50, 10], [50, 22], [52, 36], [56, 46], [50, 50], [51, 68], [50, 88], [59, 88]),
      k([50, 4], [50, 16], [52, 30], [56, 40], [50, 44], [51, 63], [53, 83], [59, 88]),
      k([50, 10], [50, 22], [52, 36], [56, 46], [50, 50], [51, 68], [50, 88], [59, 88])],
      captions: ['Stand, hold the counter', 'Rise onto your toes', 'Lower slowly'] },
    shoulder_flexion_raise: { view: 'side', ms: [1500, 1500, 1500], keys: [
      k([50, 10], [50, 22], [50, 36], [50, 48], [50, 50], [51, 68], [50, 88], [59, 88]),
      k([50, 10], [50, 22], [60, 28], [74, 32], [50, 50], [51, 68], [50, 88], [59, 88]),
      k([50, 10], [50, 22], [50, 36], [50, 48], [50, 50], [51, 68], [50, 88], [59, 88])],
      captions: ['Arm by your side', 'Raise to the height your physiotherapist set', 'Lower slowly'] }
  };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const ease = t => t * t * (3 - 2 * t);
  function poseAt(id, tMs) { // looped interpolation between keyframes
    const d = AV[id]; if (!d) return null;
    const total = d.ms.reduce((a, b) => a + b, 0); let t = ((tMs % total) + total) % total, i = 0;
    while (t >= d.ms[i]) { t -= d.ms[i]; i++; }
    const a = d.keys[i], b = d.keys[(i + 1) % d.keys.length], e = ease(t / d.ms[i]), o = {};
    J.forEach(j => o[j] = lerp(a[j], b[j], e)); return { joints: o, caption: d.captions[i] };
  }
  const BONES = [['head', 'sh'], ['sh', 'el'], ['el', 'wr'], ['sh', 'hip'], ['hip', 'kn'], ['kn', 'an'], ['an', 'toe']];
  function draw(ctx, id, tMs, color) {
    const w = ctx.canvas.width, h = ctx.canvas.height, p = poseAt(id, tMs); ctx.clearRect(0, 0, w, h); if (!p) return null;
    const s = Math.min(w, h) / 100, ox = (w - 100 * s) / 2, P = n => [ox + p.joints[n][0] * s, p.joints[n][1] * s];
    const d = AV[id]; ctx.lineWidth = 3 * s / 1.6; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(128,140,138,.7)';
    if (d.furniture === 'chair') { ctx.beginPath(); ctx.moveTo(ox + 36 * s, 56 * s); ctx.lineTo(ox + 56 * s, 56 * s); ctx.moveTo(ox + 36 * s, 56 * s); ctx.lineTo(ox + 36 * s, 38 * s); ctx.moveTo(ox + 38 * s, 56 * s); ctx.lineTo(ox + 38 * s, 88 * s); ctx.moveTo(ox + 54 * s, 56 * s); ctx.lineTo(ox + 54 * s, 88 * s); ctx.stroke(); }
    if (d.furniture === 'counter') { ctx.beginPath(); ctx.moveTo(ox + 52 * s, 46 * s); ctx.lineTo(ox + 90 * s, 46 * s); ctx.moveTo(ox + 86 * s, 46 * s); ctx.lineTo(ox + 86 * s, 88 * s); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(ox, 88.5 * s); ctx.lineTo(ox + 100 * s, 88.5 * s); ctx.stroke();
    ctx.strokeStyle = color || '#0f766e'; ctx.fillStyle = ctx.strokeStyle;
    BONES.forEach(([a, b]) => { const A = P(a), B = P(b); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.lineTo(B[0], B[1]); ctx.stroke(); });
    const H = P('head'); ctx.beginPath(); ctx.arc(H[0], H[1] - 2 * s, 5 * s, 0, 7); ctx.stroke();
    J.forEach(n => { const q = P(n); ctx.beginPath(); ctx.arc(q[0], q[1], 1.6 * s, 0, 7); ctx.fill(); });
    return p.caption;
  }
  root.Avatar = { poseAt, draw, has: id => !!AV[id], defs: AV };
})(window);
