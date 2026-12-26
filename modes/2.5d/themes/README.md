# Earl Studio 2.5D — Reusable Theme Pack System (v3)

Every 2.5D episode can load a plug-and-play **Theme Pack** under `modes/2.5d/themes/<theme_id>/` to get cohesive, `E3_cinematic_mood_25d`-locked architecture, PBR textures, props, lighting presets, and verified CC0 audio cues in seconds — with **zero** copy-pasted boilerplate!

## Available Gold-Standard Themes

| Theme ID | Description | Key Assets | Default Lighting |
|---|---|---|---|
| `ph_suburban_home` | Philippine concrete/stucco subdivision house & street | Wainscoted stucco facade, porch columns/railings/steps (`registerWalkableSurface`), recessed swing door (`registerDoor`), shutters, concrete-picket fence, subtle asphalt, streetlamp | `dusk_amber_indigo` |
| `ph_barrio_dusk` | Rural Philippine province / barrio dusk | Sawali + concrete hybrid house, nipa thatch roof, rustic wood porch, bamboo fence (`<=1.40m`), dirt road, wooden *bangko*, clay *banga*, crickets/creak CC0 audio | `dusk_amber_indigo` |

## Quick Usage in Any Episode (`*_sets.js`)

```js
import { loadThemePack } from '../../themes/_schema/theme_loader.js';
import { setup25DSet, buildSkyBackdrop } from '../core/env_25d_helpers.js';

const theme = loadThemePack('ph_suburban_home');
const grp = new THREE.Group();
grp.add(buildSkyBackdrop(theme.lightingDefault));
grp.add(theme.architecture.buildSuburbanYard({ set: 'brian_porch' }));
const facade = theme.architecture.buildSuburbanHouse(guard, {
  set: 'brian_porch',
  houseNumber: '26',
  porchHeight: 0.22,
});
grp.add(facade);
grp.userData.frontDoor = facade.userData.door; // ready for guard.applyDoorwayExit()!
setup25DSet(grp, { isInterior: false });
```

## How to Add a New Theme in 5 Minutes (e.g. `school_corridor`)

1. Create `modes/2.5d/themes/<new_id>/` with 5 small files:
   - `theme.json` (palette, scale, lighting_default, `style_environment: "E3_cinematic_mood_25d"`)
   - `textures.js` (PBR textures using `makeCanvasPBR` — zero solid flat colors!)
   - `architecture.js` (thin wrappers delegating to `_schema/theme_engine.js`!)
   - `props.js` (theme-tuned props reusing `props_25d_kit.js`)
   - `audio_map.json` (**strictly** referencing verified CC0 entries from `assets/audio/cue_map.json`)
2. Register it in `modes/2.5d/themes/_schema/theme_loader.js`.
3. Validate everything with one command:
   ```bash
   python engine/validate_themes.py
   ```
   It verifies JSON schema, JS module syntax (`node --check`), and checks that **every** referenced CC0 audio cue & file path exists on disk.
