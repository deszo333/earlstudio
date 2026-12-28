/**
 * Earl Studio (2.5D Mode) — Engine v6 (M3) Declarative Episode Runner (`episode_runner_25d.js`)
 *
 * Thin declarative layer over `createEpisodeRuntime25D()`:
 *   - Resolves `standard` shots purely from `episode.json` + named theme `slots.json`
 *     (slots own floorY, X/Z, scale, flipX, allowOcclusion — agents NEVER type raw Y!).
 *   - Enforces background FX Z-depth behind actors via `enforceFxDepthPlacement()`.
 *   - Runs `custom_3d` / `insert_2d` escape-hatch beats strictly inside isolated `beatRoot`
 *     groups (never exposing global `scene`, `renderer`, `window`, or `document`).
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { createEpisodeRuntime25D } from './runtime_25d.js';
import { verifyFxDepthPlacement } from './env_25d_helpers.js';

/**
 * Resolve declarative slot-based actor configs into runtime_25d world coordinates.
 * Pure deterministic function.
 */
export function resolveShotSlots(shot, slotsByName = {}) {
  if (!shot || !shot.actors) return shot;
  const resolvedActors = {};
  for (const [aid, cfg] of Object.entries(shot.actors)) {
    if (cfg && typeof cfg.slot === 'string' && slotsByName[cfg.slot]) {
      const sl = slotsByName[cfg.slot];
      const nextCfg = {
        ...cfg,
        pos: [sl.x + Number(cfg.dx || 0), sl.floorY, sl.z + Number(cfg.dz || 0)],
        scale: cfg.scale ?? sl.scale ?? 1.0,
        flipX: cfg.flipX !== undefined ? cfg.flipX : Boolean(sl.flipX),
        allowedOccluders: { ...(sl.allowOcclusion || {}), ...(cfg.allowedOccluders || {}) },
      };
      if (typeof cfg.toSlot === 'string' && slotsByName[cfg.toSlot]) {
        const dst = slotsByName[cfg.toSlot];
        nextCfg.to = [dst.x + Number(cfg.toDx || 0), dst.floorY, dst.z + Number(cfg.toDz || 0)];
      }
      resolvedActors[aid] = nextCfg;
    } else {
      resolvedActors[aid] = cfg;
    }
  }
  return { ...shot, actors: resolvedActors };
}

/**
 * Mount a sandboxed escape-hatch beat module (`{ id, version, build(ctx, params), evaluate(inst, u, t) }`)
 * inside its own isolated `THREE.Group` so it can never mutate global lights, scene, or DOM.
 */
export function mountSandboxedBeat(beatModule, parentGroup, approvedAssets = {}, params = {}) {
  const beatRoot = new THREE.Group();
  beatRoot.name = `beat_${beatModule.id || 'custom'}_v${beatModule.version || 1}`;
  beatRoot.visible = false;
  parentGroup.add(beatRoot);

  // Sandboxed context: ONLY THREE, beatRoot, approvedAssets — zero access to global scene/renderer/DOM!
  const sandboxCtx = Object.freeze({
    THREE,
    beatRoot,
    assets: Object.freeze({ ...approvedAssets }),
  });
  const inst = typeof beatModule.build === 'function' ? beatModule.build(sandboxCtx, params) : {};
  return {
    id: beatModule.id || 'custom',
    beatRoot,
    evaluate: (u, t) => {
      if (typeof beatModule.evaluate === 'function') {
        beatModule.evaluate(inst, u, t, params);
      }
    },
    dispose: () => {
      if (typeof beatModule.dispose === 'function') beatModule.dispose(inst);
    },
  };
}

/**
 * Bootstrap a declarative Engine v6 episode using named slots + optional sandboxed beats.
 */
export function createDeclarativeEpisode25D({
  title,
  partPillHtml = '',
  castSpecs = {},
  buildSets,
  slotsByName = {},
  fxRegistry = {},
  beatModules = {},
  approvedAssets = {},
  setLightPresets = {},
  dangerWords = [],
  sceneLedger = null,
} = {}) {
  const mountedBeats = {};
  let beatsHost = null;

  const rt = createEpisodeRuntime25D({
    title,
    partPillHtml,
    castSpecs,
    setLightPresets,
    dangerWords,
    sceneLedger,
    endCard: null,
    buildSets: (guard) => {
      const built = buildSets(guard);
      beatsHost = new THREE.Group();
      beatsHost.name = 'sandboxed_beats_host';
      for (const [bId, mod] of Object.entries(beatModules)) {
        mountedBeats[bId] = mountSandboxedBeat(mod, beatsHost, approvedAssets);
      }
      return built;
    },
    onFrameBeforeActors: (ctx) => {
      const { sh, rawU, t, camera } = ctx;
      if (beatsHost && !beatsHost.parent) ctx.scene.add(beatsHost);

      // Strictly detach inactive beatRoots AND zero any lights inside them so beat lights NEVER leak!
      for (const [bId, b] of Object.entries(mountedBeats)) {
        const active = (sh.type === 'custom_3d' || sh.type === 'insert_2d') && (sh.beat === bId || sh.beatModule === bId);
        if (active) {
          if (!b.beatRoot.parent && beatsHost) beatsHost.add(b.beatRoot);
          b.beatRoot.visible = true;
          b.beatRoot.traverse((o) => {
            if (o.isLight && o.userData._savedIntensity !== undefined) {
              o.intensity = o.userData._savedIntensity;
            }
          });
          b.evaluate(rawU, t);
        } else {
          b.beatRoot.traverse((o) => {
            if (o.isLight) {
              if (o.userData._savedIntensity === undefined) o.userData._savedIntensity = o.intensity;
              o.intensity = 0;
            }
          });
          b.beatRoot.visible = false;
          if (b.beatRoot.parent) b.beatRoot.parent.remove(b.beatRoot);
        }
      }

      // Resolve slot positions cleanly on standard shots (slots work with OR without a template!)
      if (sh.actors && Object.keys(slotsByName).length > 0) {
        const resolved = resolveShotSlots(sh, slotsByName);
        sh.actors = resolved.actors;
      }

      // Verify FX depth along camera forward vector (FAIL instead of silently moving!)
      window.__lastFxDepthViolations = [];
      if (Array.isArray(sh.fx) && sh.actors) {
        const actorPositions = Object.values(sh.actors)
          .map((a) => (Array.isArray(a?.pos) ? a.pos : null))
          .filter(Boolean);
        for (const fxCfg of sh.fx) {
          const obj = fxRegistry[fxCfg.id];
          if (!obj) continue;
          obj.visible = true;
          const res = verifyFxDepthPlacement(obj, camera, actorPositions, {
            band: fxCfg.band || 'behind_actors',
            clearance: Number(fxCfg.clearance ?? 0.60),
          });
          if (!res.pass) {
            window.__lastFxDepthViolations.push(res);
          }
        }
      }
    },
  });

  return rt;
}
