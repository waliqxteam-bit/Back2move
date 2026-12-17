# PROGRESS

## Phase 1 (Foundation) - built
- index.html: local-demo PWA shell. Physio: add patient, plan builder (sets/reps/rest/length), one-time code, renew, adherence report (descriptive wording). Patient: code entry, consent, red-flag block, today's list, manual set logging, Pain button, withdraw consent, delete my data, plan expiry.
- schema.sql: all tables, RLS on every table, approved-only exercise rule.
- config.js: URL + anon key only (empty = demo mode).
- Tested in a headless browser (full physio -> patient -> report loop). NOT yet tested on a real phone.

## Needs decision
- Supabase project/ref, GitHub repo, Netlify site (no connectors were attached in this session).
- Physio co-owner to approve exercises; none are approved, so the catalogue is draft-only (Owner test mode).
- Company name spelling and privacy contact email.

## Next (Phase 2)
Coach split (coach.html, engine.js), setup check, rep state machine, avatar v1, green/adjust/can't-see states.

## Phase 2 (Plan to session) - built
- engine.js: angle maths, visibility/frame gating (unsure = grey), setup check v1 with measured noise floor, rep state machine (smoothing, hysteresis, consecutive frames, min phase time), per-rep form state (green only if fully visible and strictly inside the physio range).
- avatar.js: original 2D keyframe avatars (sit to stand, glute bridge, heel raise, shoulder flexion raise), authored by us.
- coach.html: intro + camera hint, setup check, countdown, counting, skeleton overlay, Pain/Stop, "practice without camera" (synthetic feed, never saved). On-device only.
- index.html: avatar on session screen, "Use camera coach" for scored exercises, optional physio form range per plan item (blank by default), return/resume path, report shows sets by form status (counts only).
- Scored in Phase 2: sit_to_stand only (mechanical thresholds 110/160). Others stay video_only until tested.
- Tests: engine unit tests (5 clean reps counted; small jitter, low visibility and 3-frame flicker count 0; form-state edge cases) and browser run of the full loop. NOT tested on a real phone yet.

## Needs decision / owner tasks
- Add models/pose_landmarker_lite.task (see models/README.txt). Could not be downloaded from this build environment.
- Serve over https (Netlify) - phone cameras need a secure page.
- Phone test: 10 sit-to-stand reps; report FPS, lag, heat, count accuracy, false greens.
- Physio to approve exercises and set form ranges per patient.
- Competitor study used public marketing pages only (pattern level). No library content, videos or text were copied (rule 9).

## Phase 3 (Report and offline) - built
- Coach now runs INSIDE index.html as an overlay (coach.js). No page navigation, no return handoff. coach.html removed.
- 3D demonstration avatar (avatar3d.js) using the three.js r128 files supplied by the owner (vendor/three/), original capsule figure built from our own keyframes, drag to rotate; falls back to 2D if WebGL is missing. GLTFLoader is vendored but unused (for future owner-authored models).
- Offline: sw.js (app files network-first, vendor/models cache-first) + manifest.json (Add to Home Screen). Header shows "Offline (saved on this phone)". Reload works offline (tested).
- Report: per-day sessions/sets list added next to adherence table, form tallies and pain events.
- Camera needs a secure page: use the https link (Netlify/GitHub Pages) or localhost. A downloaded file opened on a phone will not get camera access.
- Still scored: sit_to_stand only. 12 scored exercises needs physio-led test protocol (10 people each) - not done.
- Not done: Supabase sync queue (needs Supabase connected), real-phone test.
- Content decision: library of 18,000 videos will NOT be copied or lightly altered from any competitor (rule 9). Plan: ~40 physio-approved exercises, own avatars/filming.
