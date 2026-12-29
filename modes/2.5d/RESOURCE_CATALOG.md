# Earl Studio 2.5D — Master Resource Catalog (Auto-Generated)

> **DO NOT EDIT BY HAND.** Regenerate after adding/promoting any asset via `python engine/generate_catalog.py`.
> **Context-Window Safe Tiered Index:** Scan this compact map first, then open only the `USAGE.md` you need — or query via `python engine/query_catalog.py --kind <prop|theme|character|recipe|pose|audio> --search <term>`.
> **Style Locks:** People `H1_p1p4_bold` × Environment `E3_cinematic_mood_25d` × Subtitles `earl_bold_gold_pop`.

**Inventory:** `3` Themes · `57` Cross-Theme Props · `14` Character Presets · `12` Hairstyles · `14` Outfits · `41` Poses · `7` Hand Shapes · `6` Lighting Presets · `6` Staging Recipes · `19/17/88` CC0 Music/Amb/SFX.

## 1. Reusable Theme Packs (`modes/2.5d/themes/`)
Load via `import { loadThemePack } from '../../../themes/_schema/theme_loader.js';` | Scaffold new: `python engine/scaffold_asset.py theme --id <id> --label "<Label>"`

| Theme ID | Label | Default Lighting | Architecture & Props Exports | Usage Guide |
| :--- | :--- | :--- | :--- | :--- |
| `ph_barrio_dusk` | PH Rural Barrio / Province Dusk | `dusk_amber_indigo` | `buildBambooFence, buildBarrioGround, buildBarrioHouse, buildBarrioInterior, buildBarrioLampPost, buildClayBangaPot, buildWoodenBangko` | [`USAGE.md`](./themes/ph_barrio_dusk/USAGE.md) |
| `ph_coffee_shop` | ph_coffee_shop | `` | `` | [`USAGE.md`](./themes/ph_coffee_shop/USAGE.md) |
| `ph_suburban_home` | PH Suburban Concrete Subdivision Home | `dusk_amber_indigo` | `buildSuburbanFence, buildSuburbanHouse, buildSuburbanInterior, buildSuburbanYard, buildMailbox, buildMovingBox, buildPottedPlant` | [`USAGE.md`](./themes/ph_suburban_home/USAGE.md) |

## 2. Cross-Theme Props Kit (`modes/2.5d/engine/web/core/props_25d_kit.js`)
Full parameters & copy-paste snippets: [`PROPS_USAGE.md`](./engine/web/core/PROPS_USAGE.md)

`buildBed`, `buildBiscuitTin`, `buildBuzzingFlies`, `buildCeilingCrackPovFrame`, `buildCeilingFan`, `buildCeilingHatch`, `buildCeilingWithPortal`, `buildChair`, `buildCurledPaperSheet`, `buildDarkDripDrop`, `buildDetailedWindow`, `buildEmptyWallNailMark`, `buildFence`, `buildFlashlight`, `buildFloorEntryHatch`, `buildForSaleSign`, `buildFramedPortrait`, `buildGarageShelf`, `buildGardenHose`, `buildGateMailbox`, `buildGiftBag`, `buildHousePlaque`, `buildInsertHand`, `buildInsulationRoll`, `buildJalousieWindow`, `buildKeyProp`, `buildLit2DHeroCard`, `buildMailbox`, `buildMetalSlideBolt`, `buildMissingCurtainWindow`, `buildMovingBox`, `buildPaperStack`, `buildPitchedAtticTrusses`, `buildPowerDrill`, `buildReadableProp`, `buildReturnToSenderBox`, `buildRoastChickenPlatter`, `buildRollUpGarageDoor`, `buildSandwichPlate`, `buildShrub`, `buildSketchSheet`, `buildSpreadingCeilingStain`, `buildStairs`, `buildStairwellModule`, `buildSteamingMug`, `buildStepLadder`, `buildSwingDoor`, `buildTable`, `buildTornBreadBag`, `buildTravelDuffelBag`, `buildUtilityBills`, `buildUtilityCutter`, `buildWateringCan`, `buildWindowActorFrame`, `buildWrappedGift`, `buildWroughtIronGate`, `makeYardPhotoBackdrop`

