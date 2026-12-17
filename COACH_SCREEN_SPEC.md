# Coach Screen Spec (physio version)

Inspired by the layout idea in the owner's screenshot: a dark stats panel on top, a live camera with a skeleton and numbered joint markers below, a per-rep checklist, a curve chart, and one short coaching message. The look and wording are our own. The screenshot is a gym strength tool; this version keeps only what physiotherapy needs.

## Keep, change, drop
| From the screenshot | In Back2Move |
|---|---|
| Exercise name + "rep 2 of 4" | Keep. Add "set 2 of 3". |
| Score /100 | Replace with **Form status** (Good / Adjust / Can't see). A single number can look like a clinical score. Optional later: "form match %" if the physio wants it. |
| Phase pills (stretch, pull, squeeze, lower) | Keep. Phases come from the exercise's own rep state machine (e.g. sit, lean, stand, lower). |
| Per-rep score boxes | Keep as per-rep form chips (green/amber/red), not numbers. |
| Curve chart (dumbbell height) | Keep. Chart = **joint angle over time** for the tracked joint, with the physio's target range shaded. |
| Speed in m/s, dumbbell speed | Drop (strength training). |
| Bar speed, peak speed, power | Drop. |
| Live numbered joints (1,2,3) + checks list | Keep. Numbered markers sit on the body; the checklist names each check in plain words. |
| Coaching banner ("Lower slower. 0.9s down, aim for 1.5 to 2 s") | Keep. One short, positive, specific message. Tempo target comes from the plan. |
| Rep numbers (range, lowering time, squeeze) | Keep as: **range reached (% of target), time up, time down, hold time**. |
| Peak speed vs rep 1 (+4%) | Replace with **tempo trend** vs rep 1 (descriptive only). |

Balance and sway tracking: not in v1. Only add if the physio wants a balance block later.

## Layout (portrait phone)
```
+---------------------------------------------+
| Sit to stand            Set 2/3   Rep 4/10  |  header
| [sit] [lean] [stand] [lower]    00:42       |  phase pills + timer
| rep chips: (1 ok)(2 ok)(3 adj)(4 -)(5 -)    |
| Knee angle chart (range band shaded)  ~~~~  |
| "Lower slower. Aim for 2 seconds down."     |  coaching banner
| Range 92%  Up 1.2s  Down 0.9s  Hold 0.0s    |
+---------------------------------------------+
|                                             |
|    LIVE CAMERA + skeleton (green/red/grey)  |
|    numbered joint markers                   |
|                       +-----------+         |
|                       | avatar    | <- PiP  |
|                       | demo tile |         |
|                       +-----------+         |
| [Show me again]   [Pain / Stop]             |
+---------------------------------------------+
```
Landscape: avatar left, camera center, stats right.

## Live checks (per exercise, from form_rules)
Each check has a plain label, green/amber/red state, and the joints it colours:
- Range reached (to target angle)
- Tempo (up/down seconds vs plan)
- Posture (e.g. back straight, hips level, knee over foot)
- Hold time (for hold exercises)
- Visibility (grey = can't see well enough, never green)

Red joints on the skeleton = the joints involved in the failed check. Red never counts as a good rep. Messages are guidance in everyday words, never diagnostic.

## "Show me again" / "one more time"
Button always works. Voice command is optional (SpeechRecognition where available). The avatar tile expands, plays one clean demo loop with captions, then shrinks and live tracking resumes with counting paused during the demo.

## Effort trend (not stamina or strength)
Show "rep speed slowing" or "tempo steady" from timing only. No claims about stamina or strength.

## Privacy
All on device. No camera frames stored. Chart and stats are session-only unless the patient logs the set (counts and form tallies only).
