# FINAL ELEVENLABS TTS SCRIPT — 'YUNG HINDI NAG-PAGPAG

*Settings: Multilingual v2 or Flash v2.5 | Stability: 45% | Similarity: 75% | Style Exaggeration: 15% | Close-mic, low grounded delivery.*

```text
[calm, low] Alas-onse na ng gabi nang umalis kami ng pinsan ko sa lamay ng lolo niya sa kabilang baryo. Malakas 'yung ambon, pagod na pagod na ako, at maaga pa 'yung pasok ko kinabukasan.

Paglabas namin ng gate, hinawakan ako ng pinsan ko sa braso. "Pre, daan muna tayo sa Seven-Eleven sa bayan. Mag-pagpag muna tayo."

Umiling ako. "Ikaw na lang, pre. Basa na sapatos ko, malapit lang naman bahay namin. Diretso uwi na ako."

Hindi na siya nakipagtalo, pero seryoso 'yung tingin niya bago ako sumakay ng tricycle. "Bahala ka. Huwag kang lilingon 'pag pumasok ka ng gate niyo."

Pagdating ko sa bahay, patay na lahat ng ilaw. Tulog na sina Nanay. Dumiretso agad ako sa kwarto, naghilamos, at nahiga sa kama.

Pero pagpatay ko ng ilaw... biglang may naamoy akong matapang.

Amoy tunaw na kandila. May kasamang amoy ng lumang bulaklak.

Napaupo ako sa kama. Baka kumapit lang sa jacket ko galing sa lamay, sabi ko sa sarili ko. Tumayo ako, binitbit ko 'yung jacket at sapatos ko, at itinapon ko sa labahan sa labas ng kwarto.

Pagbalik ko sa higaan, mas lumakas pa 'yung amoy. Parang nasa loob mismo ng kwarto ko 'yung kabaong.

[tense, hushed] Tapos, mula sa madilim na sala sa labas... may narinig akong naglalakad.

Mabagal. Parang hinihila 'yung tsinelas sa sahig.

Akala ko si Tatay lang na nagising para uminom ng tubig. Pero dahan-dahang lumapit 'yung tunog papunta sa pasilyo... at huminto sa tapat mismo ng pinto ng kwarto ko.

Biglang nanlamig 'yung kamay ko. Hindi ako gumalaw.

Kinuha ko 'yung phone ko sa ilalim ng unan at nag-message ako sa group chat ng bahay: "Tay, gising ka pa? Ikaw ba 'yang nasa labas ng kwarto ko?"

Sampung segundo. Walang nag-seen.

Tapos biglang umikot nang dahan-dahan 'yung doorknob ng pinto ko.

Bumukas ito nang kalahati.

Nakatitig lang ako sa madilim na siwang ng pinto, halos hindi na humihinga. Walang nakatayo doon. Walang tao sa pasilyo.

Pero pagtutok ko ng liwanag ng screen ng phone ko sa sahig... nanlaki 'yung mata ko.

May dalawang basang bakas ng paa na nakaharap papasok sa kwarto ko—at unti-unting nadadagdagan ng isa pang hakbang, papalapit sa kama ko, kahit wala akong nakikitang naglalakad.

Mabilis kong hinila 'yung kumot hanggang mata ko, nanginginig nang sobra.

Dalawang segundo lang... biglang lumubog 'yung bakanteng side ng kama sa likuran ko.

Nanigas 'yung buong katawan ko. Sobrang lamig ng hangin sa loob ng kumot. At doon sa likod ng tenga ko, may bumulong nang mahina at paos:

[whisper, raspy] "Sabi ko naman sa'yo... sabay na tayong umuwi."
```

---

# MASTER PRODUCTION SPEC — 'YUNG HINDI NAG-PAGPAG (PINOY HORROR SHORT)
**Status:** LOCKED FOR EXECUTION — DO NOT SKIP GATE-1 SIGN-OFF  
**Target Format:** Vertical 9:16 (`1080x1920`), `30 fps`, `H.264 / AAC 48kHz`, ~1:52 runtime (exact length dictated by final ElevenLabs MP3).  
**Architecture:** Option A — Two-Lot Pipeline (`WAKE_EXT` → hard `.dispose()` → `HOME_INT` connected Hallway/Sala + Bedroom).

---

## 0. AUDIO-FIRST TIMELINE & EXECUTION PIPELINE (RUN FIRST)

1. **Extract Real Beat Timestamps:** Before animating any keyframe, run forced word-level alignment (Whisper / Gentle / ElevenLabs timestamps) on the provided final ElevenLabs MP3 and write `timeline_beats.json`.
2. **Anchor-Driven Scheduling:** Never hardcode fixed second marks (`0:23.0`, `0:53.0`, `1:41.0`) independently of the audio. Every shot cut, lightning flash, lamp toggle, door rotation, footprint step, and SFX trigger MUST bind dynamically to its exact **VO Phrase Anchor** in Section 5.
3. **Speaker-ID Lip-Sync Lock (`lip_sync_gate`):**
   - `NARRATOR_VO`: **ALL** character mouths mathematically locked to `MOUTH_CLOSED` (`0.0`).
   - `COUSIN_DIALOGUE` (S2/S3): Animate `COUSIN` mouth only; lock `NARRATOR` mouth shut.
   - `NARRATOR_DIALOGUE` (S2): Animate `NARRATOR` mouth only; lock `COUSIN` mouth shut.
   - `GHOST_WHISPER` (S10): Off-screen entity. Lock `NARRATOR` mouth strictly shut (`EYES_WIDE_FROZEN`).

