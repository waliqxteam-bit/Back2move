# Tools and versions (checked 18 December 2026)

## Sri Darshan
| Tool | Version | How to get it |
|---|---|---|
| Blender | 5.2 LTS (5.2.6) | blender.org. Use this one, not 5.3. |
| MPFB (realistic human) | 2.0.18 | Blender: Edit > Preferences > Get Extensions, search MPFB |
| Rigify (skeleton) | comes with Blender | Preferences > Add-ons, tick Rigify |
| glTF 2.0 exporter | comes with Blender | already there |
| Blender connector for Claude | MCP add-on 1.0.3 or newer (needs Blender 5.1+) | Claude Desktop: Customize > Connectors > Blender. Add-on: blender.org/lab/mcp-server |
| Claude Desktop, Python 3, Chrome | latest stable | official sites |

- In Blender turn on Edit > Preferences > System > Network > Allow Online Access.
- If the connector setup asks for Git or uv, install them.
- The connector lets Claude run code on your laptop. Back up first and use it only for this project.
- Do NOT install BlendArMocap. It is an old add-on and may not work on Blender 5. Pose the movements by hand.
- MPFB: use its bundled or CC0 assets, and check the licence of any extra asset pack.

## Rahul
| Tool | Version | How to get it |
|---|---|---|
| Hosting | Cloudflare Pages, owner only | owner connects the GitHub repo; Rahul needs no account |
| Supabase | website, project already made | supabase.com (ask the owner for an invite) |
| Supabase connector (optional) | no version | Claude: Customize > Connectors |
| Claude, Python 3, Chrome | latest stable | official sites |

## Already inside the app (do not upgrade)
three.js r128 in vendor/three/, MediaPipe files in vendor/.
