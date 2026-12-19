# RAHUL: Setup, database, content and approval

Attach the latest `back2move` folder (zip) and this file, then type **Do R1**.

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
- Read this file, the tracker in `docs/WORKER_A_SRI_DARSHAN.md`, `PROGRESS.md`, `index.html` and, for content phases, `docs/seed_exercises.csv` and `docs/catalogue_quota.csv`.
- A phase is open only when everything in its "Needs" column is DONE. Otherwise say what is missing and stop.
- Names, instructions and captions are our own originals. Do not copy competitor text, videos, lists or style.
- Nothing becomes `approved` without a named physio and a date.
- Never put the Supabase service_role key or a database password in the app or GitHub.

## TRACKER
| Phase | Task | Needs | Status |
|---|---|---|---|
| R1 | Model file, hosting check, Supabase settings, company details, book physio | nothing | TODO |
| R2 | Connect the app to the database (physio login, 6-digit code) | R1 | TODO |
| R3 | Content rows for 60 pilot exercises in `data/content.csv` | nothing | TODO |
| R4 | Library import + approval screen | R2 (use the sample animation) | TODO |
| R5 | Content batches 1 to 8 | R3 | TODO |
| R6 | Real-phone test + launch checklist | D5, R5 batch 1 | TODO |

## Requests to Sri Darshan
(none)

## PHASE R1: Setup (open from day one)
1. Put `pose_landmarker_lite.task` in `models/` (see `models/README.txt`).
2. Hosting: the OWNER connects the `back2move` GitHub repository to Cloudflare Pages (free, no team seats needed). You do not need a hosting account. After the owner gives you the https link, open it on a phone and confirm the app loads. Do NOT use Netlify.
3. Supabase: the project already exists in Mumbai (ref `oscopswivgkelwpkfvhw`) with tables and row-level security applied. Do NOT run `schema_old_not_used.sql`. Enable anonymous sign-ins, and add the URL and anon key to `config.js`.
4. Get the company name, address, privacy email and grievance officer from the owner and fill the draft `privacy.html` and `terms.html`. A lawyer reviews them before launch.
5. Book the physio's review time. Their speed sets the launch date.
Done when: the https link opens the app and the policy pages have real details.

## PHASE R2: Connect the app to the database (open after R1)
1. Physio email sign-in. Owner adds the clinic and physio rows.
2. Physio adds a patient (phone number) and a plan, then `issue_code(plan)` shows a 6-digit code.
3. Patient: anonymous sign-in, then `redeem_code(code, last 4 phone digits)`, consent, sessions and results, delete my data.
4. Test that one clinic cannot see another's patients.
Done when: a code made by a test physio opens the right plan on a second phone. Note: plans need approved exercises.

## PHASE R3: Content template + 60 pilot exercises
Use the columns in `docs/CONTRACT.md` and write rows into `data/content.csv`; this replaces the older template columns below.
1. Create `docs/exercise_content_template.csv` with columns: `id, name, region, start_position, view_needed, movement_type, equipment, level (1-3), steps (3 short steps), common_mistakes, who_should_not_do_this (red flags), progression_of, regression_of, suggested_mode, status, physio_approved_by, physio_approved_on`.
2. Fill the 60 pilot rows from `seed_exercises.csv` in our own words: plain language, short steps, no diagnosis, no promises. `view_needed` follows the biomechanics (side view for forward/back movements, front for sideways movements).
3. Create a physio review sheet `docs/physio_review.csv` listing each exercise with columns for approve / change / reject, safe-range notes and red flags.
Done when: 60 rows complete, none approved yet, review sheet ready to send.

## PHASE R4: Library import + approval workflow
1. Add an importer that reads Sri Darshan's exercise JSON plus the content CSV into the app's catalogue (with a data file, no manual editing of index.html).
2. Plan builder shows only `approved` exercises to real users. `draft` remains owner test mode only.
3. Add a simple owner-only screen: approve exercise (physio name + date), with a log.
4. Add search and filter by region, equipment and level so 2,000 exercises are usable.
Done when: search works over the 60 pilot items and the approved-only rule is tested.

## PHASE R5: Content batches
Per batch of 250, following `docs/catalogue_quota.csv`: write the content rows, send the physio review sheet, record approvals, tell the owner which exercises are approved so Sri Darshan can switch them on. Update the tracker with "batch n of 8".

## PHASE R6: Real-phone test and launch checklist
Run: 10 sit-to-stand reps on 3 phones (FPS, lag, heat, count accuracy, false greens). Write the test report. Checklist: https, privacy/terms filled, consent flow, delete-my-data works, red-flag screen, physio-approved only, backups, support email.