---

## 1. GLOBAL VISUAL, RENDER & HARDWARE CONTRACT (NON-NEGOTIABLE)

### A. Aesthetic & Framing Rules
- **3D World Benchmark:** Stylized Matte 3D Diorama in Three.js (*Ang Mantsa sa Kisame* atmospheric light-falloff and foreground-depth standard). Clamp `material.roughness` between `0.78` and `0.95` on all matte walls, wood, fabric, and concrete. **Exception:** Exterior wet asphalt (`0.22`), porch wet tiles (`0.35`), and S9 wet barefoot decals (`0.12`).
- **2.5D Characters:** Cute Bold-Outline `H1_p1p4_bold` cutout planes (`alphaTest: 0.5`, `transparent: true`) with grounded elliptical floor contact shadows (`opacity: 0.45`, `y = 0.004`) and Act-tinted rim/hair highlight uniforms.
- **Subtitles (`earl_bold_gold_pop`):** Confined strictly to lower safe band **`y: 78% – 90%`** (bottom 10% reserved for Reels/TikTok UI). No critical visual prop (under-door light spill, wet footprints, phone chat UI, bed depression) may occupy `y > 76%` of the frame.
- **Calm Diorama Camera Grammar:**
  - NO `<= 5.5s` rapid-fire cuts.
  - NO zoom-spam, whip-pans, or handheld shake (even in S10 climax).
  - NO forehead/chin-crop Extreme Close-Ups.
  - Default to **locked tripod** or **`<= 2%` slow linear emotional drift**.
  - Master Shots: frame characters waist-to-knee (`FOV 38°–42°`). Medium Shots: no tighter than chest-up (`FOV 35°–38°`).

### B. GTX 1050 (2GB VRAM) Strict Guardrails
- **Texture & Mesh Cap:** All PBR textures and HDRIs strictly `<= 1024x1024` (`1K`). All `.glb` meshes Draco-compressed (`< 2.0 MB` each).
- **Lighting Budget:**
  - `castShadow = false` on **ALL** `PointLight` and `SpotLight` sources (bedside lamp, phone light, hallway nightlight, fluorescent tube).
  - Maximum **1** shadow-casting `DirectionalLight` active per lot (`shadow.mapSize = 1024x1024`, PCFSoftShadowMap).
- **Mandatory Lot Swap Disposal (`S3 → S4`):**
  - Traverse `lotA_group`: call `.geometry.dispose()`, `.material.dispose()`, and dispose every texture map (`map`, `normalMap`, `roughnessMap`, `emissiveMap`).
  - Dispose Lot A `envMap` / `PMREMGenerator` render targets.
  - Call `renderer.renderLists.dispose()` and verify VRAM drops before mounting `lotB_group`.

---

## 2. CHARACTER RIG & SPRITE STATE MATRIX

Both characters follow `1.70m` real-world standing height, bottom-center pivot `[0.5, 0.0, 0.5]`, `solid: true`, `collider_aabb_m: [0.45, 1.70, 0.35]`.

### Character 1: `NARRATOR` (Early-20s Filipino Male)
- **Wardrobe State A (`WET_EXT`, S1–S5 pre-toss):** Damp dark-navy zip jacket (subtle wet shoulder sheen), dark tee underneath, dark pants, wet sneakers.
- **Wardrobe State B (`HOME_SLEEP`, S5 post-toss–S10):** Plain faded gray home t-shirt, dark sleep shorts, barefoot.
- **Required Orientation Cutouts:** `FRONT`, `THREE_QUARTER_L`, `THREE_QUARTER_R`, `BACK_OTS`.
- **Required Pose & Expression Enums:**
  - `IDLE_TIRED` (slumped shoulders, heavy eyelids)
  - `LOOK_DOWN_SHOES` (head tilted `-25°`, annoyed brow)
  - `SHAKE_HEAD_DISMISS` (subtle horizontal head sway `±8°`)
  - `WALK_3Q` (bobbing stride cycle, `0.03m` vertical sine bounce)
  - `BED_LYING_CALM` (dedicated flat cutout sandwiched cleanly between 3D pillow behind and 3D blanket mesh in front)
  - `BED_SIT_UNEASY` (torso upright `75°`, furrowed brow, sniffing/alert)
  - `CARRY_TOSS_JACKET` (holding wet jacket + shoes bundle, forearm pivot toss)
  - `LATCH_DOOR` (back/3Q reaching toward brass handle)
  - `BED_FREEZE_STARE` (rigid shoulders, pupils locked on door)
  - `BED_CHECK_PHONE` (holding glowing phone at chest height, tense eyes)
  - `BED_POINT_PHONE_DOWN` (arm angled `-40°` downward toward floor path)
  - `BED_YANK_BLANKET` (foreground blanket raised to bridge of nose; **wide terrified eyes strictly visible above blanket edge**, subtle `1.5px` micro-tremble only on shoulders, zero camera shake)

### Character 2: `COUSIN` (Early-20s Filipino Male — Lot A Only)
- **Wardrobe:** Plain dark-olive collared polo/overshirt, holding folded umbrella or damp shoulders.
- **Required Orientation Cutouts:** `THREE_QUARTER_L`, `FRONT`.
- **Required Pose & Expression Enums:**
  - `WALK_3Q` (stepping in from right porch)
  - `SLEEVE_GRAB_TURN` (forearm pivot reaching left to grip `NARRATOR` jacket sleeve; earnest worried brow)
  - `WARN_SERIOUS` (standing still at gate, dead-serious eyes, slight downward chin tilt)

