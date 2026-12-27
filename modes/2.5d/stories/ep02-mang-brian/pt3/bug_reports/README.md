# EP02 Part 3 (`e8aa35d`) Visual Bug Report — For PC Agent (`F-012`)

Colab 24fps render screenshots showing 3 structural defects that slipped past 2.5D Engine v4 `qa_env_audit.py` (`PASS | 24/24 | errors=0 | warnings=0`):

1. **`01_sunny_yard_S03_S04_double_window_legs_mullion.jpg`** (`sunny_yard_flashback`, `S03`–`S05a`)
   - Pasted `girlWin` (`buildDetailedWindow()` at `y=2.62, z=-2.02`) overlaps the 1-story `ph_suburban_home` shuttered ground-floor window below it (`modes/2.5d/engine/web/episodes/ep02_mang_brian_pt3_sets.js:125-128`).
   - Full-body daughter cutout behind `girlWin` (`z=-2.25`) has no wall apron or `clippingPlane` below the sill — her skirt, legs, and blue shoes stick out beneath the sill onto the porch railing.
   - Center vertical mullion sits at `x=1.25`, splitting her face down the nose.

2. **`02_sunny_yard_S02_double_window_overlap.jpg`** (`sunny_yard_flashback`, `S02`)
   - Same double-window overlap visible right behind Mang Brian's head.

3. **`03_hallway_stairs_S09_dead_end_dark_wall.jpg`** (`hallway_stairs`, `S09`–`S10b`)
   - `buildHallwayStairsSet()` (`modes/2.5d/engine/web/episodes/ep02_mang_brian_pt3_sets.js:160-210`) is an empty dark box with a bare `buildStairs()` climbing straight into a flat, under-lit near-black dead-end wall.
   - Missing: upper landing, top doorway, stairwell sconce/lighting, wall molding/trim, runner/rug.
   - Global `CRUSHED_BLACK_FRAME` luminance check missed the dead-black back wall because the bright ceiling and checkerboard floor pulled the frame-wide average up.

## Suggested Permanent Fixes
- Add `stories: 1 | 2` support to `modes/2.5d/themes/_schema/theme_engine.js`.
- Add reusable `buildWindowActorFrame()` in `props_25d_kit.js` (opaque recessed room + lower wall apron + hardware `THREE.Plane` clipping below `sillY` + wide curtain gap with no face-bisecting center mullion).
- Upgrade `buildStairs()` / add `buildStairwellModule()` (upper landing, top door, dual handrails, wall sconce lighting, molding/trim).
- Tighten `engine/qa_env_audit.py`: window-overlap `Box3` check, window-actor lower-body sill-clip check, and **regional** wall luminance check (not just whole-frame average).
- Log honestly as **`F-012`** in `FAILURE_LEDGER.md` (`11 -> 12`) and enforce that visible overlap / leaked-limb / dead-end defects are automatic `FAIL`s (never `"minor_polish"`).