## 3. Character Presets & Cutout Rig (`modes/2.5d/assets/characters/`)
Load via `buildCharacterPreset(id, overrides)` | Full table & copy-paste: [`characters/USAGE.md`](./assets/characters/USAGE.md) | Scaffold new: `python engine/scaffold_asset.py character ...`

| Preset ID | Gender / Age | Hair | Outfit | Label |
| :--- | :--- | :--- | :--- | :--- |
| `ate_home` | female / adult | `messy_pusod` | `apron_home` | Ate at Home (Messy Pusod & Apron) |
| `ate_student` | female / adult | `high_ponytail` | `school_uniform` | Pinay Student (Uniform & High Ponytail) |
| `boy_kid` | male / child | `boy_crop` | `sando_shorts` | Young Filipino Boy (Sando & Shorts) |
| `concerned_neighbor` | male / adult | `barbers_part` | `street_hoodie` | Concerned Adult Neighbor (Hoodie) |
| `dad_office` | male / adult | `barbers_part` | `office_polo` | Working Filipino Dad (Office Polo) |
| `elder_neighbor` | male / elder | `tatay_short` | `pambahay_tee` | Quiet Elder Neighbor (Mang Brian Archetype) |
| `girl_kid` | female / child | `long_wavy` | `floral_daster` | Young Filipino Girl (Long Wavy, Daster) |
| `girl_pigtails` | female / child | `bata_bangs` | `sando_shorts` | Playful Little Girl (Red-Tie Pigtails) |
| `hunter_barrio` | male / adult | `curly_kulot` | `hunter_coat` | Barrio Hunter / Watchman (Coat & Kulot) |
| `kuya_teen` | male / adult | `teen_fade` | `street_hoodie` | Pinoy Kuya / Teen (Taper Fade & Hoodie) |
| `lola_barrio` | female / elder | `lola_wave` | `floral_daster` | Province Lola (Silver-Streaked Wave) |
| `mailman_suburban` | male / adult | `barbers_part` | `mailman` | Neighborhood Mailman / Delivery |
| `nanay_home` | female / elder | `nanay_bun` | `floral_daster` | Warm Filipino Nanay (Floral Daster) |
| `tatay_barong` | male / elder | `tatay_short` | `barong_casual` | Filipino Tatay (Casual Barong) |

- **Hairstyles (`12`):** Female: `bata_bangs`, `bob_cut`, `high_ponytail`, `lola_wave`, `long_wavy`, `messy_pusod`, `nanay_bun` | Male: `barbers_part`, `boy_crop`, `tatay_short`, `teen_fade` | Unisex: `curly_kulot`
- **Outfits (`14`):** `apron_home`, `barong_casual`, `casual_polo`, `chicken_costume`, `floral_daster`, `hunter_coat`, `mailman`, `office_polo`, `pambahay_tee`, `raincoat`, `sando_shorts`, `school_uniform`, `skeleton_costume`, `street_hoodie`
- **Poses (`41`):** `aim_rifle`, `arms_out`, `beckon`, `climb`, `cover_nose`, `cry_crouch`, `door_knock`, `door_open`, `gasp_recoil`, `hand_off`, `handshake`, `head_turn_look`, `hold_face`, `hold_hands`, `hold_prop`, `hold_two_hands`, `idle`, `kick`, `kneel`, `lean`, `peek`, `peek_corner`, `pickup`, `point`, `point_up`, `point_up_left`, `point_up_right`, `reach_cheeks`, `reach_up`, `run`, `scratch_head`, `shrug`, `sit`, `sit_sad`, `sit_typing`, `toast_raise`, `tremble_fear`, `walk`, `walk_carry`, `walk_sneak`, `wave`
- **Hand Shapes (`7`):** `cover_face`, `fist`, `grip`, `open`, `point`, `relaxed`, `wave`

