/**
 * Earl Studio (2.5D Theme Pack) — PH Suburban Architecture Wrappers
 * Thin configuration layer over modes/2.5d/themes/_schema/theme_engine.js (DRY!).
 */
import {
  buildThemeHouseFacade,
  buildThemeGround,
  buildThemeFence,
  buildInteriorRoomShell,
} from '../_schema/theme_engine.js';
import { createSuburbanTextures } from './textures.js';

export function buildSuburbanHouse(guard, opts = {}) {
  const textures = opts.textures || createSuburbanTextures(opts.palette || {});
  return buildThemeHouseFacade(textures, guard, {
    set: 'suburban_exterior',
    porchHeight: 0.22,
    porchDepth: 2.15,
    withColumns: true,
    withRailings: true,
    windowShutters: true,
    isBarrio: false,
    ...opts,
  });
}

export function buildSuburbanYard(opts = {}) {
  const textures = opts.textures || createSuburbanTextures(opts.palette || {});
  return buildThemeGround(textures, {
    set: 'suburban_exterior',
    withCurb: true,
    ...opts,
  });
}

export function buildSuburbanFence(guard, opts = {}) {
  const textures = opts.textures || createSuburbanTextures(opts.palette || {});
  return buildThemeFence(textures, guard, {
    set: 'suburban_exterior',
    style: 'concrete_picket',
    height: 1.08,
    ...opts,
  });
}

export function buildSuburbanInterior(guard, opts = {}) {
  return buildInteriorRoomShell(guard, {
    set: 'suburban_interior',
    wallHex: 0x8c7b65,
    ceilingPanelHex: '#b8a586',
    ceilingBattenHex: '#3c2617',
    floorType: 'tile',
    ...opts,
  });
}
