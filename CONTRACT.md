# The Contract (frozen: both sides build to this)
One exercise = two files that share one `id`.
| Part | Where | Owner |
|---|---|---|
| Movement and camera checks | `exercises/<id>.json` | Sri Darshan |
| All words | one row in `data/content.csv` | Rahul |

## exercises/<id>.json
`{id, view: side|front|top, props:[], tempo_ms:{move,hold,return}, keys:[{t:0..1, joints:{}}], form_rules:[]}`
- Joints: head, l_sh, r_sh, l_el, r_el, l_wr, r_wr, l_hip, r_hip, l_kn, r_kn, l_an, r_an.
- Each joint is [x,y,z]: standing height = 1, floor y = 0, x = the figure's forward, z = the figure's right.
- form_rules item: {id, joints:[a,b,c], ok_range:null, message, needs_visible:[]}. Ranges stay null until a physio sets them for a patient.

## data/content.csv columns
id,name,region,step1,step2,step3,common_mistakes,red_flags,equipment,level,status,approved_by,approved_on
- status is `draft` until a named physio and date are filled.

## Changing the contract
Only the owner may approve a change, and both workers are told the same day.