## 4. Proven Staging & Cinematography Recipes (`modes/2.5d/library/staging_recipes.json`)
Full camera coords & actor lanes: [`library/USAGE.md`](./library/USAGE.md)

| Recipe ID | Theme / Lighting | Proven In | Summary |
| :--- | :--- | :--- | :--- |
| `barrio_rain_sneak_suspense` | `ph_barrio_dusk` / `dusk_amber_indigo` | `stress-test-25d T08 (v3)` | Rainy Barrio Dusk Lane Sneak + Porch Witness Three-Shot |
| `dusk_porch_confrontation` | `ph_suburban_home` / `dusk_amber_indigo` | `ep02-mang-brian/pt2 S04-S06` | Two-Shot Dusk Porch Confrontation (Lawn vs Raised Porch) |
| `gate_letter_cliffhanger` | `ph_suburban_home` / `moonlit_night` | `ep02-mang-brian/pt2 S21-S22 (v3)` | Moonlit Wrought-Iron Gate Held-Letter Reveal + End-Card Scrim Pullback |
| `midnight_kitchen_guilt` | `interior_custom` / `warm_interior` | `ep02-mang-brian/pt2 S09-S12` | Enclosed Interior Midnight Kitchen Reflection (Clock + Portrait + Mug) |
| `unobstructed_doorway_retreat` | `ph_suburban_home` / `dusk_amber_indigo` | `ep02-mang-brian/pt2 S08 (v3)` | Unobstructed Diagonal Retreat Into Recessed Doorway + Silent Shut |
| `window_reveal_impact_punch` | `ph_suburban_home` / `moonlit_night` | `ep02-mang-brian/pt2 S18 (v3)` | Moonlit Missing-Curtain Window Discovery Push-In (Impact Punch <= 0.35s) |

## 5. Core Engine APIs & Lighting (`modes/2.5d/engine/web/core/`)
- **Shared Stage & Runtime (`stage_25d.html?scene=<mod>`):** `runtime_25d.js` → `createEpisodeRuntime25D`, `isVisibleInTree`
- **Lighting Presets (`SKY_PRESETS`):** `dark_attic`, `dusk_amber_indigo`, `golden_afternoon`, `moonlit_night`, `sunny_morning`, `warm_interior`
- **`env_25d_helpers.js`:** `SKY_PRESETS`, `applyE3LightingPreset`, `applyEndCardScrim`, `buildDriftingClouds`, `buildLightPoolDecal`, `buildPracticalBulb`, `buildRainStreaks`, `buildSkyBackdrop`, `buildWindowLightShaft`, `computeCanvasLuminanceStats`, `createDynamicSkyRig`, `enforceFxDepthPlacement`, `makeCanvasPBR`, `makeConcreteMat`, `makeCurtainMat`, `makeGrassMat`, `makeRoofTileMat`, `makeSubtleAsphaltMat`, `setup25DSet`, `verifyFxDepthPlacement`
- **`lighting_engine_25d.js` (v5):** `applyMotivatedDarkRoomLighting`, `makeContactAOShadow`, `makePlywoodListonCeilingMat`, `makeSmoothMattePlasterMat`, `sampleActorHeadRimContrast`, `updateActorMotivatedShading`
- **`illustration_renderer_25d.js` (v5):** `buildAnimatedSootRevealSheet`, `buildCeilingMonsterHandProp`, `buildOverheadSketchSheet`, `buildTopDownSleepingBedOverlay`, `drawHorrorHatchAndMonsterHand`
- **`scene_state_ledger_25d.js` (v5):** `createSceneStateLedger`
- **`captions_25d.js` (v5):** `SAFE_ZONE_9_16`, `applyCleanEndCard`, `buildSafeCaptionChunks`, `renderSafeCaptionChunk`, `sanitizeViewerText`
- **`spatial_guard_25d.js`:** `createSpatialGuard25D()` → `registerSolid`, `registerWalkableSurface`, `registerDoor`, `snapActorToSupport`, `snapPropToSupport`, `applyDoorwayExit`, `attachToActorHand`, `attachToActorTwoHands`, `placeOnTop`, `resolveActorCollisions`, `auditScene`
- **`camera_25d.js`:** `applyCameraMotion`, `checkHeadClearance`, `frameActorsSafe`, `projectObjectScreenRect`

