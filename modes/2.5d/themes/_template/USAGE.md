# Theme Pack: `__THEME_ID__` — __THEME_LABEL__

- **Style Lock:** `E3_cinematic_mood_25d` × `H1_p1p4_bold`
- **Default Lighting:** `dusk_amber_indigo`

## Exports
- `textures.js`: `createThemeTextures(paletteOpts)`
- `architecture.js`: `buildMainFacade(guard, opts)`, `buildMainGround(opts)`, `buildMainFence(guard, opts)`
- `props.js`: `buildTable`, `buildChair`, `buildReadableProp`

## Copy-Paste Example
```js
import { loadThemePack } from '../../../themes/_schema/theme_loader.js';
const theme = loadThemePack('__THEME_ID__');
```
