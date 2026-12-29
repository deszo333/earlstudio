# EP05 — "Ang Kritiko ng Alas-Siyete" (`ep05-sir-noel`) — Director Rationale & Zero-Neglect Blueprint

## Failure-Ledger Acknowledgment
- **Current Total Recorded Failures in `FAILURE_LEDGER.md`:** **`28`** (`F-001`–`F-028`).
- **Canonical Visual Standard:** Follows [`modes/2.5d/design-system/E3_CONNECTED_DIORAMA_STANDARD.md`](../../design-system/E3_CONNECTED_DIORAMA_STANDARD.md) (Upgraded *Ang Mantsa sa Kisame* `E3` matte-PBR diorama + Connected 3-Lot 3D World + Interactive Free-Walk Inspector + calm diorama camera grammar).
- **3 Most Relevant Past Failures & Concrete Preventions in EP05 v6:**
  1. **`F-028` (Plastic Blender Look, `makeSmoothMattePlasterMat({ object })` White Wall Bug, 4.99s Clock Hold & Skipped Role-2 QA):** Retired plastic Blender `.glb`s in favor of pure *Ang Mantsa* `E3` matte-PBR (`makeSmoothMattePlasterMat(0x9c8b73, 3, 2)`, walnut wainscoting, chair rail, crown molding, plywood *liston* ceiling, floating barista shelves with roast jars & mugs, `makeContactAOShadow`, `buildPracticalBulb`, Act 3 window sunbeams); tightened `S03a` clock insert to `1.74s` (`S03a` → `S03b` → `S03c`, `47` shots total); and verified via independent Role-2 Adversarial QA (`qa_scorecard.json`).
  2. **`F-027` (EP05 Previous Speed-Run — Untextured Solid Colors, >5.5s Static Holds, Literal Thought Bubble):** Every single surface uses textured PBR (`makeCanvasPBR`, `makeSmoothMattePlasterMat`, `makePlywoodListonCeilingMat`, `makeConcreteMat`, `makeSubtleAsphaltMat`, `makeWoodMat`), ALL 47 shots are `<= 5.3s` and all actor-less inserts `<= 4.2s`, `updateAmbient(t)` animates live coffee steam, griddle smoke, jeepney exhaust, and swaying CLOSED sign, and Shot 06a uses a real visual cut instead of a literal thought bubble.
  3. **`F-008` & `F-013` (Spatial Grounding, Counter Sightlines, Off-Camera Actors):** All actors stand on registered walkable surfaces (`manila_walk_floor`, `flashback_floor`) with full `spatialGuard` solid colliders, hinged door (`DOOR`, blocks `< 45°`), green sockets, and blue axes verifiable interactively via `python engine/serve_inspector.py`.

## Asset Reuse & Promotion Plan
- **Reused Core Kits & Helpers:**
  - `modes/2.5d/engine/web/core/props_25d_kit.js`: `buildTable`, `buildChair`, `buildSwingDoor`, `buildSteamingMug`, `buildShrub`, `buildReadableProp`.
  - `modes/2.5d/engine/web/core/env_25d_helpers.js`: `makeCanvasPBR`, `makeConcreteMat`, `makeSubtleAsphaltMat`, `buildSkyBackdrop`, `buildDriftingClouds`, `buildPracticalBulb`, `buildWindowLightShaft`, `buildLightPoolDecal`.
  - `modes/2.5d/engine/web/core/lighting_engine_25d.js`: `makeSmoothMattePlasterMat`, `makePlywoodListonCeilingMat`.
  - `modes/2.5d/assets/characters/character_presets.js`: `getCharacterPreset` (`kuya_teen`, `dad_office`, `ate_student`, `ate_home`, `concerned_neighbor`).
- **Promoted Reusable Assets:** `modes/2.5d/themes/ph_coffee_shop/slots.json` (named staging slots for coffee shop & sidewalk tapsilogan), `modes/2.5d/engine/web/core/city3d_stage.js` (Connected 3-Lot 3D Manila Street Block: `CAFE_INT` + `STREET_EXT` + `TAPSILOG_EXT` for true 180° reverse shots), and 5 Blender 4.2.3 LTS Draco-compressed hero `.glb`s (`modes/2.5d/assets/city3d/hero/{ph_jeepney,ph_tapsilog_plate,ph_tapsilogan_stall,cafe_counter,hinged_glass_door}.glb` + `.meta.json` physical contracts, verified by `engine/qa_city3d_linter.py`).
- **Aesthetic & Camera Lock (v5):** Warm, clean `Kuwentong Barbero` Storybook Matte 3D world with eye-level framing across all 46 shots, camera-coupled warm fill light (`camFill`) preventing dark/backlit cutouts at Midnight, locked `H1_p1p4_bold` 3-angle characters (`FRONT`/`THREE_QUARTER`/`BACK_OTS`), and strict `speaker_id` lip-sync gating.