## 6. Verified CC0 Audio Library (`assets/audio/cue_map.json`)
- **Beat-Indexed Library (`1,397` Kaino CC0 + OGA + Freesound):** [`SFX_BEATS_INDEX.md`](../../assets/audio/SFX_BEATS_INDEX.md) · [`SFX_RESEARCH_INDEX.md`](../../assets/audio/SFX_RESEARCH_INDEX.md) · CLI: `python engine/query_catalog.py --kind audio --search <beat>`
- **Music (`19`):** `chill`, `contemplation`, `courtroom_tense`, `dark_reveal`, `default`, `grinding`, `horror_drone`, `horror_eerie`, `melancholy`, `music_box`, `omen`, `payday_bright`, `rage`, `somber_loss`, `suspense_dark`, `tense_memory`, `time_skip`, `tragic_cliff`, `warm_hope`
- **Ambience (`17`):** `attic_draft`, `cafe_room`, `city_street`, `dark_town`, `fair_crowd`, `haunted_room`, `hollow_wind`, `horror_bed`, `house_porch`, `morning_birds`, `quiet_office`, `rain_loop`, `rain_thunder`, `rain_window`, `street_night`, `thunderstorm`, `village_morning`
- **SFX (`88`):** `bag_crinkle`, `book_thud`, `cafe_chatter`, `ceramic_plate_alt`, `ceramic_plate_clink`, `ceramic_plate_set`, `clock_tick`, `cloth_rustle`, `coin_jingle`, `cup_saucer_clink`, `door_creak`, `door_latch`, `door_latch_close`, `door_open`, `door_slam`, `duffel_thump`, `eerie_drone`, `eerie_string`, `eerie_whisper_swell`, `flashlight_click`, `floorboard_creak`, `fluorescent_flicker`, `fly_buzz`, `footstep_gravel`, `footstep_leaves`, `footstep_mall`, `footstep_pavement`, `footstep_tile`, `footstep_wood`, `footstep_wood_creak`, `ghost_wind`, `hatch_open`, `heartbeat`, `heartbeat_alt`, `heartbeat_deep`, `horror_accent`, `horror_breathing`, `horror_door_slam`, `horror_drone_alt`, `horror_gasp`, `horror_hit`, `horror_riser`, `horror_stab`, `jeepney_engine`, `jumpscare`, `kitchen_tap`, `ladder_climb`, `ladder_climb_alt`, `laptop_slide`, `lighter_click`, `metal_bolt_snap`, `overhead_scratch`, `overhead_scratch_alt`, `packing_tape`, `page_flip`, `page_flip_rapid`, `paper_rip`, `paper_rustle`, `paper_stack_thud`, `phone_chime`, `phone_ring`, `phone_vibrate`, `power_drill`, `scale_beep`, `school_bell`, `sfx_crack`, `sfx_screech`, `shock_stinger`, `shop_bell`, `sigh`, `slam`, `slippers_shuffle`, `spoon_clink`, `stamp_thunk`, `steam_hiss`, `street_traffic`, `sub_boom`, `tape_stop`, `transfer_whoosh`, `wall_clock_tick`, `water_drip_alt`, `water_drip_sink`, `water_drop`, `wind_gust`, `wood_crack`, `wood_knock_thud`, `wood_stairs_alt`, `wood_stairs_steps`

## 7. Asset Reuse, Promotion & Validation Commands
```bash
python engine/query_catalog.py --kind prop --search window
python engine/scaffold_asset.py theme --id school_corridor --label "PH Campus Corridor"
python engine/generate_catalog.py && python engine/validate_library.py
python engine/validate_library.py --audit-episode modes/2.5d/stories/<ep_slug>
```
