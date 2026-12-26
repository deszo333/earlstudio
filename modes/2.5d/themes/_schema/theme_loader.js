/**
 * Earl Studio (2.5D Mode) — Theme Pack Loader & Schema Validator (v3)
 *
 * Plug-and-play loader for modes/2.5d/themes/<themeId>/.
 * Any future episode can import loadThemePack('ph_suburban_home') or loadThemePack('ph_barrio_dusk')
 * and immediately build E3-locked houses, streets, fences, props, and calibrated lighting.
 */
import * as phSuburbanTextures from '../ph_suburban_home/textures.js';
import * as phSuburbanArch from '../ph_suburban_home/architecture.js';
import * as phSuburbanProps from '../ph_suburban_home/props.js';

import * as phBarrioTextures from '../ph_barrio_dusk/textures.js';
import * as phBarrioArch from '../ph_barrio_dusk/architecture.js';
import * as phBarrioProps from '../ph_barrio_dusk/props.js';

const THEME_REGISTRY = {
  ph_suburban_home: {
    id: 'ph_suburban_home',
    manifestPath: 'modes/2.5d/themes/ph_suburban_home/theme.json',
    audioMapPath: 'modes/2.5d/themes/ph_suburban_home/audio_map.json',
    lightingDefault: 'dusk_amber_indigo',
    styleEnvironment: 'E3_cinematic_mood_25d',
    createTextures: phSuburbanTextures.createSuburbanTextures,
    architecture: phSuburbanArch,
    props: phSuburbanProps,
  },
  ph_barrio_dusk: {
    id: 'ph_barrio_dusk',
    manifestPath: 'modes/2.5d/themes/ph_barrio_dusk/theme.json',
    audioMapPath: 'modes/2.5d/themes/ph_barrio_dusk/audio_map.json',
    lightingDefault: 'dusk_amber_indigo',
    styleEnvironment: 'E3_cinematic_mood_25d',
    createTextures: phBarrioTextures.createBarrioTextures,
    architecture: phBarrioArch,
    props: phBarrioProps,
  },
};

export function listThemePacks() {
  return Object.keys(THEME_REGISTRY);
}

/**
 * Load a registered 2.5D Theme Pack synchronously (zero async race conditions in headless renderers!).
 * @param {string} themeId e.g. 'ph_suburban_home' | 'ph_barrio_dusk'
 * @param {object} [textureOpts] Optional palette/color overrides forwarded to createTextures()
 */
export function loadThemePack(themeId, textureOpts = {}) {
  const entry = THEME_REGISTRY[themeId];
  if (!entry) {
    throw new Error(`[EarlStudio ThemeLoader] Unknown themeId "${themeId}". Registered: ${listThemePacks().join(', ')}`);
  }
  const textures = entry.createTextures(textureOpts);
  return {
    id: entry.id,
    manifestPath: entry.manifestPath,
    audioMapPath: entry.audioMapPath,
    lightingDefault: entry.lightingDefault,
    styleEnvironment: entry.styleEnvironment,
    textures,
    architecture: entry.architecture,
    props: entry.props,
  };
}
