# Earl Studio 2.5D — Proven Staging & Cinematography Recipes (`staging_recipes.json`)

Harvested from **Grade-A passed shots** so future episodes reuse verified 9:16 portrait camera math, safe actor X/Z lanes, lighting presets, and CC0 audio pairings — eliminating repeat `F-006` (edge crops), `F-009` (walk speed), and `F-010` (walker head overlap) bugs on Submission #1!

## Query Recipes From CLI
```bash
python engine/query_catalog.py --kind recipe --tag horror
python engine/query_catalog.py --kind recipe --tag doorway
```

## Available Recipes (`6`)
1. `dusk_porch_confrontation` — Lawn challenger vs raised-porch defender two-shot (`ph_suburban_home`)
2. `unobstructed_doorway_retreat` — Diagonal retreat into recessed doorway + silent shut (`ph_suburban_home`)
3. `midnight_kitchen_guilt` — Enclosed interior solo reflection with clock/portrait/mug (`warm_interior`)
4. `window_reveal_impact_punch` — Moonlit missing-curtain window discovery push-in (`moonlit_night`)
5. `gate_letter_cliffhanger` — Held readable letter clearing iron gate rail + dark scrim end card (`moonlit_night`)
6. `barrio_rain_sneak_suspense` — Rainy barrio lane sneak + fence witness + porch door (`ph_barrio_dusk`)

## How to Promote a New Recipe After Passing QA
Whenever an episode introduces a new memorable camera/blocking setup that passes `qa_env_audit.py` with `0 errors, 0 warnings` and Grade `A`, add it to `modes/2.5d/library/staging_recipes.json` and run `python engine/generate_catalog.py`.
