# Theme Pack: `ph_suburban_home` — PH Suburban Concrete Subdivision Home

- **Style Lock:** `E3_cinematic_mood_25d` × `H1_p1p4_bold`
- **Default Lighting:** `dusk_amber_indigo` (also supports `sunny_morning`, `golden_afternoon`, `moonlit_night`, `warm_interior`)
- **Best For:** Family drama, neighborhood mysteries, coming-of-age, suburban thriller (proven on EP02 *Si Mang Brian* Pt 2).

## Exports

### `textures.js`
- `createSuburbanTextures({ wallHex, wainscotHex, trimHex, roofHex, porchHex, woodHex, shutterHex })` → cohesive PBR material bundle (`wall`, `wainscot`, `trim`, `roof`, `porch`, `wood`, `shutter`, `metal`, `road`, `curb`, `walkway`, `lawn`, `fence`).

### `architecture.js`
- `buildSuburbanHouse(guard, opts)` → complete stucco facade with wainscot plinth, roof overhang/fascia/gutter, raised concrete porch slab (`porchHeight=0.22m`, auto-registered via `guard.registerWalkableSurface`), steps, outer porch columns, railings, shutters, lace-curtain window, recessed outward-swinging doorway (auto-registered via `guard.registerDoor`), plaque, practical warm porch bulb, and ground spill pool.
  - Returns `{ group, userData: { door, porch, porchTopY, porchFrontZ, wallZ, bulb, lightPool, window, plaque } }`.
- `buildSuburbanYard(opts)` → matte asphalt street (zero garish yellow stripes), concrete curb, grass lawn, concrete front walkway.
- `buildSuburbanFence(guard, opts)` → sightline-safe concrete-picket fence (`height <= 1.40m`), auto-registered in `guard`.
- `buildSuburbanInterior(guard, opts)` → enclosed PH interior room shell defaulting to `makeSmoothMattePlasterMat()` + `makePlywoodListonCeilingMat()` (supports `portalCutout`, `floorType: 'tile'|'wood'`, wainscot/trim, and auto-registered walls).

### `props.js`
- `buildPottedPlant({ potHex, leafHex, height })`
- `buildStreetLamp({ height, bulbIntensity })` (includes practical bulb + light pool decal + `userData.update(t)`)
- Re-exports from `props_25d_kit.js`: `buildTable`, `buildMailbox`, `buildMovingBox`, `buildWrappedGift`, `buildWateringCan`, `buildReadableProp`.

### `audio_map.json` (Verified CC0)
- **Music:** `warm_memory` (`warm_hope`), `melancholy` (`contemplation`), `chill_day` (`chill`), `eerie_dusk` (`suspense_dark`)
- **Ambience:** `morning` (`morning_birds`), `dusk_porch` (`house_porch`), `night_street` (`street_night`)
- **SFX:** `door_open`, `door_creak`, `door_latch`, `footstep_concrete`, `shock`

## Copy-Paste Example
```js
import { loadThemePack } from '../../../themes/_schema/theme_loader.js';
import { buildSkyBackdrop, setup25DSet } from '../core/env_25d_helpers.js';

const theme = loadThemePack('ph_suburban_home', { wallHex: '#7d8e82' });
const g = new THREE.Group();
g.add(buildSkyBackdrop(theme.lightingDefault));
g.add(theme.architecture.buildSuburbanYard({ set: 'my_porch' }));
const house = theme.architecture.buildSuburbanHouse(guard, {
  set: 'my_porch',
  textures: theme.textures,
  houseNumber: '26',
  porchHeight: 0.22,
});
g.add(house);
const plant = theme.props.buildPottedPlant({ height: 0.78 });
plant.position.set(-2.3, 0, -2.9);
g.add(plant);
guard.snapPropToSupport(plant, 'my_porch');
setup25DSet(g, { isInterior: false });
```
