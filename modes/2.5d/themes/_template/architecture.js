/**
 * Earl Studio (2.5D Theme Pack Template) — __THEME_LABEL__ Architecture
 * Delegates to DRY shared theme_engine.js (auto walkable porch, recessed door, wainscot, lighting!).
 */
import {
  buildThemeHouseFacade,
  buildThemeGround,
  buildThemeFence,
} from '../_schema/theme_engine.js';
import { createThemeTextures } from './textures.js';

export function buildMainFacade(guard, opts = {}) {
  const textures = opts.textures || createThemeTextures(opts.palette || {});
  return buildThemeHouseFacade(textures, guard, {
    set: '__THEME_ID___exterior',
    porchHeight: 0.22,
    ...opts,
  });
}

export function buildMainGround(opts = {}) {
  const textures = opts.textures || createThemeTextures(opts.palette || {});
  return buildThemeGround(textures, {
    set: '__THEME_ID___exterior',
    ...opts,
  });
}

export function buildMainFence(guard, opts = {}) {
  const textures = opts.textures || createThemeTextures(opts.palette || {});
  return buildThemeFence(textures, guard, {
    set: '__THEME_ID___exterior',
    height: 1.12,
    ...opts,
  });
}
