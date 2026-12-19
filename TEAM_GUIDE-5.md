# Team guide: two laptops, one app

## How the work joins
- There is ONE copy of the app: the GitHub repository `back2move`.
- Cloudflare Pages (free) is connected to it once, by the owner. After that, each upload to GitHub updates the app link by itself. Workers need no hosting account.
- Sri Darshan adds movement: `exercises/<id>.json`. Rahul adds words: a row in `data/content.csv`. The same `id` joins them.
- `index.html` is the front door. It loads the other files. Do not put everything inside it.

## Who makes what
| Part | Who |
|---|---|
| 3D character, animations, preview videos | Sri Darshan |
| Camera coach, voice and beeps | Sri Darshan |
| Words: names, steps, mistakes, warnings | Rahul |
| Login, database, hosting, approval screen | Rahul |

## Order of work (no waiting except at the three meetings)
| Stage | Sri Darshan | Rahul | Meet and test |
|---|---|---|---|
| 1 | D1 animation format | R1 setup, R3 first 60 word rows | |
| 2 | D2 coach screen with sound | R2 login and code | First app |
| 3 | D3 first 60 animations | R4 import and approval | Words + animations together |
| 4 | D4 batch 1, D5 phone speed | R5 batch 1, then R6 launch test | Launch |
| 5 | D4 batches 2 to 8 | R5 batches 2 to 8 | After each batch |

## Every time you work
1. Download the latest copy from GitHub.
2. Do one phase.
3. Run `python tools/check.py`. It must say ALL GOOD.
4. Upload ONLY the files you changed, into the same folders. Never upload your whole folder: it can erase your teammate's work.
5. Send your teammate the short "done" message.

## One handover to remember
After D1, `index.html` must load `library.js`. That file is Rahul's, so Sri Darshan writes it under "Requests" and Rahul adds it.
