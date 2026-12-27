/**
 * Earl Studio (2.5D Theme Pack) — PH Rural Barrio / Province Architecture Wrappers
 * Thin configuration layer over modes/2.5d/themes/_schema/theme_engine.js (DRY!).
 */
import {
  buildThemeHouseFacade,
  buildThemeGround,
  buildThemeFence,
  buildInteriorRoomShell,
} from '../_schema/theme_engine.js';
import { createBarrioTextures } from './textures.js';

export function buildBarrioHouse(guard, opts = {}) {
  const textures = opts.textures || createBarrioTextures(opts.palette || {});
  return buildThemeHouseFacade(textures, guard, {
    set: 'barrio_exterior',
    porchHeight: 0.24,
    porchDepth: 2.05,
    doorWidth: 1.18,
    doorHeight: 2.58,
    withColumns: true,
    withRailings: true,
    windowShutters: true,
    houseNumber: null,
    isBarrio: true,
    ...opts,
  });
}

export function buildBarrioGround(opts = {}) {
  const textures = opts.textures || createBarrioTextures(opts.palette || {});
  return buildThemeGround(textures, {
    set: 'barrio_exterior',
    withCurb: false,
    ...opts,
  });
}

export function buildBambooFence(guard, opts = {}) {
  const textures = opts.textures || createBarrioTextures(opts.palette || {});
  return buildThemeFence(textures, guard, {
    set: 'barrio_exterior',
    style: 'bamboo',
    height: 1.18,
    ...opts,
  });
}

export function buildBarrioInterior(guard, opts = {}) {
  return buildInteriorRoomShell(guard, {
    set: 'barrio_interior',
    wallHex: 0x7c6e5b,
    ceilingPanelHex: '#a99374',
    ceilingBattenHex: '#382315',
    floorType: 'wood',
    floorHex: 0x5c3e26,
    ...opts,
  });
}
