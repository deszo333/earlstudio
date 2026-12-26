/**
 * Earl Studio (2.5D Mode) — LOCKED Canonical Environment Builder (DP25-002 / DP25-004)
 *
 * LOCKED STYLE: E3_cinematic_mood_25d (Atmospheric Cinematic 2.5D)
 *   - Tactile matte PBR 3D worlds (ZERO solid flat untextured colors, ZERO toon ink edges on 3D sets)
 *   - Moody warm-vs-cool lighting, practical hanging bulb halation glow, floating dust motes,
 *     soft atmospheric vignette, enclosed ceilings & +Z reverse walls, real foreground Z-occlusion.
 *
 * All future 2.5D episodes MUST build environments conforming to E3_cinematic_mood_25d tokens.
 */
import { build25DEnvironment } from './env_25d_candidates.js';

export const LOCKED_ENVIRONMENT_STYLE_ID = 'E3_cinematic_mood_25d';

/**
 * Build a preset Earl Studio 2.5D environment strictly locked to E3_cinematic_mood_25d.
 * @param {'barrio_road'|'indoor_table'|'front_gate_door'} locationId
 */
export function buildLocked25DEnvironment(locationId = 'barrio_road') {
  return build25DEnvironment(locationId, LOCKED_ENVIRONMENT_STYLE_ID);
}