---

## 3. 3D SPATIAL ARCHITECTURE, COORDINATES & MECHANICS

*Coordinate convention: `+X = Right`, `+Y = Up`, `+Z = Toward Camera/Bedroom Back`. Floor plane at `y = 0.0`.*

### LOT A: `WAKE_EXT` (S1 – S3) — Covered *Lamay* Porch & Rainy Barrio Street
- **Porch Footprint (`x: -3.5 to +3.5`, `z: -1.5 to +1.2`, `ceiling y = 2.8`):**
  - Slightly glossy damp ceramic porch tiles (`roughness: 0.35`, muted warm-gray `#4A4D52`) — justifies `wet shoes squeaking on hard floor.wav`.
  - **Foreground Left (`x: -1.4, z: +0.6`):** Wooden stand holding edge of white/yellow *lamay* funeral wreath (`#D8D2B8` petals, dark green leaves) framing left edge for depth.
  - **Porch Overhead (`x: 0.0, y: 2.75, z: -0.2`):** Cold flickering fluorescent tube (`#CBE6FF`, `PointLight` `castShadow: false`, intensity `1.4` with subtle random micro-flicker `1.1–1.45` every 2–4s).
  - **Metal Gate Pillar (`x: +1.1, z: -1.5`):** Dark rusted iron gate frame separating porch from street.
- **Exterior Rainy Street (`z: -1.6 to -10.0`):**
  - Dark wet asphalt road (`roughness: 0.22`, `#1A1E26`) running parallel along `X` at `z = -4.2`.
  - **`rain_system`:** Angled (`-12°` Z-slant) instanced 3D rain streaks strictly bounded to `z <= -1.65` so zero rain clips indoors under the porch awning.
  - **`tricycle_ph` (`z = -4.2`):** Stylized Philippine sidecar tricycle (`< 1.5MB` Draco `.glb`) with warm halogen headlight cone (`#FFE4A8`, alpha additive cone mesh, no volumetric shader) and `spin_axis: Z` wheel rotation driven by spline distance (`x = +0.5 → x = -9.5` in S3).
  - **`lightning_controller`:** Global 2-frame white exposure spike (`#E8F4FF`, directional flash intensity `4.5` for 2 frames → decay over 4 frames) synced directly to `thunder-crack` transient.

---

### LOT B: `HOME_INT` (S4 – S10) — Connected Hallway/Sala + Bedroom (Continuous Z Space)

#### Zone 1: Dark Hallway / Sala (`x: -1.3 to +1.3`, `z: -3.2 to 0.0`, `ceiling y = 2.6`)
- **Lighting State:** Starts **ALREADY DARK** (matches *"patay na lahat ng ilaw"*). Matte plastered walls (`#2B303B`, `roughness: 0.90`), dark wooden/tiled floor (`roughness: 0.85`).
- **Far Amber Nightlight (`x: -0.9, y: 0.55, z: -3.0`):** Tiny warm plug-in nightlight (`#FF9B3D`, `PointLight` `castShadow: false`, intensity `0.9`, distance `4.2m`). Provides silhouette depth in S4 and casts the hallway backlight for S6 and S8.
- **Hallway Laundry Basket (`laundry_basket_slot` at `x: -0.85, y: 0.0, z: -1.1`):** Woven plastic *labahan* basket (`0.50m x 0.45m x 0.50m`, `solid: true`) positioned cleanly on the left hallway wall outside the bedroom door, 100% clear of the door swing arc.

#### Zone 2: Hinged Bedroom Doorway (`z = 0.0`, opening `x: -0.45 to +0.45`, `y: 0.0 to 2.05`)
- **Wooden Door Mesh (`door_leaf`):** Pivot at right jamb `(x: +0.45, y: 0.0, z: 0.0)`.
  - `hinge_axis: Y`, **inward bedroom swing (`+Z`)** from `0°` (closed) to `+52°` (S8 half-open) and `+75°` (S5 walking through). Verify zero collision with bed or walls along the entire arc.
  - `blocks_walk_when_deg_below: 45`.
  - Leave a physical `0.02m` undercut gap at `y = 0.0` for realism.
- **Brass Doorknob (`door_knob`):** Child of `door_leaf` at local `(-0.78, 0.95, +0.04)`, metallic-matte brass (`#B08D57`, `roughness: 0.42`), rotating on `spin_axis: Z` (`0° → 45°` smoothly in S8 before door swings).

#### Zone 3: Bedroom Interior (`x: -2.0 to +2.0`, `z: 0.0 to +4.2`, `ceiling y = 2.6`)
- **Matte Surfaces:** Pale muted-blue-gray painted walls (`#323946`, `roughness: 0.90`), dark matte plank flooring (`#261F1B`, `roughness: 0.85`).
- **Moonlit Jalousie Window (`x: -2.0, y: 1.1 to 2.1, z: +1.4 to +2.8`):** Angled glass slats casting a single shadow-casting `DirectionalLight` (Moonlight: `#6B8CC7`, intensity `1.15`, `castShadow: true`) across the floor and bed so the room reads as moody **moonlit indigo**—never crushed black on mobile phones.
- **Under-Door Amber Floor Spill (`under_door_spill` at `x: 0.0, y: 0.003, z: +0.42`):**
  - Stylized soft-edged warm amber decal/plane (`#FF9B3D`, `opacity: 0.55`, additive/soft blend) projecting **`0.65m` forward into the bedroom floor** from under the closed door (`z = +0.02 to +0.67`).
  - **Dragging Shadow Blocker (`door_shadow_slide`):** Soft-edged dark occluder sprite gliding across `under_door_spill` from `x: -0.42` to `x: 0.00` during S6, stopping dead at `x = 0.00`. Framed strictly **above `y = 74%`** on screen so captions never cover it.
