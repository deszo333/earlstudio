# Earl Studio — Universal New-Asset Guide (For Any AI Agent)

Read this file **whenever the user asks to create ANY new random asset** (e.g., *"create a dwarf"*, *"make a red car"*, *"add a dragon"*, *"build a Filipino sari-sari store"*, *"make a lava boss"*).

## 1. Golden Rule: Never Guess the Style — Inherit It
Every asset in Earl Studio MUST follow our locked **`r6_v4`** visual DNA:
- **Characters / Humanoids:** Soft **matte** (`roughness: 0.90–0.94`, `metalness: 0.0`), classic Roblox **curved cylinder head (`LatheGeometry`)**, **bold animated 2D faces (`faces_v4.js`)**, full-wrap painted UV/canvas textures (never bare solid cubes!).
- **Monsters / Bosses / Gods:** Follow [`BOSS_AND_MONSTER_GUIDE.md`](./BOSS_AND_MONSTER_GUIDE.md) (`@Chronoweft`-inspired layered blocky armor + glowing chest emblem + crown/horns/halo + slit visor eyes + metallic trim!).
- **Fantasy Races / Archetypes (dwarf, elf, orc, elder, etc.):** Follow [`CHARACTER_ARCHETYPE_GUIDE.md`](./CHARACTER_ARCHETYPE_GUIDE.md).
- **Environments / Rooms / Props / Vehicles:** Always respect `scale_grid` relative to an adult `human` (`height = 3.05`), use painted canvas textures (bricks, wood planks, asphalt, stitches, panel lines), and add **secondary micro-details** (sills, trim, handles, rims, bushes, glowing windows, light pools).

## 2. Mandatory 5-Step Recipe for Any New Asset
1. **Classify it:** Is it a `character`, `boss/monster`, `prop/weapon`, `vehicle`, or `environment`?
2. **Pull exact proportions from `scale_grid`:**
   - `human` (adult): `3.05` units tall (`1.0×`)
   - `baby` / toddler: `0.60×` (`~1.83` units)
   - `dwarf`: `0.68×` height, `1.22×` width/shoulders (stocky!), big braided beard
   - `door`: `3.85` tall
   - `monster` / `boss`: `1.45×–2.2×` (`4.4–6.7` units)
   - `city_giant`: `14×–18×` (towers above skyscrapers)
3. **Add layered silhouette detail (minimum 3 layers):**
   - *Bad:* 1 plain box torso + 1 cylinder head.
   - *Good:* Base shell + **trim/collar/belt/pauldrons** + **painted panel/stitch texture** + **1 focal accent** (glowing gem, emblem, badge, handle, headlight).
4. **Build in the right folder & reuse `faces_v4.js` (for living characters):**
   - Characters/races → `engine/web/archetypes/`
   - Bosses/monsters/props → `engine/web/props/`
   - Environments/rooms → `engine/web/environments/`
5. **HITL Gate — Render fast preview FIRST:**
   - Add to `assets/registry.json` as `"status": "in_review"`.
   - Render a fast PNG preview (`turntable` / showcase, `0 console errors`), inspect it with `view_file`, fix any clipping or flat spots, **then** show the user before locking or encoding video!
