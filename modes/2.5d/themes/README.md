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

## How to Add a New Theme in 60 Seconds (e.g. `school_corridor`)

1. Run the deterministic scaffolder (copies `_template/` with `USAGE.md` & valid CC0 defaults):
   ```bash
   python engine/scaffold_asset.py theme --id school_corridor --label "PH Campus Corridor"
   ```
2. Customize `theme.json`, `textures.js` (PBR `makeCanvasPBR` — zero solid colors!), `architecture.js` (delegates to `_schema/theme_engine.js`), `props.js`, `audio_map.json` (verified CC0 refs only), and `USAGE.md`.
3. Register it in `modes/2.5d/themes/_schema/theme_loader.js`.
4. Regenerate the studio catalog & validate everything in one command:
   ```bash
   python engine/generate_catalog.py && python engine/validate_library.py
   ```
   This verifies JSON schema, non-empty `USAGE.md`, JS syntax (`node --check`), relative ES imports/exports, verified CC0 audio file existence, and `RESOURCE_CATALOG.md` freshness!