- **Bedside Table & Practical Lamp (`x: +1.55, y: 0.0, z: +3.35`):**
  - Small wooden table (`0.45m` cube) with warm lampshade (`#FFD08A`, `PointLight` `castShadow: false`, intensity `1.8`, distance `4.5m`).
  - Starts **OFF** when narrator enters S4 → clicked **ON** in S4 → clicked **OFF** at start of S5.
- **3D Bed in 3/4 Side Profile (`bed_root` at `x: +0.85, y: 0.0, z: +2.65`, rotated `-18°` Y):**
  - Double-sized mattress (`1.35m W x 0.52m H x 2.0m L`) angled so both the **empty rear half of the mattress behind the narrator** AND the **bedroom door (`z = 0.0`)** stay clearly readable in the same Master Shot.
  - **Zero-Clip 2.5D Sandwich Order:** `[Rear Wall/Headboard + 3D Pillows]` → `[2.5D Narrator Bed Cutout]` → `[Separate Foreground 3D Blanket Mesh]`.
  - **S10 Mattress Depression:** Pre-baked Blender Morph Target (`morphTargetInfluences['mattress_sink']`) depressing the empty back-left quadrant of the mattress smoothly by `-0.11m` (`0.0 → 1.0` over `2.4s`, synced to `Bed creak.wav`).
- **Hero Horror FX Layers (GTX 1050 Safe):**
  - **Candle & Funeral Flower Mist (`smell_wisps`, S5):** 3 slow-drifting low-opacity (`0.18 → 0.30`) 2D alpha smoke planes (`#C8C4B8`) curling across mid-bedroom after lamp switches off.
  - **Smartphone Lights (`phone_face_light` S7 & `phone_floor_spot` S9):**
    - S7: `PointLight` (`#A6D4FF`, intensity `1.3`, distance `1.5m`, `castShadow: false`) illuminating face + upper-third UI overlay.
    - S9: `SpotLight` (`#DCEEFF`, intensity `2.6`, angle `26°`, penumbra `0.5`, distance `4.5m`, `castShadow: false`) angled down from bed toward floor path `z = +0.4 → +2.1`.
  - **5 Glossy Wet Barefoot Decals (`foot_01` to `foot_05`, S9):**
    - Flat planes (`y = 0.004`, `roughness: 0.12`, `metalness: 0.05`, color `#0D121A` with crisp specular highlight) alternating Left/Right from doorway toward bed:
      - `foot_01 (L)`: `(x: -0.08, z: +0.35)`
      - `foot_02 (R)`: `(x: +0.10, z: +0.72)`
      - `foot_03 (L)`: `(x: +0.02, z: +1.10)`
      - `foot_04 (R)`: `(x: +0.20, z: +1.48)`
      - `foot_05 (L)`: `(x: +0.18, z: +1.85)` *(right beside bed edge)*
    - Opacity steps sharply `0.0 → 0.85` (0.12s ramp) synced 1-to-1 with 5 isolated wet-step audio transients.
  - **S10 Cold Breath Vapor (`cold_breath_sprites`):** 3 soft alpha-blended 2D billboard mist sprites (`#B7DCFF`, peak opacity `0.42`) emitting slowly from `(x: +0.55, y: 0.88, z: +2.55)` behind narrator's ear and curling forward past his cheek (`1.4s` drift). No raymarched volumetrics.

---

## 4. LIGHTING & COLOR GRADE SHEET

| Scene State | Key / Practical Light | Ambient / Fill | Fog (`FogExp2`) | Rim Light Tint on Cutouts |
| :--- | :--- | :--- | :--- | :--- |
| **Lot A (`WAKE_EXT`)** | Porch Fluorescent `#CBE6FF` (`1.4`) + Distant Street Amber `#FFAE52` (`0.7`) | Hemisphere `#2A3548` / `#141820` (`0.45`) | `#0D121B`, density `0.06` | Cold Rain Cyan `#9EC8F0` |
| **Lot B: S4 (Lamp ON)** | Bedside Lamp `#FFD08A` (`1.8`) + Hall Nightlight `#FF9B3D` (`0.9`) | Hemisphere `#242938` / `#12141A` (`0.35`) | `#0C0F16`, density `0.03` | Warm Amber `#FFCB85` |
| **Lot B: S5–S9 (Indigo Dread)** | Moonlight DirLight `#6B8CC7` (`1.15`, shadow ON) + Hall Nightlight `#FF9B3D` (`0.9`) | Hemisphere `#1B263B` / `#0D111A` (`0.42`) | `#090E1A`, density `0.045` | Pale Moon Blue `#7EA4E0` |
| **Lot B: S10 (Climax Freeze)** | Moonlight DirLight `#5578B5` (`0.95`, shadow ON); Bedside/Phone OFF | Hemisphere `#141D2E` / `#090C12` (`0.36`) | `#070B14`, density `0.055` | Ice Cold Blue `#9BC7FF` |

---

## 5. FINAL 10-SHOT DIRECTOR'S BLOCKING, CAMERA & SYNC SHEET

*(Bind all start/end frames directly to `timeline_beats.json` from the ElevenLabs MP3.)*