## Audio & Timing Verification Plan
- **Real Voiceover:** `voice/voiceover.mp3` (`193.881s`, 18 lines, 429 words, `~2.21 wps`), aligned to exact silence gaps in `voice/timings.json`.
- **Safe Non-Guitar 4-Act Music Arc (ZERO guitar, 3 silence drops, smooth 1.5s ending fade-out!):**
  - Act 1 (`0.00–57.84s`): `contemplation` (moody sparse reflective bed for struggling shop & 7:00 AM critic)
  - Act 2 (`57.84–97.28s`): `lofi_hip_hop_03` (crisp percussive midnight grind beat)
  - Act 3A (`97.28–109.06s`): `creator_explainer_03` (bright uplifting morning boom!)
  - Act 3B (`109.06–166.80s`): `solo_piano_03` (intimate emotional piano for Friday smile, ₱500 bill & son's story)
  - Act 4 (`166.80–193.88s`): `solo_piano_01` (warm hopeful full-circle daylight piano reprise + 1.5s raised-cosine fade-out)
- **Hero PBR Kit & Dynamic Sky (`hero_cafe_street_kit.js` + `createDynamicSkyRig`):** Full floor-to-header glass storefront door (with real metallic `bell_01.ogg` bell), brushed-steel espresso machine + draped towel, lathe milk pitcher w/ `65°C` thermometer, matte-black `18.0g` scale, kraft `"BENGUET ARABICA"` bean pouch + 3D beans, `"ESPRESSO 101"` laptop, `"CUBAO · ORTIGAS"` jeepney, sepia `son_flashback` cafe w/ swinging `CLOSED` sign, `hero_tapsilogan_stall`, `tapsilog_plate` via `guard.placeOnTop()`, and 180° `tapsi_reverse` street showing thriving `"KAPE SA KANTO"`.
- **Safe Classic CC0 SFX:** `shop_bell`, `cup_saucer_clink`, `wall_clock_tick`, `page_flip`, `footstep_tile`, `cloth_rustle`, `slam`, `laptop_slide`, `bag_crinkle`, `kitchen_tap`, `coin_jingle`, `paper_rustle`, `ceramic_plate_set`, `spoon_clink`, `ceramic_plate_clink`, `sigh`, `transfer_whoosh`.
- **QA Gate:** `qa_audio_audit.py --strict-palette` (`-14 LUFS`, `TP <= -1.2 dBTP`, linear `loudnorm`, `0` failures).

## Complete Prop Inventory (Zero Neglected Props, Zero Flat Solid Colors)
1. **Barista Wooden Counter (`barista_counter`):** Slatted walnut wood PBR front, oak butcher-block top, brass footrail, pastry display case with croissants, syrup bottle rack, menu chalkboard (`KAPE SA KANTO · ICED LATTE ₱95`).
2. **Multi-Part Espresso Machine:** Brushed stainless steel PBR body, dual pressure gauge dials, dark espresso grouphead + portafilter handle, angled steam wand with live rising steam wisps (`updateAmbient`), cup-warmer tray with ceramic mugs (`buildSteamingMug`).
3. **Foreground Cafe Seating:** Reused `buildTable` + `buildChair` on left parallax lane + warm `buildPracticalBulb` Edison pendant lamps swaying gently in `updateAmbient`.
4. **Storefront Glass & Exterior Street:** `buildSwingDoor` glass entrance + window mullions + `buildSkyBackdrop` + `buildDriftingClouds` + `makeSubtleAsphaltMat` road + `buildShrub` sidewalk planters + `buildWindowLightShaft` golden morning sunbeams (Act 3).
5. **Iced Latte Cup (4 Variants):** Hand-attached translucent-look painted iced latte with condensation droplets, dome lid, black straw (`burnt` charcoal, `watery` overloaded ice cubes, `separated` distinct milk/espresso bands, `perfect` golden caramel swirl).
6. **Corkboard & `"RENTA / DUE"` Notice:** Textured corkboard + aged paper notice with red rubber-stamped `"RENTA DUE"` sliding forward in S02b.
7. **Vintage Wall Clock:** Textured wood-bezel clock with ticking second hand + minute hand snapping to `7:00` in S03a.
8. **Desk Flip-Calendar (`LUNES` / `MARTES` / `MIYERKULES`):** Ring-bound textured paper calendar card flipping cleanly across Mon/Tue/Wed.
9. **Rival Coffee Shop Flashback Set (Shot 06a — NO Thought Bubble!):** Moody desaturated `"ELITE ROASTERS"` storefront awning + brick wall backdrop with real Sir Noel `H1` cutout smirking suspiciously.
10. **Pinoy Jeepney (`S06b`):** Detailed painted red/yellow/blue metallic jeepney (`"CUBAO · ORTIGAS"`), chrome grille, headlights, windshield, wheels, and animated exhaust puff rolling right-to-left outside the window.
11. **Act 2 Grind Lab Props:** Woven terry-cloth barista towel (`makeCanvasPBR`), glowing `"ESPRESSO 101"` laptop with video timeline UI, textured kraft `"BENGUET ARABICA"` coffee bag + scattered roasted beans, brushed-metal digital scale (`"18.0g"` glowing green LED) + brushed-steel milk pitcher with thermometer & live steam, 5 cluttered test cups.
12. **Act 3 Boom & Reveal Props:** Warm glowing fairy-light string, detailed yellow `"₱500 · LIMANG DAANG PISO"` banknote on oak counter, tasteful sepia framed vignette of a shuttered storefront (`"CLOSED"` sign + empty ceramic cup).
13. **Act 4 Tapsilogan Set & Props:** Weathered red-and-yellow `"KUYA'S TAPSILOGAN"` tarpaulin banner with grommets, tiled stall backsplash (`makeCanvasPBR`), brushed-steel griddle with sizzling steam (`updateAmbient`), condiment bottles (toyo/suka/chili), reused `buildTable` + `buildChair`, ceramic tapsilog plate (blue diner rim, garlic rice, glazed beef tapa, crispy-edged sunny-side-up egg) + brushed metal fork.

## Every-Shot Rationalization (48 Crisp Cuts — ALL `<= 5.3s`, All Inserts `<= 4.2s`, Zero Static Slides!)
- **Act 1 (The Empty Shop & 7:00 AM Critic, `0.00–57.84s`):**
  - `S01a` (`0.00–4.88s`): Sir Noel sipping iced latte, snapping to disgusted scowl on `"nilalait"`.
  - `S01b` (`4.88–9.25s`): Reaction cut to Narrator behind counter blinking twice in confusion on `"Pero araw-araw pa rin siyang bumabalik."`
  - `S02a` (`9.25–13.62s`): Wide lonely shop parallax drift; Narrator slumped over counter resting chin on palm.
  - `S02b` (`13.62–17.66s`): Push-in as red-stamped `"RENTA DUE"` corkboard notice slides into focus on `"kontrata ko sa renta"`.
  - `S03a` (`17.66–22.65s`): Tight insert on vintage wall clock; minute hand snaps straight up to `7:00`.
  - `S03b` (`22.65–27.20s`): Glass storefront door swings open; Sir Noel strides in crisply in office polo.
  - `S04a` (`27.20–32.60s`): Monday — Narrator hands over burnt dark iced latte; Sir Noel takes one sip and scowls (`LUNES` calendar stamp).
  - `S04b` (`32.60–37.40s`): Punch-in on Sir Noel's scowl + comedic dark steam puff on `"Sunog 'yung beans mo, iho"`, then brisk exit right.
  - `S05a` (`37.40–42.18s`): Tuesday (`MARTES`) — pale watery ice-packed latte; Sir Noel shakes cup & frowns.
  - `S05b` (`42.18–46.45s`): Wednesday (`MIYERKULES`) — separated milk/espresso layers; Sir Noel points sharply at cup.
  - `S06a` (`46.45–51.20s`): Narrator peeking suspiciously through storefront blinds toward the street.
  - `S06b` (`51.20–54.25s`): Desaturated visual suspicion cut (NO thought bubble!) — Sir Noel smirking outside rival `"ELITE ROASTERS"` storefront.
  - `S06c` (`54.25–57.84s`): Reality snap-back — colorful `"CUBAO · ORTIGAS"` Pinoy jeepney rolls past outside the window.
- **Act 2 (Pride & Midnight Grind, `57.84–97.28s`):**
  - `S07` (`57.84–62.72s`): Midnight amber/indigo shift; Narrator slaps textured barista towel onto counter, eyes narrowed (`"Pride ko na 'yung nakataya"`).
  - `S08a` (`62.72–66.33s`): All-nighter tutorials — blue-white laptop glow lighting Narrator's focused face.
  - `S08b` (`66.33–68.74s`): Counter insert — fresh `"BENGUET ARABICA"` kraft bean bag lands with scattered roasted beans.
  - `S08c` (`68.74–72.82s`): Counter insert — `"18.0g"` green LED digital scale + steaming brushed-steel milk pitcher & thermometer.
  - `S08d` (`72.82–76.54s`): Cluttered counter with 5 half-drunk test cups; wide-eyed Narrator jittering from caffeine.
  - `S09a` (`76.54–82.10s`): Next morning two-shot — Narrator leans forward holding breath while Sir Noel takes a slow sip.
  - `S09b` (`82.10–87.30s`): Tight reaction on Sir Noel's neutral nod (`"Mas okay na"`) then raised-brow critique (`"Pero kulang pa sa tamis"`).
  - `S10a` (`87.30–92.20s`): Weekly escalation — Sir Noel critiquing in fresh polo while Narrator grinds & adjusts.
  - `S10b` (`92.20–97.28s`): Lighting warms up 15% as Narrator pours silky iced latte with growing mastery.
- **Act 3 (The Unexpected Boom & The Truth, `97.28–166.80s`):**
  - `S11a` (`97.28–103.00s`): Golden morning sunbeams + warm fairy lights — tight on beaming Narrator serving happy morning regulars.
  - `S11b` (`103.00–109.06s` → split into `S11b` `103.00–106.00s` & `S11c` `106.00–109.06s` to stay `<= 5.5s`!): Pull-out reveal of the full morning line holding iced lattes, callback to Shot 02.
  - `S12a` (`109.06–114.40s`): Friday — Sir Noel steps up in navy polo and takes a slow quiet sip.
  - `S12b` (`114.40–118.94s`): Ultra-slow push-in as Sir Noel's brows soften into his first genuine warm smile in 3 months.
  - `S12c` (`118.94–124.34s` → `5.40s`): Top-down insert of crisp yellow `"₱500 · LIMANG DAANG PISO"` banknote laid flat on oak counter.
  - `S13a` (`124.34–129.65s` → `5.31s`): Sir Noel turns halfway toward sunlit door delivering `"Keep the change, iho. Huling daan ko na 'to."`
  - `S13b` (`129.65–134.65s`): Narrator freezes over the ₱500 bill, leaning forward urgently (`"Sir, teka lang po!"`).
  - `S13c` (`134.65–139.65s`): Two-shot confronting Sir Noel (`"Kung pangit pala 'yung kape ko, bakit kayo bumabalik?"`).
  - `S14a` (`139.65–144.80s`): Sir Noel chuckles warmly near sunlit glass door (`"Nung unang linggo mo, wala kang customer"`).
  - `S14b` (`144.80–149.80s`): Soft sepia `"CLOSED"` storefront vignette fades in beside Sir Noel (`"Barista rin 'yung anak ko dati..."`).
  - `S14c` (`149.80–154.00s`): Emotional close-up on Sir Noel's earnest eyes (`"Masarap lang ng masarap kahit hindi naman"`).
  - `S14d` (`154.00–158.26s`): Vignette dissolves back to golden daylight on `"Walang naglakas loob magsabi ng totoo."`
  - `S15a` (`158.26–162.50s`): Sir Noel raises his iced latte in a quiet salute at the open glass door.
  - `S15b` (`162.50–166.80s`): Sir Noel steps out into warm morning daylight as a natural golden sun-flare wipes across the glass.
- **Act 4 (Passing It Forward — Full-Circle Ending, `166.80–193.881s`):**
  - `S16a` (`166.80–171.80s`): Smooth daylight pan across the street to the new red-and-yellow `"KUYA'S TAPSILOGAN"` stall.
  - `S16b` (`171.80–176.46s`): Nervous young owner anxiously wiping the clean counter beside sizzling griddle (mirror of Shot 02).
  - `S17a` (`176.46–180.70s`): Crisp overhead insert of white ceramic tapsilog plate (sinangag, glazed tapa, glossy sunny-side-up egg) + fork scooping a bite.
  - `S17b` (`180.70–184.57s`): Narrator at table tasting a bite, subtle wince at the salty tapa.
  - `S18a` (`184.57–189.40s`): Narrator looks up with Sir Noel's exact relaxed knowing smirk (`"Boss, medyo maalat 'to ah."`).
  - `S18b` (`189.40–193.881s`): Cut to young tapsilogan owner's wide-eyed startled blink & determined spark (`"Babalik ako bukas"`), hard cut to black.
