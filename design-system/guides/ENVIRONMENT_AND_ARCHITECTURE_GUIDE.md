# Earl Studio — Environment & Architecture Masterpiece Guide

> **Status:** **LOCKED (`DP-015`)** — Applies to **every** interior room, porch, street, city skyline, vehicle exterior, and story prop.
> **Core Rule:** **No background element is throwaway. Zero plain solid colors. Every set is architecturally complete AND visibly alive.**

---

## 1. Architectural Shell Checklist (ALL Interior Sets)

Every interior room built in `engine/web/environments/` MUST contain a complete structural shell — **even elements only partially visible or revealed on camera pans**:

- **Floors:** Textured planks, ceramic/terrazzo/mall tiles, concrete slabs, or carpet tiles with visible grout/seams, subtle wear/scuffs, and woven rugs with borders/fringe where story-appropriate.
- **Walls:** Textured stucco/plaster (`makePlasterMat`) with subtle grime/AO variation, **wainscoting** (vertical beaded panels where residential), **baseboards / skirting**, **crown molding / cornice**, **electrical outlets & light switches**, **cable raceways** (office), and **framed art / calendars / diplomas / notices / posters** (never raw clipart `MeshBasicMaterial` blocks).
- **Mandatory Ceilings (Zero Open Tops):** **Every** interior set (`house_interior`, `office_workplace`, `study_dining`, `pawnshop`, `mall_store`, plus any future set) **MUST** have a visible textured ceiling mesh (`setHasCeiling === true` in `window.__qaInspectScene()`):
  - Residential: plaster ceiling + timber beams + cornice + pendant canopy or ceiling fan.
  - Office: `2×2` acoustic tile grid (`makeAcousticCeilingMat`) + T-bar channels + recessed troffer diffusers + AC vents + sprinklers.
  - Commercial/Retail (`pawnshop`, `mall_store`): track lighting rails, recessed cans, AC diffusers, fluorescent tubes, hanging promo pennants/bunting.

---

## 2. Openings, Exterior Depth & Grounding Rules

- **Windows (Never Flat Blue/Yellow Rectangles):**
  - Framed sill, apron, side jambs, **multi-mullions**, security grilles/jalousies (Filipino residential/pawnshop), blinds or **pleated curtain rod + animated curtains**.
  - Behind the glass: **real exterior depth** — night sky gradient, distant silhouettes/skyline with lit windows/beacons, or dark neighborhood shapes (never a flat untextured rectangle with 4 dots).
- **Doors (Never Solid Slabs or Flat Yellow Doorways):**
  - Recessed **paneled door** with stiles, casing/frame, **3 hinges**, knob/deadbolt/lock plate, and threshold.
  - Open doorways MUST show a **recessed interior hallway or exterior depth** behind them — never a flat `MeshBasicMaterial` yellow square!
  - Doors that open/close/slam MUST be mounted on a **hinge pivot (`doorPivot`)** and returned from the builder so episodes animate them smoothly.
- **Grounded Props & Zero Geometry Collisions:**
  - **Zero floating props.** Dining chairs **MUST have legs + cross-braces** touching the floor. Cabinets need doors/handles/knobs/backsplash. Shelves need distinct multi-part items (guitars with soundholes/strings/frets/pegs, boxed gadgets, labeled trays, garment racks with casters/hangers/collars/price tags).
  - **Porches MUST have actual iron railings**, column base/cap molding, corrugated GI roof ribs with fascia/gutter/downspout, and realistic Filipino facade details (house number plate, Meralco-style electric meter/conduit, mailbox, doormat, *tsinelas*, metal lantern cage, open iron gate).
  - **Lot/Street Collision Lock:** Exterior yards & porches (`buildHouseFrontPorch`) MUST sit behind `z = -5.0`, meeting the sidewalk cleanly at `z = -5.2..-4.8` so they **never swallow or collide with** the `detailed_city_kit` asphalt road!
- **Filipino & Genre-Authentic Signage / Storytelling Clutter:**
  - Readable high-contrast canvas signs (`makeSignTex`), e.g. `"SANGLAAN"`, `"NO ID NO TRANSACTION"`, `"GOLD RATES TODAY"`, `"PAYDAY SALE"`, `"TUITION ₱ DUE TODAY"`, BSP notices, calendars, receipts, sticky notes with scribbled lines, mugs with handles/coasters/coffee surface, keyboards with individual keycap grids, laptops with trackpads/screen UI.
  - *Keep key storytelling props clear of the `73%` subtitle safe band!*

---

## 3. Procedural PBR Canvas Texture Rules (`engine/web/core/pbr_textures.js`)