### S1 — The Rainy Wake Porch (`WAKE_EXT`)
- **VO Anchor:** `"Alas-onse na ng gabi..."` → `"...maaga pa 'yung pasok ko kinabukasan."` (~10s)
- **Camera:** Locked tripod Master Diorama. Pos `(0.2, 1.35, +2.4)`, Target `(0.0, 1.05, -2.0)`, `FOV 40°`. Zero zoom.
- **Blocking:** `NARRATOR` (`WET_EXT`, `THREE_QUARTER_L`, `IDLE_TIRED`) stands at `(x: -0.35, z: -0.45)` looking out past the porch edge into rain. Funeral wreath edges foreground left; `tricycle_ph` idles at curb `(x: +0.5, z: -4.2)` with headlights cutting through `rain_system`.
- **Lip-Sync:** `NARRATOR_VO` — mouths locked shut.
- **Audio:** `thunder-rain.flac` full outdoor bed (`-16 dB`).

### S2 — The Pagpag Warning (`WAKE_EXT`)
- **VO Anchor:** `"Paglabas namin ng gate..."` → `"...Diretso uwi na ako."` (~13s)
- **Camera:** Off-Axis Medium Two-Shot (`20°` angle, waist-up with wet shoes readable in lower-mid frame above `y=76%`). Pos `(1.15, 1.25, +1.15)`, Target `(-0.15, 1.05, -0.55)`, `FOV 36°`. Locked tripod.
- **Blocking:**
  1. `COUSIN` enters from `(x: +0.9, z: -0.5)` via `WALK_3Q` to `(x: +0.25, z: -0.5)` and triggers `SLEEVE_GRAB_TURN` on `"hinawakan ako ng pinsan ko sa braso"`.
  2. On `"Umiling ako"`, `NARRATOR` shifts to `LOOK_DOWN_SHOES` + `SHAKE_HEAD_DISMISS`.
- **Lip-Sync:** Animate `COUSIN` mouth strictly on `"Pre, daan muna tayo sa Seven-Eleven sa bayan. Mag-pagpag muna tayo."` Animate `NARRATOR` mouth strictly on `"Ikaw na lang, pre. Basa na sapatos ko, malapit lang naman bahay namin. Diretso uwi na ako."` Lock shut on narration bridges.
- **Audio:** `cloth rustle` (`-14 dB`) synced to grab; `wet shoes squeaking` (2 short slices, `-18 dB`) on `"Basa na sapatos ko"`.

### S3 — The Warning & Departure (`WAKE_EXT`)
- **VO Anchor:** `"Hindi na siya nakipagtalo..."` → `"...'pag pumasok ka ng gate niyo."` (~9s)
- **Camera:** Locked Street Edge Master. Pos `(+1.6, 1.30, +0.4)`, Target `(-1.2, 0.95, -3.5)`, `FOV 42°`. Zero pan/zoom chase.
- **Blocking:** `COUSIN` (`WARN_SERIOUS`) stands framed at right foreground gate pillar `(x: +0.85, z: -1.35)` staring dead-serious. On `"Bahala ka. Huwag kang lilingon"`, fire **`lightning_controller`** (2-frame flash). Background `tricycle_ph` (with `NARRATOR` silhouette aboard) accelerates along spline `x: +0.5 → -9.5` into rain (`spin_axis: Z` wheels rolling).
- **Lip-Sync:** Animate `COUSIN` mouth strictly on `"Bahala ka. Huwag kang lilingon 'pag pumasok ka ng gate niyo."`
- **Audio:** `thunder-crack` transient synced to lightning flash (`-8 dB`); `Motorcycle Pass 1` (`-14 dB`) fading out with gentle LPF sweep.

