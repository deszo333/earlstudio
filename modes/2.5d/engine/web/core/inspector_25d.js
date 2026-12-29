/**
 * Earl Studio (2.5D Mode) — Interactive Free-Walk 3D & Director Deck Controller (`inspector_25d.js`)
 *
 * Strictly loaded ONLY by `inspector_25d.html` for local pre-render verification.
 * Headless Playwright / Colab renders NEVER load this module and stay 100% deterministic.
 */
import * as THREE from '../../../../../engine/web/vendor/three.module.js';

function fmtTime(sec) {
  const s = Math.max(0, Number(sec) || 0);
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  const d = Math.floor((s - Math.floor(s)) * 10);
  return `${m}:${String(r).padStart(2, '0')}.${d}`;
}

export function attachStudioInspector({ audioUrl = '' } = {}) {
  const bridge = window.__earlInspectorBridge;
  if (!bridge) {
    console.error('[inspector_25d] Missing window.__earlInspectorBridge');
    return;
  }

  const shots = bridge.getShotWindows() || [];
  const duration = Math.max(1, bridge.getDuration() || 60);

  const badge = document.getElementById('deck-badge');
  const scrubber = document.getElementById('scrubber');
  const timeNow = document.getElementById('time-now');
  const timeDur = document.getElementById('time-dur');
  const shotGrid = document.getElementById('shot-grid');
  const teleportRow = document.getElementById('teleport-row');
  const walkHud = document.getElementById('walk-hud');
  const colliderToast = document.getElementById('collider-toast');
  const captionWrap = document.getElementById('caption-wrap');
  const touchControls = document.getElementById('touch-controls');
  const vpWrap = document.getElementById('viewport-wrap');

  badge.textContent = `${shots.length} Shots · ${fmtTime(duration)}`;
  scrubber.max = duration.toFixed(2);
  timeDur.textContent = fmtTime(duration);

  // Optional synced real mix_final.wav audio!
  let audioEl = null;
  let audioMuted = false;
  if (audioUrl) {
    audioEl = new Audio(audioUrl);
    audioEl.preload = 'metadata';
    audioEl.addEventListener('error', () => { audioEl = null; });
  }

  let currentTime = 0;
  let isPlaying = false;
  let freeWalk = false;
  let manualDoorOpen = false;
  let debugOn = false;
  let highlightsOn = true;
  let captionsOn = true;
  let yaw = 0;
  let pitch = -0.04;
  let dragging = false;
  let lastMX = 0;
  let lastMY = 0;
  let toastTimer = 0;
  const keys = {};

  // Build Shot Chips from episode.json
  const shotChips = shots.map((w) => {
    const sh = w.sh || w;
    const b = document.createElement('button');
    b.className = 'shot-chip';
    b.dataset.act = String(sh.act || 1);
    b.textContent = sh.id || 'S?';
    b.title = `${sh.id} (${w.start.toFixed(1)}s–${w.end.toFixed(1)}s) · ${sh.set || ''}`;
    b.addEventListener('click', () => {
      setFreeWalk(false);
      currentTime = Math.min(duration - 0.05, w.start + 0.08);
      if (audioEl) audioEl.currentTime = currentTime;
      renderDirectorAt(currentTime);
    });
    shotGrid.appendChild(b);
    return b;
  });

  // Build Lot Teleport Buttons
  const teleports = bridge.getTeleports() || [];
  for (const tp of teleports) {
    const b = document.createElement('button');
    b.className = 'btn-dark';
    b.textContent = tp.label || tp.id;
    b.addEventListener('click', () => {
      bridge.camera.position.set(tp.pos[0], tp.pos[1], tp.pos[2]);
      yaw = tp.yaw ?? 0;
      pitch = -0.04;
      updateFreeWalkCameraAndRender(0);
    });
    teleportRow.appendChild(b);
  }

  function updateTelemetry(t) {
    const idx = Math.max(0, shots.findIndex((w, i) => t >= w.start && (t < w.end || i === shots.length - 1)));
    const w = shots[idx];
    const sh = w?.sh || {};
    shotChips.forEach((c, i) => c.classList.toggle('active', i === idx));

    document.getElementById('tel-shot').textContent = `${sh.id || '—'} (Act ${sh.act || 1})`;
    document.getElementById('tel-act').textContent = sh.actMood || sh.lightingPreset || '—';
    document.getElementById('tel-lot').textContent = sh.location_id || sh.set || '—';
    document.getElementById('tel-cam').textContent = freeWalk ? 'Free-Walk WASD' : "Director's Cut";

    const spk = sh.speaker_id || 'NARRATOR_VO';
    const spkEl = document.getElementById('tel-spk');
    if (spk === 'NARRATOR_VO') {
      spkEl.textContent = 'NARRATOR_VO (Shut)';
      spkEl.className = 'tel-v locked';
    } else {
      spkEl.textContent = `${spk} (Active)`;
      spkEl.className = 'tel-v speaking';
    }
    const cp = bridge.camera.position;
    document.getElementById('tel-pos').textContent = `${cp.x.toFixed(2)}, ${cp.y.toFixed(2)}, ${cp.z.toFixed(2)}`;
  }

  function renderDirectorAt(t) {
    timeNow.textContent = fmtTime(t);
    scrubber.value = t.toFixed(2);
    bridge.setFrame(t, false);
    if (debugOn) {
      bridge.setDebugOverlayVisible(true);
      bridge.renderOnly();
    }
    updateTelemetry(t);
  }

  function setPlaying(val) {
    isPlaying = Boolean(val);
    if (isPlaying) {
      setFreeWalk(false);
      if (currentTime >= duration - 0.1) currentTime = 0;
      if (audioEl) {
        audioEl.currentTime = currentTime;
        audioEl.muted = audioMuted;
        audioEl.play().catch(() => {});
      }
    } else if (audioEl) {
      audioEl.pause();
    }
    document.getElementById('play-ico').innerHTML = isPlaying ? '&#10074;&#10074;' : '&#9654;';
    document.getElementById('play-txt').textContent = isPlaying ? 'Pause' : 'Play';
  }

  function setFreeWalk(val) {
    freeWalk = Boolean(val);
    document.getElementById('mode-director').classList.toggle('active', !freeWalk);
    document.getElementById('mode-freewalk').classList.toggle('active', freeWalk);
    teleportRow.classList.toggle('visible', freeWalk);
    walkHud.classList.toggle('active', freeWalk);
    if (touchControls) touchControls.classList.toggle('active', freeWalk);
    if (vpWrap) vpWrap.classList.toggle('freewalk-touch', freeWalk);
    if (freeWalk) {
      setPlaying(false);
      const firstTp = teleports[0];
      if (firstTp) {
        bridge.camera.position.set(firstTp.pos[0], firstTp.pos[1], firstTp.pos[2]);
        yaw = firstTp.yaw ?? 0;
        pitch = -0.04;
      }
      updateFreeWalkCameraAndRender(0);
    } else {
      renderDirectorAt(currentTime);
    }
  }

  function toggleDoor() {
    manualDoorOpen = !manualDoorOpen;
    document.getElementById('tog-door').classList.toggle('on', manualDoorOpen);
    bridge.setManualDoorOpen(manualDoorOpen);
    if (debugOn) bridge.setDebugOverlayVisible(true);
    bridge.renderOnly();
  }

  // UI Listeners
  document.getElementById('btn-play').addEventListener('click', () => setPlaying(!isPlaying));
  document.getElementById('btn-restart').addEventListener('click', () => {
    currentTime = 0;
    if (audioEl) audioEl.currentTime = 0;
    setPlaying(true);
  });
  document.getElementById('btn-mute').addEventListener('click', (e) => {
    audioMuted = !audioMuted;
    if (audioEl) audioEl.muted = audioMuted;
    e.currentTarget.textContent = audioMuted ? 'Audio: OFF' : 'Audio: ON';
    e.currentTarget.classList.toggle('muted', audioMuted);
  });
  scrubber.addEventListener('input', (e) => {
    setFreeWalk(false);
    currentTime = parseFloat(e.target.value) || 0;
    if (audioEl) audioEl.currentTime = currentTime;
    renderDirectorAt(currentTime);
  });
  document.getElementById('mode-director').addEventListener('click', () => setFreeWalk(false));
  document.getElementById('mode-freewalk').addEventListener('click', () => setFreeWalk(true));
  document.getElementById('tog-colliders').addEventListener('click', (e) => {
    debugOn = !debugOn;
    e.currentTarget.classList.toggle('on', debugOn);
    bridge.setDebugOverlayVisible(debugOn);
    bridge.renderOnly();
  });
  document.getElementById('tog-door').addEventListener('click', toggleDoor);
  document.getElementById('tog-highlights').addEventListener('click', (e) => {
    highlightsOn = !highlightsOn;
    e.currentTarget.classList.toggle('on', highlightsOn);
    bridge.setHighlightsEnabled(highlightsOn);
    renderDirectorAt(currentTime);
  });
  document.getElementById('tog-captions').addEventListener('click', (e) => {
    captionsOn = !captionsOn;
    e.currentTarget.classList.toggle('on', captionsOn);
    if (captionWrap) captionWrap.style.visibility = captionsOn ? 'visible' : 'hidden';
  });

  // Keyboard & Mouse-Look
  window.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (e.code === 'KeyE' && freeWalk) toggleDoor();
    if (e.code === 'Space' && !freeWalk) { e.preventDefault(); setPlaying(!isPlaying); }
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  const vp = document.getElementById('viewport-wrap');
  vp.addEventListener('mousedown', (e) => {
    if (!freeWalk || e.target.closest?.('.touch-controls')) return;
    dragging = true; lastMX = e.clientX; lastMY = e.clientY;
  });
  window.addEventListener('mouseup', () => { dragging = false; });
  window.addEventListener('mousemove', (e) => {
    if (!dragging || !freeWalk) return;
    yaw -= (e.clientX - lastMX) * 0.005;
    pitch = Math.max(-0.65, Math.min(0.55, pitch - (e.clientY - lastMY) * 0.004));
    lastMX = e.clientX; lastMY = e.clientY;
  });

  // Mobile Touch-Drag Look + On-Screen D-Pad & Door Button
  let touchLookId = null;
  vp.addEventListener('touchstart', (e) => {
    if (!freeWalk || e.target.closest?.('.touch-controls')) return;
    const t = e.changedTouches[0];
    if (!t) return;
    touchLookId = t.identifier;
    lastMX = t.clientX; lastMY = t.clientY;
  }, { passive: true });
  vp.addEventListener('touchmove', (e) => {
    if (!freeWalk || touchLookId === null) return;
    for (const t of e.changedTouches) {
      if (t.identifier === touchLookId) {
        yaw -= (t.clientX - lastMX) * 0.007;
        pitch = Math.max(-0.65, Math.min(0.55, pitch - (t.clientY - lastMY) * 0.005));
        lastMX = t.clientX; lastMY = t.clientY;
        e.preventDefault();
        break;
      }
    }
  }, { passive: false });
  const endTouchLook = (e) => {
    for (const t of e.changedTouches) {
      if (t.identifier === touchLookId) touchLookId = null;
    }
  };
  vp.addEventListener('touchend', endTouchLook);
  vp.addEventListener('touchcancel', endTouchLook);

  document.querySelectorAll('.pad-btn[data-key]').forEach((btn) => {
    const code = btn.dataset.key;
    const press = (ev) => { ev.preventDefault(); keys[code] = true; btn.classList.add('pressed'); };
    const release = (ev) => { ev.preventDefault(); keys[code] = false; btn.classList.remove('pressed'); };
    btn.addEventListener('touchstart', press, { passive: false });
    btn.addEventListener('touchend', release, { passive: false });
    btn.addEventListener('touchcancel', release, { passive: false });
    btn.addEventListener('mousedown', press);
    btn.addEventListener('mouseup', release);
    btn.addEventListener('mouseleave', () => { keys[code] = false; btn.classList.remove('pressed'); });
  });
  const btnTouchDoor = document.getElementById('btn-touch-door');
  if (btnTouchDoor) {
    btnTouchDoor.addEventListener('click', (e) => { e.preventDefault(); toggleDoor(); });
  }

  const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
  const _fwd = new THREE.Vector3();
  const _right = new THREE.Vector3();
  const _move = new THREE.Vector3();

  function updateFreeWalkCameraAndRender(dt) {
    const cam = bridge.camera;
    _euler.set(pitch, yaw, 0, 'YXZ');
    cam.quaternion.setFromEuler(_euler);

    if (dt > 0) {
      _fwd.set(0, 0, -1).applyQuaternion(cam.quaternion); _fwd.y = 0; _fwd.normalize();
      _right.set(1, 0, 0).applyQuaternion(cam.quaternion); _right.y = 0; _right.normalize();
      _move.set(0, 0, 0);
      if (keys.KeyW || keys.ArrowUp) _move.add(_fwd);
      if (keys.KeyS || keys.ArrowDown) _move.sub(_fwd);
      if (keys.KeyD || keys.ArrowRight) _move.add(_right);
      if (keys.KeyA || keys.ArrowLeft) _move.sub(_right);

      if (_move.lengthSq() > 0) {
        _move.normalize().multiplyScalar(3.4 * dt);
        const r = 0.28;
        const doorDeg = bridge.getDoorAngle();
        const cols = bridge.spatialGuard.getFreeWalkColliders(null);
        const hitTest = (nx, nz) => {
          for (const c of cols) {
            if (c.dynamicId === 'DOOR' && doorDeg >= (c.blocksWalkWhenDegBelow ?? 45)) continue;
            if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) return c;
          }
          return null;
        };
        const hitX = hitTest(cam.position.x + _move.x, cam.position.z);
        if (!hitX) cam.position.x += _move.x;
        const hitZ = hitTest(cam.position.x, cam.position.z + _move.z);
        if (!hitZ) cam.position.z += _move.z;

        const blocked = hitX || hitZ;
        if (blocked) {
          colliderToast.textContent = blocked.dynamicId === 'DOOR'
            ? 'DOOR CLOSED — PRESS [E] TO OPEN'
            : `SOLID COLLIDER: ${String(blocked.name || 'WALL').toUpperCase()}`;
          colliderToast.classList.add('show');
          toastTimer = 1.1;
        }
      }
      if (toastTimer > 0) {
        toastTimer -= dt;
        if (toastTimer <= 0) colliderToast.classList.remove('show');
      }
    }

    bridge.renderOnly();
    updateTelemetry(currentTime);
  }

  // Interactive loop (ONLY inside inspector_25d.html)
  renderDirectorAt(0);
  let prevMs = performance.now();
  function tick(nowMs) {
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, Math.max(0.001, (nowMs - prevMs) / 1000));
    prevMs = nowMs;
    if (freeWalk) {
      updateFreeWalkCameraAndRender(dt);
    } else if (isPlaying) {
      currentTime = audioEl && !audioEl.paused ? audioEl.currentTime : (currentTime + dt);
      if (currentTime >= duration) {
        currentTime = duration;
        setPlaying(false);
      }
      renderDirectorAt(currentTime);
    }
  }
  requestAnimationFrame(tick);
}
