# DIRECTOR RATIONALE — EP06: `'Yung Hindi Nag-Pagpag`

## 0. Studio Governance & Pre-Flight Acknowledgments
- **Failure Ledger Verified:** Reviewed `FAILURE_LEDGER.md` (**Total Recorded Failures: 28**, through `F-028` — `makeSmoothMattePlasterMat(hexNum, rx, ry)` numeric-hex requirement, zero plain solid sky, zero untextured solid materials, strict word-aligned lip-sync, clean plain video without `#part-pill`).
- **Standard Architecture Acknowledged:** Built strictly to **`modes/2.5d/design-system/E3_CONNECTED_DIORAMA_STANDARD.md`** (Upgraded *Ang Mantsa sa Kisame* matte-PBR connected 3D diorama + Interactive 3D Free-Walk Inspector + Role-2 `visual-inspector` Grade A verification against `PRODUCTION_SPEC.md`).

## 1. Story Premise & Atmospheric Direction
A tired young Filipino skips the *pagpag* ritual after leaving a late-night *lamay* (wake) in the rain. Something follows him home into his dark bedroom — first as the suffocating scent of melted candle wax and old funeral flowers, then as dragging slippers stopping outside his door, an unseen presence turning the brass doorknob and leaving wet bare footprints across his floor, and finally sinking the empty half of his bed behind him to whisper in his ear.

## 2. Two-Lot Connected 3D Diorama Architecture (`E3` Matte-PBR + `H1_p1p4_bold`)
- **Lot A — `WAKE_EXT` (`S01`–`S03`):** Covered *lamay* tiled porch (`roughness: 0.35`), wooden easel funeral wreath (`PAALAM LOLO`) in foreground left, flickering overhead cold fluorescent tube, rusted iron gate, exterior-only angled 3D rain (`z <= -1.75`, zero interior leakage), wet asphalt barrio street (`roughness: 0.22`), across-street barrio houses & Meralco amber streetlamp, articulated Philippine sidecar tricycle (`spin_axis: Z` wheels + halogen headlight cone), and a 360° painted stormy night sky dome with clouds, stars, and pale haloed moon.
- **Lot B — `HOME_INT` (`S04`–`S10`):** Continuous dark hallway/sala (`laundry_basket_slot` + far amber plug-in nightlight) connected through a real hinged wooden bedroom door (`hinge_axis: Y` inward `+Z`, Z-spin brass doorknob, `0.02m` undercut gap) to a moonlit indigo bedroom (slatted glass jalousie window, `0.65m` warm amber under-door floor spill + dragging slipper shadow, practical bedside lamp, 3/4 deformable sinking mattress bed + foreground yankable blanket, 5 glossy wet barefoot decals, candle mist wisps, and cold breath vapor sprites).

## 3. Complete Prop Inventory (Zero-Neglect Law)
1. **Hero Props (`WAKE_EXT`):**
   - `lamay_funeral_wreath`: Wooden tripod easel, woven foliage ring, 18 cream/yellow chrysanthemums, `"PAALAM LOLO"` satin ribbon sash, contact AO.
   - `tricycle_ph`: Stylized Philippine sidecar tricycle (painted body stripe, canopy roof, windshield, handlebars, 3 `spin_axis: Z` wheels, driver + S3 passenger silhouettes, halogen headlight + additive cone mesh).
   - `porch_fluorescent_tube`: Ceiling aluminum housing + flickering `#cbe6ff` tube + practical `PointLight`.
   - `rusted_iron_gate` & concrete pillars + across-street barrio houses, Meralco pole, amber streetlamp, catenary power lines, exterior-only `rain_system` (220 streaks).
2. **Hero Props (`HOME_INT`):**
   - `bedroom_door_pivot` / `door_leaf` + `door_knob`: 4-panel recessed walnut wood door (`hinge_axis: Y`, inward `+Z` swing, `0.02m` undercut) + articulated brass doorknob (`spin_axis: Z`, `0° → 45°`).
   - `laundry_basket_slot`: Woven plastic *labahan* hamper in dark hallway + tossed damp navy jacket & wet sneakers bundle (`t >= 72.10s`).
   - `floorWetBundle` & `carried_wet_jacket_bundle`: Damp jacket & sneakers on bedroom floor edge (`S04`–early `S05`), transferred into hands and tossed into basket.
   - `bed_root` (`deformable_mattress` + `foreground_blanket` + 2 pillows): Real-time vertex-deforming mattress (`mattress_sink`: `-0.135m` rear-right depression + crease shadow) + yankable foreground plaid blanket (`yankU` up to nose bridge with eyes clear).
   - `nightstand` & practical `bedsideLampLight`: Wooden nightstand + emissive lampshade (ON `S04`, OFF `S05`).
   - `hallNightlight`: Far hallway amber plug-in nightlight + additive halo.
   - `under_door_spill` + `door_shadow_slide`: `0.65m` warm amber floor spill + dragging dark slipper shadow stopping dead at center (`S06`).
   - `hero_smartphone` + `ep06-chat-overlay`: Hand-held glowing smartphone + S7 upper-third `Bahay GC` dark-mode chat card (`"Delivered"`, zero Seen) + S9 downward flashlight `SpotLight`.
   - `foot_01`..`foot_05`: 5 glossy (`roughness: 0.12`) anatomical wet barefoot prints with specular water rims stepping sequentially toward bed (`S09`).
   - `smell_wisps` (`S05`) & `cold_breath_sprites` (`S10`): Matte candle-wax mist planes and cold-blue breath billboards behind narrator's ear.
3. **Secondary Set Dressing:** Moonlit multi-slat Filipino glass jalousie window + moonlight shaft, plywood *liston* ceiling, baseboards, bedroom wall shelf with textured books, hallway framed portrait, 360° painted stormy night sky dome + drifting clouds.

## 4. Calm Diorama Camera Grammar, Lip-Sync & Horror Soundscape
- All 10 narrative shots (`S01`–`S10`) hold locked tripod or `<= 2%` slow linear drift (subdivided seamlessly into `<= 4.8s` continuous sub-beats with identical framing for granular QA coverage & 8-worker Colab load balancing — zero rapid camera cuts, zero whip-pans, zero camera shake).
- Strict `lip_sync_gate`: mouths locked shut during `NARRATOR_VO` and off-screen `GHOST_WHISPER`, animating ONLY on exact quoted dialogue timestamps for `COUSIN` (`S02`, `S03`) and `NARRATOR` (`S02`).
- Audio (`qa_audio_audit.py --strict-palette` PASS): Zero-music outdoor/indoor rain (`S01`–`S04`) → `horror_drone_01` (`S05`–`S08`) → `dungeon_03` (`S09`) → hard silence drop (`S10`) with 38 anchor-synced CC0 SFX cues.