- **Zero Solid-Color Mandate:** Every non-character, non-emissive-LED mesh uses a textured `MeshStandardMaterial` produced by `engine/web/core/pbr_textures.js`.
- **Required maps:** `map` (SRGBColorSpace) + `bumpMap` (linear) + `roughnessMap` (linear), `anisotropy = 4`, `RepeatWrapping` scaled to world dimensions.
- **Caching:** Texture factories **MUST return cached singletons** — never regenerate `CanvasTexture` per mesh or per frame.
- **Standard Factory Inventory:**
  - Structural: `makePlasterMat`, `makeWoodMat`, `makeTileFloorMat`, `makeConcreteMat`, `makeCorrugatedMat`, `makeBrickMat`, `makeAsphaltMat`, `makeAcousticCeilingMat`, `makeMetalMat`, `makeGlassMat`, `makeFoliageMat`.
  - Soft Goods: `makeFabricMat`, `makeRugMat`.
  - Decals & Screens: `makeClockFaceTex`, `makeFramedArtTex`, `makeSignTex`, `makePaperPrintTex`, `makePhoneScreenTex`, `makeLaptopScreenTex`, `makeKeyboardTex`, `makeShoppingBagTex`, `makeSkyDomeTex`, `makeCityMonitorTex`.
- **Roughness Harmony With Matte `r6_v4` Characters:**
  - Walls, plaster, wood, fabric, concrete, brick: **`0.72–0.96`** (stylized tactile matte, never greasy).
  - Controlled selective sheen: mall terrazzo tile, wet asphalt puddles, glass panes, metallic hardware: **`0.35–0.75`**.
- **Allowed Tiny Emissive Solid Exception:** Genuine small LEDs, bulbs, filaments, beacons, or sparks (max dimension `<= 0.18`), or full sky domes/glass shaders, explicitly flagged `userData.allowEmissiveSolid = true`.

---

## 4. Shadows & Lighting Integration

- Call **`enableSetShadows(root)`** on every constructed environment set so solid architectural meshes and props properly set `castShadow` and `receiveShadow` (skipping thin transparent glass/motes/sky domes).
- Key shadow map: **`2048×2048`**, frustum tightly fitted per active set (`±10` interior, `±18` street), `bias = -0.0004`, `normalBias = 0.025`.
- Keep active dynamic `PointLight` count modest (`<= 6–8` per visible set) for smooth SwiftShader & Colab L4 rendering.
- Use a lightweight **`PMREMGenerator`** procedural environment map (`scene.environment`, low intensity `0.25–0.40`) for grounded ambient bounce without turning matte `r6_v4` characters glossy.

---

## 5. Mandatory Living Ambient Motion (`group.userData.updateAmbient`)

Every environment builder MUST attach **`group.userData.updateAmbient = (t, rawU, ctx) => { ... }`** and drive visible, deterministic (`t`-only) background life on **every** frame:

| Set | Mandatory Minimum Living Motion |
| :--- | :--- |
| **`house_interior`** | Ticking clock hands (sweeping second hand), gently swaying sheer curtains, subtle warm lamp filament pulse, rising mug steam curls, swaying potted plant leaves, soft fluctuating TV glow bounce. |
| **`office_workplace`** | Ticking overtime clock, subtle 1-panel fluorescent hum flicker, animated scrolling monitor/dashboard canvas texture + blinking cursor, blinking distant skyscraper beacons + headlight streaks behind blinds, rising water-cooler bubbles, subtle paper flutter. |
| **`study_dining`** | Visible **spinning & oscillating** stand fan (`fanHead.rotation.y` sweep) inside camera frame, rising rice cooker steam, subtle pendant lamp sway & warm pool shimmer, gentle window curtain breeze. |
| **`pawnshop`** | Blinking red CCTV recording LED, subtle fluorescent hum pulse on `"SANGLAAN"` sign, slowly pulsing laptop cursor/screen glow, drifting light-beam dust motes, gentle overhead fan rotation. |
| **`mall_store`** | Gently swaying garments on racks & overhead sale pennants/bunting, soft shimmer sweep across `"PAYDAY SALE"` lightbox, drifting bright bokeh specks, subtle promo screen scroll. |
| **`house_porch`** | Circling night moths orbiting porch lantern, subtle drizzle streaks + expanding puddle ripples on wet asphalt, swaying potted plants, pulsing warm doorway light spill, drifting night mist/clouds. |
| **`street_night` / `detailed_city_kit`** | Procedural sky dome with twinkling stars & drifting clouds, blinking red skyscraper aviation beacons, **passing distant vehicle headlight/taillight streaks**, swaying trees, subtle streetlight flicker/moths, wet puddle ripple rings. |

*Any future set created for a new episode inherits this exact contract — `qa_env_audit.py` verifies `motionFingerprint` actually changes between `t` and `t + 0.35`!*
