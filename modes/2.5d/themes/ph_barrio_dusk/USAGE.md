# Theme Pack: `ph_barrio_dusk` — PH Rural Barrio / Province Dusk

- **Style Lock:** `E3_cinematic_mood_25d` × `H1_p1p4_bold`
- **Default Lighting:** `dusk_amber_indigo` (also supports `sunny_morning`, `golden_afternoon`, `moonlit_night`)
- **Best For:** Barrio horror/aswang folklore, province family drama, nostalgic childhood stories, storm/dusk suspense.

## Exports

### `textures.js`
- `createBarrioTextures({ wallHex, wainscotHex, roofHex, porchHex, woodHex, bambooHex })` → cohesive PBR material bundle (woven *sawali* wall, weathered concrete base, *nipa* thatch roof, rustic wood planks, bamboo poles, tamped dirt road, tropical grass).

### `architecture.js`
- `buildBarrioHouse(guard, opts)` → sawali-and-concrete hybrid facade with *nipa* thatch overhang, rustic wood porch (`porchHeight=0.24m`, auto-registered via `guard.registerWalkableSurface`), wooden posts/railings, sawali shutters, recessed outward-swinging doorway (`guard.registerDoor`), warm porch bulb & spill pool.
- `buildBarrioGround(opts)` → tamped earth barrio lane + tropical grass yard + dirt walkway (no city curb).
- `buildBambooFence(guard, opts)` → sightline-safe bamboo pole fence (`height=1.18m <= 1.40m`, supports `gapRange: [x0, x1]`), auto-registered in `guard`.
- `buildBarrioInterior(guard, opts)` → enclosed rural PH wood-floor interior shell defaulting to `makeSmoothMattePlasterMat()` + `makePlywoodListonCeilingMat()`.

### `props.js`
- `buildWoodenBangko({ width, height, depth, woodHex })` — classic Philippine wooden bench (`userData.surfaceY` exposed).
- `buildClayBangaPot({ height, clayHex })` — terracotta *banga* water jar.
- `buildBarrioLampPost({ height, bulbIntensity })` — wooden lamp post with warm bulb halation + spill decal + `userData.update(t)`.

### `audio_map.json` (Verified CC0)
- **Music:** `eerie_dusk` (`horror_drone`), `suspense` (`suspense_dark`), `melancholy` (`contemplation`), `music_box` (`music_box`)
- **Ambience:** `barrio_night` (`street_night`), `dark_province` (`dark_town`), `morning_birds` (`morning_birds`)
- **SFX:** `door_creak`, `footstep_wood`, `heartbeat`, `shock`

## Copy-Paste Example
```js
import { loadThemePack } from '../../../themes/_schema/theme_loader.js';
import { buildSkyBackdrop, buildRainStreaks, setup25DSet } from '../core/env_25d_helpers.js';

const theme = loadThemePack('ph_barrio_dusk');
const g = new THREE.Group();
g.add(buildSkyBackdrop('dusk_amber_indigo'));
g.add(theme.architecture.buildBarrioGround({ set: 'barrio_lane' }));
const house = theme.architecture.buildBarrioHouse(guard, { set: 'barrio_lane', textures: theme.textures });
g.add(house);
g.add(theme.architecture.buildBambooFence(guard, { set: 'barrio_lane', textures: theme.textures, z: -0.65, gapRange: [-1.1, 0.9] }));
const bangko = theme.props.buildWoodenBangko();
bangko.position.set(1.85, 0, -2.95);
g.add(bangko);
guard.snapPropToSupport(bangko, 'barrio_lane');
setup25DSet(g, { isInterior: false });
```
