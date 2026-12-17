# SRI DARSHAN: Animation + MediaPipe coach (NVIDIA laptop)

Attach the latest `back2move` folder (zip) and this file, then type **Do D1**.

## The words you type
| You type | Claude does |
|---|---|
| `Do D1` (or `Do R1`) | Checks the phase is open, does only that phase, stops. |
| `D1 done` | Marks it DONE with the date, then writes a short message to send your teammate saying what they can start now. |
| `Status` | Lists what is done, open and waiting, from both work files. |

You can report each phase as soon as it is finished. You never need to finish all your phases first.

## Working at the same time (rules)
- One shared GitHub repository, `back2move`. Download the latest copy before each phase. Upload only the files you changed as soon as it is finished. No passing zips around.
- **Sri Darshan owns:** `avatar.js`, `avatar3d.js`, `engine.js`, `coach.js`, `library.js`, `lab.html`, `exercises/`, `tools/`, any new coach-screen files.
- **Rahul owns:** `index.html`, `sw.js`, `config.js`, `privacy.html`, `terms.html`, `manifest.json`, `data/`.
- Need a change in your teammate's file? Write it under "Requests" in your own work file. Do not edit theirs.
- Update only your own tracker.

## INSTRUCTIONS FOR CLAUDE
- Read `docs/CONTRACT.md` and `docs/STORY.md` first. Never wait for your teammate except at a meeting. Run `python tools/check.py` before uploading.
- Read this file, the tracker in `docs/WORKER_B_RAHUL.md`, `docs/COACH_SCREEN_SPEC.md`, `docs/TOOLS_AND_PLUGINS.md`, `PROGRESS.md` and the app files the phase touches.
- A phase is open only when everything in its "Needs" column is DONE. Otherwise say what is missing and stop.
- Keep the app working offline, camera data on the phone, and old exercises working.
- Test what you can, and say clearly what is NOT tested on a real phone.
- Exercise names, captions and animations are our own originals. Do not copy any competitor's videos, text, library or style.
- Wording is descriptive, never diagnostic. Unsure = grey, never green.

## TRACKER
| Phase | Task | Needs | Status |
|---|---|---|---|
| D1 | Animation format v2 + avatar loader | nothing | TODO |
| D2 | Live coach screen | D1 | TODO |
| D3 | Blender pipeline + 60 pilot animations | D1  | TODO |
| D4 | Batches 1 to 8 (250 each) | D3 | TODO |
| D5 | Phone performance | D2, D4 batch 1 | TODO |

## Requests to Rahul
- After D1: load `library.js` in index.html and cache it in sw.js.

## PHASE D1: Animation format v2 + loader
Goal: one data format that holds both the animation and the form rules, so the demo and the checker can never disagree.
Do:
1. Follow `docs/CONTRACT.md`; it replaces any older field list here (words live in Rahul's `data/content.csv`). Older list: `id, name, region, view (side|front|top), keys[] with joints [x,y,z], both sides (l_/r_ joints), props (chair, wall, band, step, mat, bed, ball), ms[] tempo, hold_ms, captions[], common_mistakes[]` and `form_rules[]`.
2. `form_rules[]` item: `{joint_triplet, signal, ok_range:[min,max], warn_range, red_when, message, needs_visible:[joints]}`. Ranges default blank: the physio fills them per patient (existing behaviour).
3. Build `library.js` loader: reads `exercises/*.json` (ask Rahul to add offline caching in sw.js), and converts old `avatar.js` entries so the 4 existing exercises still work.
4. Update `avatar.js` and `avatar3d.js` to render v2 (both sides, props, z). Fall back to 2D if WebGL missing.
5. Unit tests: loader, interpolation, backward compatibility.
6. **Realistic avatar:** add GLB support using the vendored `GLTFLoader`: one character GLB (skinned, about 15k to 30k triangles) plus per-exercise animation-only GLB clips, played with `AnimationMixer`. Keep the capsule figure as the fallback. Joint names in the rig must map to the engine names (sh, hip, kn, an, el, wr) so rules and demo agree. Lazy-load clips, never all at once.
7. Use a placeholder humanoid GLB for testing if the real character is not ready (any properly licensed or self-made figure).
Done when: the 4 existing exercises render unchanged, 1 new v2 exercise (clamshell, front view) renders, and the GLB character plays a clip on a phone-sized viewport with the capsule fallback working.

## PHASE D2: Live coach screen
Build exactly what `docs/COACH_SCREEN_SPEC.md` describes: header with exercise, set and rep, phase pills, per-rep form chips, joint-angle chart with the physio's target range shaded, one coaching banner, range/up/down/hold numbers, numbered joint markers on the skeleton, red/green/grey joint states from `form_rules`, the avatar picture-in-picture tile, and "Show me again" (button always, voice command optional) that replays the demo then resumes tracking. Pain/Stop always visible. No strength-training metrics (no bar speed, power, stamina or strength claims). Effort trend is timing only.
Layout design: our own colours and type, dark panel on top. The owner's screenshot is an idea for layout only.
Sound (required): use the phone's built-in speech (speechSynthesis) to read the step words and the coaching message, plus a short beep for each counted rep. Add a mute button. No recorded audio files. Text stays on screen if the phone has no voice.
Done when: sit-to-stand runs end to end in a headless test, red/green/grey states and the replay-resume are unit-tested, nothing from the camera is stored.

## PHASE D3: Authoring pipeline + 60 pilot exercises
1. Use `docs/seed_exercises.csv` (62 movements).
2. Set up Blender per `docs/TOOLS_AND_PLUGINS.md` (Rigify, MPFB2, BlendArMocap, Blender connector). ONE realistic human character (not capsules or cartoon), teal clothing accent `#0f766e`, plain background, rig joint names matching v2. Write `tools/export_exercise.py` (Blender action to animation-only GLB plus exercise JSON v2 with form rules computed from the clip's joint angles) and `tools/validate.py` (checks joints present, ranges sane, captions, tempo).
3. Template library: about 15 base motion templates now (raise, curl, bridge, hold, stretch, step, sit/stand, lying leg lift, etc.) with parameters (side/front view, left/right, support). Variants generate from templates.
4. GPU batch render of preview clips per exercise to `previews/` for physio review (outside the app bundle).
5. Produce the 60 pilot exercises with form rules drafted with blank physio ranges. All `status: draft`.
Done when: 60 validate cleanly, previews are rendered, and the app lists and plays them.

## PHASE D4: Scale in batches
Batches of 250 by region following `docs/catalogue_quota.csv` (neck/upper back, shoulder, elbow/wrist/hand, low back/core, hip, knee, ankle/foot, balance, stretching, functional, warm-up). Per batch: author or generate from templates, validate, render previews, send to physio. Only physio-approved exercises (set by Rahul's physio sheet) are switched to `approved`. Camera-scoring stays OFF for an exercise until it passes the test protocol. Update tracker after every batch (Phase 4 note: "batch n of 8").

## PHASE D5: Phone performance
Test on 3 real phones (low/mid/high): FPS, lag, heat, battery, memory with a large library (lazy-load animations, do not load all 2,000 at once). Fix findings. Write a short test report in `docs/`.

## What MediaPipe does and does not do
MediaPipe Pose tracks body landmarks from the camera on the phone. We use its landmarks plus our angle maths and form rules to count reps and flag form. It does not generate animations; animations are authored (Blender to JSON). Both read the same joint names, so every animated exercise has a matching tracker rule set.
