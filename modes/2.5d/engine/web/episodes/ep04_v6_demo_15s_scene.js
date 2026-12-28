/**
 * Engine v6 (M3) — 15-Second Declarative Demo Episode Scene (`ep04_v6_demo_15s_scene.js`)
 * Uses ONLY `createDeclarativeEpisode25D()` + theme `slots.json` + `ph_suburban_home` + `_example_beat.js`.
 * Zero raw Y coordinates, zero manual light mutations, zero custom per-shot JS choreography!
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';
import { createDeclarativeEpisode25D } from '../core/episode_runner_25d.js';
import { buildEP04CastSpecs } from './ep04_return_to_sender_cast.js';
import { buildEP04Sets, EP04_SET_LIGHT_PRESETS } from './ep04_return_to_sender_pt1_sets.js';
import exampleBeat from './beats/_example_beat.js';

const slotsRes = await fetch('/modes/2.5d/themes/ph_suburban_home/slots.json');
const slotsData = await slotsRes.json();

// Add a local PointLight inside the sandboxed beat clone to verify automatic light cleanup after shot!
const demoBeatWithLight = {
  ...exampleBeat,
  build(ctx, params) {
    const inst = exampleBeat.build(ctx, params);
    const beatLight = new ctx.THREE.PointLight(0xff4422, 6.0, 8.0);
    beatLight.position.set(0, 2.0, -1.0);
    beatLight.name = 'sandboxed_beat_test_light';
    ctx.beatRoot.add(beatLight);
    inst.beatLight = beatLight;
    return inst;
  },
};

const fxDust = new THREE.Group();
fxDust.name = 'demo_behind_dust';
fxDust.position.set(0, 1.0, -5.0);

createDeclarativeEpisode25D({
  title: 'EP04 V6 DEMO (15s)',
  partPillHtml: '<span>DEMO</span> · V6 Declarative 15s',
  castSpecs: buildEP04CastSpecs(),
  slotsByName: slotsData.slots,
  setLightPresets: EP04_SET_LIGHT_PRESETS,
  fxRegistry: { subtle_dust: fxDust },
  beatModules: { 'beats/_example_beat.js': demoBeatWithLight },
  buildSets: (guard) => {
    const env = buildEP04Sets(guard);
    env.sets.street_porch.add(fxDust);
    return env.sets;
  },
});