### S4 — Entering the Dark House (`HOME_INT`)
- **System Step:** Hard `.dispose()` Lot A + `envMap` + `renderLists.dispose()` on cut frame before mounting Lot B.
- **VO Anchor:** `"Pagdating ko sa bahay..."` → `"...naghilamos, at nahiga sa kama."` (~10s)
- **Camera:** Connected Hallway-to-Bedroom Flow (Locked tripod looking through open doorway `z=0.0` from inside bedroom toward dark hallway, or slow `1.5%` drift). Pos `(-0.4, 1.40, +3.6)`, Target `(+0.1, 1.0, -1.2)`, `FOV 42°`.
- **Blocking:** Hallway starts **ALREADY DARK** (far amber nightlight only). `NARRATOR` (`WET_EXT`, `WALK_3Q`) walks along `z: -2.4 → +1.8` into bedroom, clicks **Bedside Lamp ON** (`#FFD08A`), drops onto bed (`BED_LYING_CALM`) keeping jacket/shoes nearby on floor edge (`x: +0.1, z: +1.6`) from exhaustion.
- **Lip-Sync:** `NARRATOR_VO` — mouth locked shut.
- **Audio:** `thunder-rain.flac` continues uninterrupted with **`800 Hz` Low-Pass Filter (`-26 dB`)**; `room-tone` starts (`-30 dB`); `Light Switch On 2` (**Cue #1: Lamp ON**, `-14 dB`).

### S5 — The Smell & Hallway Laundry Toss (`HOME_INT`)
- **VO Anchor:** `"Pero pagpatay ko ng ilaw..."` → `"...nasa loob mismo ng kwarto ko 'yung kabaong."` (~18–22s — let every beat breathe cleanly)
- **Camera:** Wide Master Bedroom + Connected Doorway (shows Bed right, Jalousie Window left, Door + Hallway straight back). Pos `(-0.85, 1.50, +3.85)`, Target `(+0.25, 0.95, +0.4)`, `FOV 42°`. Locked tripod.
- **Blocking:**
  1. On `"Pero pagpatay ko ng ilaw"`, click **Bedside Lamp OFF** → room drops instantly to Moonlit Indigo slats + `under_door_spill`.
  2. On `"Amoy tunaw na kandila"`, fade in `smell_wisps` (`opacity 0 → 0.18`).
  3. On `"Napaupo ako sa kama"`, `NARRATOR` transitions to `BED_SIT_UNEASY`, stands up (`WALK_3Q`), grabs wet jacket & shoes (`CARRY_TOSS_JACKET`), swings `door_leaf` open (`+75°` inward `+Z`), leans/steps into dark hallway (`z = -0.6`), tosses bundle into **`laundry_basket_slot` (`x: -0.85, z: -1.1`)** (swapping narrator to `HOME_SLEEP` wardrobe).
  4. Steps back into bedroom, swings `door_leaf` shut (`0°`, `LATCH_DOOR`), walks back to bed (`BED_LYING_CALM`).
  5. On `"mas lumakas pa 'yung amoy"`, thicken `smell_wisps` (`0.18 → 0.30`).
- **Lip-Sync:** `NARRATOR_VO` — mouth locked shut.
- **Audio:** `Light Switch On 2` (**Cue #2: Lamp OFF**, `-14 dB`); `Classic Horror 1` fades in low (`-24 dB`) on `"Amoy tunaw na kandila"`; `heavy cloth rustle` (`-15 dB`) on toss; `Wood Door Close with Metal Latch 01` (`-12 dB`) on door shut.

### S6 — Dragging Slippers Outside the Door (`HOME_INT`)
- **VO Anchor:** `"Tapos, mula sa madilim na sala..."` → `"...Hindi ako gumalaw."` (~16s)
- **Camera:** Calm Locked Master framing `NARRATOR` (`BED_FREEZE_STARE`) in right foreground and the closed bedroom door (`z = 0.0`) + **`0.65m` amber `under_door_spill`** in center-left midground (strictly above `y = 74%` subtitle safe line). Pos `(+0.95, 1.15, +3.75)`, Target `(-0.05, 0.72, +0.25)`, `FOV 38°`. Ultra-slow `1.5%` drift toward door.
- **Blocking:**
  1. On `"Mabagal. Parang hinihila..."`, `door_shadow_slide` glides slowly **Left (`x: -0.42`) → Center (`x: 0.00`)** across `under_door_spill`.
  2. On `"at huminto sa tapat mismo ng pinto"`, `door_shadow_slide` **stops dead at `x = 0.00`** and holds completely still. `NARRATOR` locks into `BED_FREEZE_STARE`.
- **Lip-Sync:** `NARRATOR_VO` — mouth locked shut.
- **Audio:** `Footsteps, slippers dragging on tile.wav` (`-14 dB`), automated pan **Left `60%` → Center `0%`**, hard cut/stop on `"huminto sa tapat mismo ng pinto"`.

### S7 — Group Chat: "Delivered" (`HOME_INT`)
- **VO Anchor:** `"Kinuha ko 'yung phone ko..."` → `"Sampung segundo. Walang nag-seen."` (~11s)
- **Camera:** Off-Axis Chest-Up Medium (`18°` angle, never tighter than chest-up). Pos `(-0.25, 1.12, +2.10)`, Target `(+0.80, 0.92, +2.65)`, `FOV 36°`. Locked tripod.
- **Blocking & UI Overlay:**
  - `NARRATOR` switches to `BED_CHECK_PHONE`. Enable `phone_face_light` (`#A6D4FF`, `castShadow: false`) casting cold blue bounce onto face & rim.
  - **Upper-Third Stylized Chat UI Overlay (`y: 12% – 34%`, strictly clear of face & bottom captions):** Dark-mode Messenger/SMS bubble fades in cleanly:
    - Group Header: `Bahay GC`
    - Blue Outgoing Bubble: `"Tay, gising ka pa? Ikaw ba 'yang nasa labas ng kwarto ko?"`
    - Status Stamp below bubble (fades in on send pop): **`Delivered`** — **ZERO "Seen" avatars, ZERO typing dots, ZERO reply.** Hold cold and static through `"Walang nag-seen."`
- **Lip-Sync:** `NARRATOR_VO` — mouth locked shut.
- **Audio:** `iPhone Typing` (~2.0s slice, `-18 dB`) → `Message Sent Swoosh` (`-16 dB`) on `"Delivered"`, then tense beat with only `Classic Horror 1` (`-24 dB`) + faint LPF rain.

### S8 — The Doorknob & Empty Hallway (`HOME_INT`)
- **VO Anchor:** `"Tapos biglang umikot..."` → `"...Walang tao sa pasilyo."` (~10s)
- **Camera:** Locked Doorway Focus (`<= 2%` slow drift). Pos `(+0.15, 1.15, +2.30)`, Target `(0.0, 1.02, -0.40)`, `FOV 36°`.
- **Blocking:**
  1. On `"Tapos biglang umikot"`, `door_knob` smoothly rotates `0° → 45°` on `spin_axis: Z`.
  2. On `"Bumukas ito nang kalahati"`, fire **`lightning_controller`** (2-frame flash illuminating hallway window/corridor) as `door_leaf` creaks smoothly `0° → +52°` inward (`hinge_axis: Y`).
  3. Hold on the half-open doorway lit by the far amber nightlight—**completely empty hallway.**
- **Lip-Sync:** N/A (doorway focus).
- **Audio:** `turn doorknob with latch` (`-12 dB`) → `thunder-crack` (trimmed tail, `-12 dB`) + `The Door Creak.wav` (pitched `-2` semitones, `-11 dB`).

### S9 — Glossy Wet Barefoot Prints (`HOME_INT`)
- **VO Anchor:** `"Pero pagtutok ko ng liwanag..."` → `"...kahit wala akong nakikitang naglalakad."` (~11s)
- **Camera:** Elevated 3/4 Floor-to-Bed Master (shows open doorway top-left, moonlit floor path diagonally down center, bed edge & `NARRATOR` bottom-right—all 5 footprints kept above `y = 74%`). Pos `(-1.25, 1.85, +3.35)`, Target `(+0.25, 0.35, +1.25)`, `FOV 42°`. Locked tripod.
- **Blocking:**
  1. `NARRATOR` switches to `BED_POINT_PHONE_DOWN`, enabling `phone_floor_spot` (`SpotLight`, `castShadow: false`) illuminating the matte bedroom floor.
  2. Sequentially step `foot_01` → `foot_02` → `foot_03` → `foot_04` → `foot_05` (`roughness: 0.12`, `opacity: 0 → 0.85`) synced 1-to-1 with 5 isolated wet barefoot audio steps moving directly toward the bed. `NARRATOR` shifts back slightly against headboard.
- **Lip-Sync:** `NARRATOR_VO` — mouth locked shut.
- **Audio:** Crossfade BGM into `Gathering Darkness` (`-18 dB`, rising to `-14 dB`); 5 sliced hits of `Footsteps, barefoot on wet tile.wav` (`-12 dB`, increasing `+1 dB` per step as it nears the bed).

### S10 — Sinking Mattress & Final Whisper (`HOME_INT`)
- **VO Anchor:** `"Mabilis kong hinila 'yung kumot..."` → `"Sabi ko naman sa'yo... sabay na tayong umuwi."` (~13s)
- **Camera:** Locked 3/4 Bed Profile (**ZERO camera shake**). Pos `(-0.85, 1.15, +2.05)`, Target `(+0.75, 0.72, +2.70)`, `FOV 36°`. Clearly frames BOTH `NARRATOR`'s wide terrified eyes over the blanket AND the **empty rear half of the mattress behind him**.
- **Blocking:**
  1. On `"Mabilis kong hinila 'yung kumot hanggang mata ko"`, turn `phone_floor_spot` OFF; `NARRATOR` switches to `BED_YANK_BLANKET` (wide eyes clearly visible above blanket rim; subtle shoulder micro-tremble only).
  2. On `"biglang lumubog 'yung bakanteng side ng kama"`, animate **`morphTargetInfluences['mattress_sink']` `0.0 → 1.0`** over `2.4s` (ease-in-out) so the empty back half of the mattress visibly sinks under unseen weight.
  3. On `"Sobrang lamig ng hangin"` through the final whisper, drift `cold_breath_sprites` (2–3 soft cold-blue 2D billboards) slowly past the back of his ear and cheek.
  4. Hold `0.8s` after `"umuwi."` → **hard cut to pure black `#000000`**.
- **Lip-Sync:** Strictly `MOUTH_CLOSED` on `NARRATOR` throughout (final whisper is off-screen).
- **Audio:**
  - **Hard-cut** `Gathering Darkness` AND muffled `thunder-rain.flac` to `0` right on `YANK_BLANKET`.
  - Smoothly dip `room-tone` to **`-38 dB`** (never dead digital zero—prevents speaker pop).
  - Trigger `Blanket Movement 6` (`-11 dB`) → `Bed creak.wav` (`-10 dB`, synced to morph) → `Monster Breathing` (`15%` gain / `-22 dB`, `250 Hz` HPF) underneath bone-dry, center-panned final whisper (`0%` reverb).

---

## 6. COMPLETE AUDIO MIX MATRIX & ASSET MANIFEST

*Target Master Loudness: `-14 LUFS` integrated, `-1.0 dBTP` true peak. Dialogue VO sits at `-6 dB` peak (clear center mono).*

### A. Background Music (Incompetech — CC BY Attribution Required)
| Shot Range | Track | URL | Mix Level & Notes |
| :--- | :--- | :--- | :--- |
| **S5 – S8** | Classic Horror 1 (Kevin MacLeod) | `https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100471&Search=Search` | `-24 dB`, duck `-3 dB` under footsteps/creaks. |
| **S9** | Gathering Darkness (Kevin MacLeod) | `https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100849&Search=Search` | Ramp `-18 dB → -14 dB`; **HARD CUT to silence** at S10 start. |

### B. Sound Effects Cue Sheet (Verify Commercial License Before Final Export)
*Commercial Gate: Check badge on all 7 `[CHECK]` Freesound entries. If any file is `CC BY-NC`, swap automatically to a `CC0` / `CC BY` equivalent and log the swap.*

| Shot | Cue | File / URL | License | Mix / Filter / Pan |
| :--- | :--- | :--- | :--- | :--- |
| **S1–S9** | Night rain bed | `https://freesound.org/people/dmcmeans/sounds/384980/` (`thunder-rain.flac`) | CC0 | S1–S3: `-16 dB` full. S4–S9: **`800 Hz` LPF, `-26 dB`**. S10: **HARD CUT**. |
| **S2** | Wet shoes squeak | `https://freesound.org/people/jodybruchon/sounds/433882/` | [CHECK] | Slice 2 short steps, `-18 dB`. |
| **S2** | Jacket sleeve grab | `https://freesound.org/people/xkeril/sounds/788342/` | CC0 | Short rustle slice, `-14 dB`. |
| **S3 & S8** | Lightning thunder | `https://freesound.org/people/moto_harmony/sounds/200990/` | [CHECK] | Sync peak to 2-frame flash. S3: `-8 dB`; S8: `-12 dB`, trim tail. |
| **S3** | Tricycle departing | `https://freesound.org/people/clif_creates/sounds/251965/` | CC0 | `-14 dB`, fade out + LPF sweep. |
| **S4 & S5** | Bedside lamp click | `https://freesound.org/people/HunteR4708/sounds/256840/` | CC0 | Trigger **twice** (S4 ON, S5 OFF), `-14 dB`. |
| **S4–S10** | Bedroom room tone | `https://freesound.org/s/771166/` (`klankbeeld`) | CC BY | S4–S9: `-30 dB`. S10: smoothly dip to **`-38 dB`**. |
| **S5** | Toss wet jacket | `https://freesound.org/people/jacobzeier/sounds/163164/` | CC0 | `-15 dB` synced to `laundry_basket_slot`. |
| **S5** | Door shut + latch | `https://freesound.org/people/MadMaxSFX/` (`Wood Door Close with Metal Latch 01`) | [CHECK] | `-12 dB` synced to door hitting `0°`. |
| **S6** | Dragging slippers | `https://freesound.org/people/SpliceSound/sounds/369887/` | [CHECK] | `-14 dB`, automated pan **L 60% → Center 0%**, hard stop at door. |
| **S7** | Phone typing + pop | `https://freesound.org/people/halimturk/sounds/392634/` + `https://freesound.org/people/Qvantor/sounds/879792/` | CC BY / [CHECK] | Typing ~2s (`-18 dB`) → pop (`-16 dB`) on `"Delivered"`. |
| **S8** | Doorknob turning | `https://freesound.org/people/SpliceSound/sounds/218320/` | CC0 | `-12 dB` synced to `spin_axis: Z`. |
| **S8** | Door creaking open | `https://freesound.org/people/SFXAFRIK/sounds/583119/` | [CHECK] | Pitch `-2` semitones, `-11 dB`, synced to `0° → 52°`. |
| **S9** | Wet bare footsteps | `https://freesound.org/people/SpliceSound/sounds/338106/` | CC0 | Slice 5 isolated steps (`-12 dB → -8 dB`) synced 1-to-1 with `foot_01..05`. |
| **S10** | Yank blanket | `https://freesound.org/people/OwlStorm/sounds/320144/` | CC0 | `-11 dB` synced to `YANK_BLANKET`. |
| **S10** | Mattress sinking | `https://freesound.org/people/MootMcnoodles/sounds/444389/` | [CHECK] | `-10 dB` synced to `mattress_sink` morph. |
| **S10** | Cold breath behind | `https://freesound.org/people/DontCallMeTwinky/sounds/877940/` | [CHECK] | `-22 dB` (`15%` vol), `250 Hz` HPF, center channel under dry whisper. |

---

## 7. GATE-1 VISUAL SIGN-OFF & AUTOMATED LINTER (STOP BEFORE FULL RENDER)

Pause pipeline execution before encoding the full `1080x1920` MP4 and deliver:

1. **Interactive Inspector & Geometry Verification:**
   - Confirm both `WAKE_EXT` and `HOME_INT` pass free-walk (`WASD` + `E` door toggle) with Collider/Axes overlay showing zero wall clipping, zero interior rain leakage, and full `+Z` clearance for `door_leaf` (`0° → 75°`) past `laundry_basket_slot` and `bed_root`.
2. **6 Gate-1 1K Look Stills (`540x960` or `1080x1920` PNG) with Subtitle Safe-Zone Overlay Toggle:**
   - **Still 1 (`S1`):** *Lamay* covered tiled porch, wreath foreground, exterior-only rain, curb tricycle headlights.
   - **Still 2 (`S5`):** Bedroom + open doorway looking into dark hallway with `laundry_basket_slot` clearly visible before door latch.
   - **Still 3 (`S6`):** Moonlit indigo bedroom + readable `0.65m` warm amber `under_door_spill` and centered `door_shadow_slide` — **must read clearly at 30% mobile screen brightness and sit above `y = 76%` subtitle zone.**
   - **Still 4 (`S7`):** Smartphone blue `PointLight` face bounce + upper-third `"Delivered"` chat UI (confirm zero seen icon, zero reply, zero collision with face or captions).
   - **Still 5 (`S9`):** Downward phone `SpotLight` hitting matte floor with glossy `0.12` wet barefoot decals (`foot_01..05`) visibly catching specular light.
   - **Still 6 (`S10`):** 3/4 bed profile showing `NARRATOR` wide eyes visible above foreground blanket (zero z-fighting/clipping) + visibly depressed rear mattress morph + soft cold-blue billboard breath sprites.
3. **Pre-Flight Telemetry Report (`gate1_report.json`):**
   - `timeline_beats.json` alignment confirmation (exact durations of S1–S10 derived from MP3).
   - VRAM telemetry: peak `< 2.0 GB` on GTX 1050, confirming Lot A `.dispose()` + `envMap` + `renderLists.dispose()` executed cleanly before Lot B mount.
   - Lip-sync audit: `0` frames of mouth animation during `NARRATOR_VO` or `GHOST_WHISPER`.
   - License audit: confirmation of zero `CC BY-NC` assets and compiled attribution block for caption.