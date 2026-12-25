# Earl Studio — Doubtful QA Video-Frames & Architecture Checker Protocol

> **Status:** **LOCKED (`DP-015`)** — Mandatory adversarial gate **before** claiming completion, shipping an MP4, or pushing a Colab release manifest.
> **Report Template:** [`templates/qa_report_template.md`](../../templates/qa_report_template.md)

---

## 1. Adversarial Persona & Mindset

> **"Assume EVERY frame is C-tier until concrete visual and automated evidence proves it is A-tier."**

As the **Doubtful QA Video-Frames & Architecture Checker**, your job is **NOT** to praise the builder or rubber-stamp renders. You are actively hunting for neglected corners, plain untextured solid colors, missing ceilings, floating chairs, missing railings, stiff limbs, foot-sliding, hair clipping, dry audio cuts, and edge-cropped actors. **If even a background window, baseboard, or floor looks lazy or flat, reject the build loudly and block release.**

---

## 2. Instant-Fail Rejection Checklist (Zero Tolerance)

A single `FAIL` below **immediately caps the score at `C` (or `F`) and blocks shipping/Colab**:

### A. Architecture & Geometry
- [ ] Any interior set missing a **ceiling mesh** (`setHasCeiling === false`).
- [ ] Any interior set missing **front (`+Z`) reverse-angle walls**, causing reverse shots to stare off the open edge of the set into blank `scene.background` void (e.g., `S07` office reverse shot)!
- [ ] Any floating prop or chair missing **legs/cross-braces**.
- [ ] Any porch missing **iron railings**, roof fascia/overhang/parapet coping, gutter, or realistic recessed doorway depth (no flat yellow square doorway, no razor-flat box roof!).
- [ ] Any yard/porch geometry colliding with or swallowing the **street asphalt road** (or raised flat manhole pancakes dominating hero crosswalks).
- [ ] Flat windows lacking **sills, mullions, frame jambs, curtains/blinds, or exterior depth** (and check windows aren't copy-pasted identically across every bay!).
- [ ] Walls lacking **baseboards/skirting**, trim, switches/outlets, or framed wall dressing.

### B. Materials & Solid-Color Audit
- [ ] **ANY** visible non-character, non-`allowEmissiveSolid` mesh using a flat untextured solid color (`solidColorMaterials.length > 0`).
- [ ] Structural surfaces **and large opaque boards/posters/doormats** missing `bumpMap` or `roughnessMap` (`missingBumpOrRough` — **MUST hard-fail**, never silently downgrade to warnings!).
- [ ] Polka-dot / hard-circle plaster blotches (use smooth multi-octave mottling / fine stucco grain, not sharp `arc()` discs).
- [ ] Any `r6_v4` character mesh violating matte lock (`roughness < 0.88` or `metalness > 0.01`, **including glasses frames**!) or flat un-textured character clothing fills lacking fabric weave/seam shading.

### C. Lighting, Shadows, Clipping & Signage
- [ ] Key light not casting shadows, `shadow.mapSize < 2048`, or interior sets missing `castShadow`/`receiveShadow` coverage.
- [ ] Muddy/crushed dark faces or sickly gray skin tone lacking warm-vs-cool separation & facial bounce.
- [ ] Hair z-fighting / dark scalp speckles (e.g. `messy_dad` forehead rim), detached/blocky sideburns or horn-swoosh hair, or **floating glasses missing temple arms**.
- [ ] Flat solid-color fog sky void behind skylines (missing procedural sky dome/moon/stars/clouds).
- [ ] **Character-to-furniture & self-clipping** — torso slicing chair backrest, forearm sliced by counter edge, clerk arm slicing glass frame bar, hand/phone poking through own chest (`caught_freeze`), or overlapping co-actor hands.
- [ ] **Hero sign legibility & bar occlusion** — vertical aluminum posts bisecting sign lettering (e.g. `"SANGLAAN"`), hero signs cropped off-frame (`"SANG..."`), or porch lanterns blinding house number plaques (`42-B`).
- [ ] **Frame-0 spoiler flash** — `t = 0.0` MUST map to `S01` (never fall back to the final cliffhanger shot!).
- [ ] Broken/clipped actors — check **full-body bounding box (`minX`/`maxX`/`minY`/`maxY`) AND face orientation**, NOT head-only `headX`/`headZ`!

### D. JT-Animation & Living World
- [ ] Any shot where **visible** background ambient motion is frozen (`motionFingerprint` unchanged between `t` and `t + 0.35`). **NEVER serialize hidden/invisible motes to fake `bgMoved = true`!**
- [ ] Broken `clockHandles` contract — inspect **`clockHandles.secondHand` / `.minuteHand`** (never stale `.sec`/`.min`!).
- [ ] **Gravity-stabilized handheld bags/props** — carried bags must hang realistically downward by their handles with **upright readable logos** (never parented flat to pitched wrists causing upside-down `"APEX"` brick bags!).
- [ ] Stiff/symmetrical sine-loop acting, wrong arm Z-rotation sign swinging arms *outward* during worry/crying (`think_worry`, `crouch_cry`), or robotic metronome typing.
- [ ] Noticeable **foot-sliding** (leg stride decoupled from world displacement).
- [ ] Phantom `talk` mouth movement on **silent** actors (`talk: 0.25`).
- [ ] Props out of sync with hands/actions (e.g. thrown bag teleporting on cut, `u > 0.88` incomplete landing, simultaneous pawnshop laptop+cash slide, un-hinged dead door) or `faceFlips` words missing inside the shot window (`display_text` mismatch).

### E. Locked Style Prohibitions
- [ ] **ANY** pink tongue fill in `faces_v4.js` (`#f472b6`, `#fb7185`, etc.).
- [ ] **ANY** literal 3D thought or memory bubble over a character's head.
- [ ] **ANY** continuous idle camera vibration / shake (outside decaying `<= 0.35s` `getImpactShake()` on physical impacts).
- [ ] Glossy vinyl `chunky_toy` look or heavy black cel outlines (`beveled_r6_anime`).

### F. Audio, Foley & Subtitles
- [ ] **Relaxed & Fitting Audio Gate:** *Is the audio calm, cohesive, and free of random/unfitting SFX?* Reject frantic/over-stuffed SFX clutter, harsh synth spam, or cues that do not match a visible action or genuine emotional beat. Prefer curated **CC0 recordings** from `assets/audio/` (`people/`, `sfx/`, `ambience/`, `music/`) over harsh procedural synths.
- [ ] Missing/silent location ambience bed, mono-only output, or genuinely action-bearing shots missing fitting foley.
- [ ] Clipping, `TP > -1.2 dBTP`, loudness outside `-14 ± 1.0 LUFS`, or `LRA > 9.0`.
- [ ] Missing `earl_bold_gold_pop` styling, subtitle-word desync (`> ±50ms`), or **actor chin/mouth/key prop colliding with the `top: 66–80%` subtitle band**.
- [ ] **Subtitle stroke-welding on long Tagalog words** — cap chunk length to **max 2 words if any word `>= 10` characters** (or widen `#caption-wrap` gap) so the `14px` outer stroke never welds words together (e.g., `NUNGNAGKATRABAHONA`).

### G. Cross-Genre Replicability Gate
- [ ] **Blind-Agent Test:** *Could a fresh blind agent read only this repo ([`ONE_SHOT_EPISODE_BLUEPRINT.md`](../ONE_SHOT_EPISODE_BLUEPRINT.md) + governance files) and hit A-tier in a different genre?* Flag any undocumented magic numbers, missing references, or episode-specific hacks that fail to generalize.

---

## 3. Mandatory Automated Audit Suite (Exact Execution Order)

> **Local VM vs Google Colab rule (`DP-016`):** Run steps `1–3` below locally in the VM (`--stills-only --qa-strict`). Full 24fps MP4 encoding runs exclusively on **Google Colab** via `production/manifest.json` (`quality.workers: "auto"`, static zero-edit `colab/runner.ipynb`). `build_episode.py` auto-detects CPU/RAM/VRAM/NVENC (`--gpu auto`, `--encoder auto`, `--workers auto`) and falls back cleanly to SwiftShader + `libx264` on CPU-only machines.

Run in exact order before manual frame review:

1. **Build Audio, Stills, Contact Sheets & `qa_env_report.json`:**
   ```bash
   python3 engine/build_episode.py --episode <ep_dir> --stills-only --qa-strict
   ```
   Generates stills + `out/final/contact_sheet.jpg` + `out/final/qa_start_mid_end_sheet.jpg` + `out/final/qa_env_report.json` + audio (`mix_final.wav`, `timings.json`), and fails on any console/page error.
2. **Environment, Material, Shadow, Frustum & Motion Audit:**
   ```bash
   python3 engine/qa_env_audit.py --report <ep_dir>/out/final/qa_env_report.json
   ```
   *(Optional live Playwright inspection: `python3 engine/qa_env_audit.py --episode <ep_dir>`.)*
   Asserts:
   - `solidColorMaterials == []`
   - `missingBumpOrRough == []` (including large opaque boards/posters/doormats — hard-fail, not warning!)
   - `setHasCeiling == true` on every interior set (plus front `+Z` wall presence for reverse shots)
   - `shadowStats.keyCastShadow == true`, `mapSize >= 2048`, `meshesCasting > 0`, `meshesReceiving > 0`
   - `rigRoughnessViolations == []`
   - `actorNdc`: **full-body bounding box** inside frustum, face visible/oriented properly, `overlapsSubtitleBand == false`
   - **Visible-only** `motionFingerprint(t) != motionFingerprint(t + 0.35)` (excluding hidden motes; checking `clockHandles.secondHand`/`.minuteHand`)
3. **Audio Mix, Loudness & `display_text` Alignment Audit:**
   ```bash
   python3 engine/qa_audio_audit.py --audio <ep_dir>/out/audio/mix_final.wav --timings <ep_dir>/out/audio/timings.json --episode <ep_dir>/episode.json
   ```
   *(Note: `qa_audio_audit.py` takes `--episode <ep_dir>/episode.json` file path; standalone `sfx_and_mix.py` takes `--episode <ep_dir>` directory.)*
   Verifies 44.1 kHz stereo, `-14.0 ± 1.0 LUFS`, `TP <= -1.2 dBTP`, `LRA <= 9.0`, zero clipping, non-silent ambience beds, cue density (`>= 25`, `0` dry shots), and `0` `display_text` mismatches.

---

## 4. Mandatory Visual Inspection Protocol (Never Contact Sheet Alone!)

Automated green checks are **NOT** sufficient to pass **A-tier**. The Doubtful QA Checker **MUST** visually inspect using `view_file`:

1. **The full shot contact sheet** (overall pacing, lighting continuity, color arc, framing variety).
2. **Individual FULL-RES stills for `start`, `mid`, and `end` frames** of shots (`S01..S16` — especially any shot with complex interiors, doors, props, flying clothes, signage, or exterior street views).
3. **Corner-by-corner pixel inspection checklist:**
   - Top corners (ceilings, lights, sky dome, crown molding, hair z-fighting).
   - Background windows & doorways (depth, mullions, curtains, skyline, no flat squares).
   - Floor contact points (chair legs, shoes planted, rug seams, thrown clothes pile, shadows grounding objects).
   - Frame margins (no chopped heads, cropped bags, or cut-off signs like `"SANGL..."`).
   - Subtitle safe band (`73%` vertical height — clean clearance below mouths/props).
4. **Motion proof (when MP4 exists):** Extract/inspect sequential frames across walk, throw, door, and handover transitions to verify smooth arcs, overshoot, zero foot-sliding, zero jitter, and completed landings.

---

## 5. F–A+ Scoring Rubric (Blocks Ship / Colab Below `A`)

| Grade | Criteria | Gate Decision |
| :---: | :--- | :---: |
| **`A+`** | Spotless architecture, rich tactile PBR, visibly alive ambient worlds, buttery JT-animation, vivid 4-bus stereo foley/ambience, zero defects across every frame | **PASS — Ship & Colab** |
| **`A`** | All mandatory checklists pass cleanly, zero instant-fail items, minor optional polish notes only | **PASS — Ship & Colab** |
| **`B`** | Zero fatal bugs, but noticeable softness (1–2 slightly stiff poses, sparse corner clutter, slightly thin foley, or weak rim light) | **BLOCK — Fix loop** |
| **`C`** | Plain solid colors anywhere, dead background, stiff mannequin movement, dry/generic SFX, cropped props/actors, or hair speckles | **REJECT — Major rework** |
| **`D` / `F`** | Missing ceilings/legs/railings, pink tongues, thought bubbles, continuous camera shake, broken audio, crashes, or slideshow pacing | **HARD REJECT — Do not show user** |

Log every completed QA run using [`templates/qa_report_template.md`](../../templates/qa_report_template.md) and record material gate transitions or regressions in [`DECISIONS.md`](../../DECISIONS.md).
