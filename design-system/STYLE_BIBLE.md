# Earl Studio — Universal Style Bible

Every asset in this repo (characters, rooms, houses, props, vehicles like a car or tricycle, VFX, and subtitle styles) imports its geometry feel, bevel radii, lighting ratios, and roughness values from [`tokens.json`](./tokens.json).

## Candidate Styles (Currently `in_review` — Pick One or Blend)

### Style A — Polished Beveled Roblox R6 (`beveled_r6`)
- **Silhouette:** Recognizable classic R6 proportions with **real smooth bevels** (`RoundedBoxGeometry`) instead of razor-sharp primitive cubes.
- **Surface:** Soft matte plastic (`roughness: 0.44–0.58`) with clean 2D painted clothing & face decals.
- **Best for:** Classic viral Roblox *"In This Town"* charm, clean horror contrast, sharp comedic timing.

### Style B — Stylized Chunky Toy-3D (`chunky_toy`)
- **Silhouette:** Rounder, pill-like designer vinyl proportions, bigger expressive head ratio, plumper sculpted hair & sleeves.
- **Surface:** Satin/semi-gloss designer toy finish (`roughness: 0.28–0.38`) with warm rim lighting.
- **Best for:** Emotional family POV dramas, Pixar/vinyl-adjacent warmth, standout channel identity.

## Universal Asset Rules (Applies to Future Cars, Houses & Props)
1. **No raw sharp boxes** — always use `RoundedBoxGeometry` with the active style's bevel token.
2. **Scale Lock:** Every door (`3.85`), chair, car, and baby (`0.54–0.64×`) must respect `scale_grid` relative to `human` (`3.05`).
3. **3-Point Studio Readability:** Key + Hemisphere fill + **Rim Light** so dark characters never turn muddy on phones.
4. **High-Res 2D Decals:** Faces are drawn cleanly on `1024×1024` canvases (zero blurry pixel eyes).
