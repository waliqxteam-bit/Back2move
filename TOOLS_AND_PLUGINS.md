# Tools, Add-ons and Plugins for Realistic Human Avatars

Goal: a realistic human demo figure (not capsules, not a cartoon), authored in Blender on the NVIDIA laptop, shown in the app with three.js. Check each licence yourself before relying on it; I could not browse the web in this session, so names and terms below are from memory and must be verified.

## Pipeline in one line
Realistic character (one model) + motion (recorded from a real physio or hand-posed) -> cleaned in Blender -> exported as small GLB animation clips -> loaded by the app (`GLTFLoader` is already vendored in `vendor/three/`) -> same joint names feed our form rules.

## Why this is the best approach
- ONE character file (about 15k to 30k triangles for phones) + 2,000 tiny animation-only clips. The app stays fast and offline-friendly.
- Motion recorded from your own physio (with a signed model release) is original, realistic and clean for licensing. This beats generating motion with AI models, many of which carry non-commercial licences.

## Must-have
1. **Blender** (free). Version 4.x. Use the GPU for Cycles previews (NVIDIA: OptiX in Preferences > System).
2. **Rigify** (add-on bundled with Blender; enable in Preferences > Add-ons). Standard humanoid rig.
3. **glTF 2.0 exporter** (bundled). Export GLB with animation only for clips, mesh+rig once for the character.

## Realistic character (pick one route)
- **MPFB2 (MakeHuman plugin for Blender)**: makes realistic adult bodies of different sizes and ages, rigged. Output is intended to be free to use commercially (verify the current licence terms). Recommended: you can make several body types and ages, useful for patients.
- **Mixamo** (free Adobe account): rigged humanoid characters and animations. Check its terms before using characters or clips in a commercial app; do not redistribute raw Mixamo files.
- **Paid options** if you want higher realism: commercial character packs from marketplaces such as the Blender Market or Sketchfab (buy with a commercial licence), or Reallusion Character Creator. Check the licence allows apps.
- **Do not** use a real person's face or body likeness without a written model release. Use a generic face.

## Motion (best to worst for originality)
1. **BlendArMocap** (Blender add-on on GitHub, by cgtinker): captures motion from a webcam or video using MediaPipe and drives a Blender rig. Perfect fit: it uses MediaPipe, the same tracker our app uses. Your physio performs each exercise; you clean up the curves.
2. Hand-posed keyframes in Blender using Rigify (slower, best control for clinical positions).
3. Mocap suits or phone mocap apps (e.g. Rokoko Studio, or similar). Check the app's licence for export and commercial use.
4. Free mocap libraries and AI text-to-motion models: many are research or non-commercial. Avoid unless the licence clearly allows apps.

## Optional helpers
- **Auto-Rig Pro** (paid add-on): fast rig and retargeting for many clips.
- **gltf-transform** (free command line tool): compress GLB (Draco or meshopt, texture resize) to keep file sizes small.
- **Blender MCP**: a connector that lets Claude drive Blender (run Python, get screenshots, render). The Blender tools in this Claude session are of this kind. Connect it on the NVIDIA laptop, then Claude can script the exporter in Phase D3. If you use a community repo (for example "blender-mcp"), review its code before running it.
- **Netlify** (hosting) and **Supabase** (backend) connectors: Phase R1.

## Using this with Claude (Sri Darshan)
1. Install Blender, Rigify, MPFB2 and BlendArMocap on the laptop.
2. Connect the Blender connector to Claude Desktop/claude.ai.
3. Attach `the latest back2move zip` + `WORKER_A_SRI_DARSHAN.md`, type "Do D1".

## Realism tips
- Real body proportions, soft shading, subtle skin material, clothing in a plain colour (teal accent). No glossy plastic look.
- Clean mocap: remove foot sliding, add easing, keep joints inside human ranges.
- Keep camera framing to match the movement (side for sagittal, front for frontal movements), with a soft floor and plain background so the form is easy to read.
