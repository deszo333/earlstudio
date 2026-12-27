"""Strict automated Environment, Material, Rig, Frustum & Ambient-Motion QA Auditor.

Usage:
    python3 engine/qa_env_audit.py --report stories/ep01-pov-ng-anak/pt1/out/final/qa_env_report.json
    python3 engine/qa_env_audit.py --episode stories/ep01-pov-ng-anak/pt1
"""

import argparse
import functools
import http.server
import json
import os
import sys
import threading
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent


class _QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:  # noqa: A002
        pass


def _find_chrome() -> str | None:
    for cand in ["/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser"]:
        if os.path.exists(cand):
            return cand
    return None


def _run_live_inspect(ep_dir: Path) -> dict[str, Any]:
    from playwright.sync_api import sync_playwright

    ep_dir = ep_dir.resolve()
    episode = json.loads((ep_dir / "episode.json").read_text(encoding="utf-8"))
    timings_p = ep_dir / "out" / "audio" / "timings.json"
    if not timings_p.exists():
        raise FileNotFoundError(f"Missing timings.json at {timings_p}")
    timings = json.loads(timings_p.read_text(encoding="utf-8"))
    line_map = {lt["id"]: lt for lt in timings["lines"]}
    stage_html = episode.get("stage_html", "engine/web/ep01_pt1.html")

    handler = functools.partial(_QuietHandler, directory=str(ROOT_DIR))
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    port = httpd.server_address[1]

    rel_ep = ep_dir.relative_to(ROOT_DIR).as_posix()
    ep_url = f"/{rel_ep}/episode.json"
    tm_url = f"/{rel_ep}/out/audio/timings.json"

    errors: list[str] = []
    qa_shots: list[dict[str, Any]] = []
    chrome = _find_chrome()
    with sync_playwright() as p:
        kwargs: dict[str, Any] = {
            "headless": True,
            "args": [
                "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader",
                "--ignore-gpu-blocklist", "--no-sandbox", "--disable-dev-shm-usage",
            ],
        }
        if chrome:
            kwargs["executable_path"] = chrome
        browser = p.chromium.launch(**kwargs)
        page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=0.5)
        page.on("pageerror", lambda e: errors.append(f"[pageerror] {e}"))
        page.on("console", lambda m: errors.append(f"[console] {m.text}") if m.type == "error" else None)
        sep = "&" if "?" in stage_html else "?"
        page.goto(f"http://127.0.0.1:{port}/{stage_html}{sep}scale=0.5", wait_until="networkidle")
        page.wait_for_function("() => typeof window.loadEpisodeData === 'function'", timeout=30000)
        page.evaluate("async ([e, t]) => await window.loadEpisodeData(e, t)", [ep_url, tm_url])
        has_qa_hook = bool(page.evaluate("() => typeof window.__qaInspectScene === 'function'"))
        if has_qa_hook:
            f0_insp = page.evaluate("() => window.__qaInspectScene(0.0)")
            f0_shot = f0_insp.get("shotId", "")
            for i, sh in enumerate(episode["shots"]):
                sl, el = line_map[sh["start_line"]], line_map[sh["end_line"]]
                # QA-007 fix: honor explicit sh["start"]/sh["end"] when multiple shots share a start_line
                s = float(sh["start"]) if "start" in sh else sl["start"] + sh.get("start_offset", 0)
                e = float(sh["end"]) if "end" in sh else el["end"] + el.get("gap_after", 0) + sh.get("end_offset", 0)
                dur = max(0.05, e - s)
                t_mid = (s + e) * 0.5
                dt_delta = min(0.35, max(0.18, dur - 0.14))
                t0_m = s + 0.06
                t1_m = min(e - 0.06, t0_m + dt_delta)
                insp_t0 = page.evaluate("(t) => window.__qaInspectScene(t)", t0_m)
                insp_t1 = page.evaluate("(t) => window.__qaInspectScene(t)", t1_m)
                insp_mid = page.evaluate("(t) => window.__qaInspectScene(t)", t_mid)
                t_end_m = max(s + 0.06, e - 0.08)
                insp_end = page.evaluate("(t) => window.__qaInspectScene(t)", t_end_m)
                qa_shots.append({
                    "shotIndex": i + 1,
                    "id": sh["id"],
                    "set": sh["set"],
                    "start": round(s, 3),
                    "end": round(e, 3),
                    "midTime": round(t_mid, 3),
                    "motionT0": round(t0_m, 3),
                    "motionT1": round(t1_m, 3),
                    "inspectMid": insp_mid,
                    "actorNdcStart": insp_t0.get("actorNdc", []),
                    "actorNdcEnd": insp_end.get("actorNdc", []),
                    "sceneStateSamples": [
                        {"phase": "start", "t": round(t0_m, 3), "state": insp_t0.get("sceneStateAudit")},
                        {"phase": "mid", "t": round(t_mid, 3), "state": insp_mid.get("sceneStateAudit")},
                        {"phase": "end", "t": round(t_end_m, 3), "state": insp_end.get("sceneStateAudit")},
                    ],
                    "spatialSamples": [
                        {"phase": "start", "t": round(t0_m, 3), "audit": insp_t0.get("spatialAudit")},
                        {"phase": "mid", "t": round(t_mid, 3), "audit": insp_mid.get("spatialAudit")},
                        {"phase": "end", "t": round(t_end_m, 3), "audit": insp_end.get("spatialAudit")},
                    ],
                    "motionFpT0": insp_t0.get("motionFingerprint", {}),
                    "motionFpT1": insp_t1.get("motionFingerprint", {}),
                })
        else:
            f0_shot = ""
        browser.close()
    httpd.shutdown()
    return {
        "episode_id": episode["id"],
        "stage_html": stage_html,
        "duration": timings["duration"],
        "has_qa_hook": has_qa_hook,
        "frame_zero_shot_id": f0_shot,
        "console_errors": errors,
        "shots": qa_shots,
    }


def _fp_diff(a: Any, b: Any) -> bool:
    return json.dumps(a, sort_keys=True) != json.dumps(b, sort_keys=True)


def audit_report(report: dict[str, Any], episode_data: dict[str, Any] | None = None) -> dict[str, Any]:
    failures: list[str] = []
    warnings: list[str] = []
    shot_summaries: list[dict[str, Any]] = []

    console_errors = report.get("console_errors", [])
    if console_errors:
        failures.append(f"console_errors({len(console_errors)}): {console_errors[:3]}")
    if not report.get("has_qa_hook", False):
        failures.append("missing_window___qaInspectScene_hook")

    shots = report.get("shots", [])
    if not shots:
        failures.append("no_shots_inspected")
    else:
        expected_f0 = shots[0].get("id", "")
        actual_f0 = report.get("frame_zero_shot_id") or shots[0].get("inspectMid", {}).get("frameZeroShotId", "")
        if not actual_f0:
            failures.append("missing_frame_zero_shot_id")
        elif actual_f0 != expected_f0:
            failures.append(f"frame_zero_spoiler: t=0.0 resolved to {actual_f0}, expected {expected_f0}")

    is_25d = bool(
        (episode_data and episode_data.get("mode") == "2.5d")
        or "modes/2.5d" in str(report.get("stage_html", ""))
    )
    ep_shot_map = {
        s.get("id", ""): s for s in (episode_data.get("shots", []) if episode_data else [])
    }

    for sh in shots:
        sid = sh.get("id", "?")
        sset = sh.get("set", "?")
        mid = sh.get("inspectMid", {})
        solids = mid.get("solidColorMaterials", [])
        miss_br = mid.get("missingBumpOrRough", [])
        rig_v = mid.get("rigRoughnessViolations", [])
        backdrop = mid.get("interiorBackdropCheck", {})
        shd = mid.get("shadowStats", {})
        has_ceil = bool(mid.get("setHasCeiling", False))
        actors = mid.get("actorNdc", [])
        fp0 = sh.get("motionFpT0", {})
        fp1 = sh.get("motionFpT1", {})
        bg0 = fp0.get("background", {})
        bg1 = fp1.get("background", {})
        bg_moved = bool(bg0) and bool(bg1) and _fp_diff(bg0, bg1)
        actors_moved = _fp_diff(fp0.get("actors", {}), fp1.get("actors", {}))
        fp_changed = bg_moved or actors_moved

        shot_errs: list[str] = []
        if solids:
            shot_errs.append(f"solidColorMaterials={len(solids)}")
        if miss_br:
            sample_names = [m.get("name", "?") for m in miss_br[:4]]
            shot_errs.append(f"missingBumpOrRough={len(miss_br)} {sample_names}")
        if rig_v:
            shot_errs.append(f"rigRoughnessViolations={len(rig_v)}")
        if not has_ceil:
            shot_errs.append("missing_ceiling")
        if backdrop.get("checked", False) and not backdrop.get("hasVisibleFrontWall", True):
            shot_errs.append(f"interior_backdrop_void(hits={backdrop.get('raysHit', 0)}/{backdrop.get('raysTotal', 3)})")
        if not shd.get("keyCastShadow", False):
            shot_errs.append("keyCastShadow_false")
        if int(shd.get("mapSizeW", 0)) < 1024:
            shot_errs.append(f"shadow_mapSizeW={shd.get('mapSizeW', 0)}<1024")
        if int(shd.get("meshesCasting", 0)) < 5:
            shot_errs.append(f"low_meshesCasting={shd.get('meshesCasting', 0)}")
        if not bg0 or not bg1:
            shot_errs.append("background_fingerprint_empty")
        elif not bg_moved:
            shot_errs.append("background_static_motionFingerprint")
        if not fp_changed:
            shot_errs.append("scene_completely_static")

        bad_actors: list[str] = []
        cropped_actors: list[str] = []
        sub_overlaps: list[str] = []
        for a in actors:
            aid = a.get("id", "?")
            hx = float(a.get("headX", 99))
            hz = float(a.get("headZ", -1))
            mnx = float(a.get("minX", 0))
            mxx = float(a.get("maxX", 0))
            if not a.get("inFrustum", True) or hz <= 0 or abs(hx) > 0.96:
                bad_actors.append(f"{aid}(x={hx},z={hz})")
            if mnx < -1.70 or mxx > 1.70:
                cropped_actors.append(f"{aid}(minX={mnx},maxX={mxx})")
            if a.get("overlapsSubtitleBand", False):
                sub_overlaps.append(f"{aid}(y%={a.get('headScreenYPct')})")
        if bad_actors:
            shot_errs.append(f"actor_out_of_frustum={bad_actors}")
        if cropped_actors:
            shot_errs.append(f"actor_bbox_cropped={cropped_actors}")
        if sub_overlaps:
            shot_errs.append(f"actor_head_in_subtitle_band={sub_overlaps}")

        # Hard 3D/2.5D Spatial / Collision / Grounding / Face-Visibility / Anti-Stub Gates (DP-033, F-008)
        spatial_samples = sh.get("spatialSamples") or []
        if not spatial_samples and mid.get("spatialAudit"):
            spatial_samples = [{"phase": "mid", "t": sh.get("midTime", 0), "audit": mid.get("spatialAudit")}]
        ep_sh = ep_shot_map.get(sid, {})
        if is_25d and not spatial_samples:
            shot_errs.append("STUB_SPATIAL_GUARD: missing spatialAudit payload in 2.5D scene")
        for sp in spatial_samples:
            sa = sp.get("audit")
            if not sa:
                if is_25d:
                    shot_errs.append(f"STUB_SPATIAL_GUARD[{sp.get('phase', '?')}]: empty spatialAudit")
                continue
            ph = sp.get("phase", "?")
            if is_25d:
                if sa.get("solidGuardActive") is not True:
                    shot_errs.append(f"STUB_SPATIAL_GUARD[{ph}]: solidGuardActive !== true (anti-cheat gate F-008)")
                elif int(sa.get("registeredSolidsCount", 0)) <= 0 and not ep_sh.get("emptySet", False):
                    shot_errs.append(f"NO_REGISTERED_SOLIDS[{ph}]: registeredSolidsCount=0 on non-empty 2.5D set")
            for col in sa.get("solidCollisions", []):
                shot_errs.append(
                    f"SOLID_COLLISION[{ph}]: {col.get('actorId')}.{col.get('part')} clips "
                    f"{col.get('solidName')} (depth={col.get('depth')}m)"
                )
            for ov in sa.get("actorOverlaps", []):
                if ov.get("torsoOverlapDepth") is not None:
                    shot_errs.append(
                        f"ACTOR_OVERLAP[{ph}]: {ov.get('actorA')} <-> {ov.get('actorB')} "
                        f"(torsoOverlap={ov.get('torsoOverlapDepth')}m, dist={ov.get('centerDist')}m)"
                    )
                else:
                    shot_errs.append(
                        f"ACTOR_OVERLAP[{ph}]: {ov.get('actorA')} <-> {ov.get('actorB')} "
                        f"(dist={ov.get('centerDist')}m < {ov.get('minAllowed')}m)"
                    )
            for fh in sa.get("faceHidden", []):
                shot_errs.append(
                    f"FACE_HIDDEN[{ph}]: {fh.get('actorId')} ({fh.get('reason')}, "
                    f"pitchDown={fh.get('pitchDownDeg')}deg)"
                )
            for pf in sa.get("propFloating", []):
                shot_errs.append(
                    f"PROP_FLOATING[{ph}]: {pf.get('propName')} on {pf.get('support')} "
                    f"(gap={pf.get('gapM')}m)"
                )
            for hm in sa.get("hairGenderMismatches", []):
                shot_errs.append(
                    f"HAIR_GENDER_MISMATCH[{ph}]: {hm.get('actorId')} uses '{hm.get('hairStyle')}' "
                    f"(expected={hm.get('expectedGender')}, actual={hm.get('actualGender')})"
                )
            for sk in sa.get("actorSunken", []):
                shot_errs.append(
                    f"ACTOR_SUNKEN[{ph}]: {sk.get('actorId')} feet at y={sk.get('footY')}m sink "
                    f"{sk.get('sinkDepthM')}m inside {sk.get('surfaceName')} (topY={sk.get('surfaceTopY')}m)"
                )
            for dr in sa.get("doorNoRecess", []):
                shot_errs.append(
                    f"DOOR_NO_RECESS[{ph}]: open door '{dr.get('doorName')}' "
                    f"(angle={dr.get('openAngleRad')}rad) lacks dark interior recess"
                )
            for wo_win in sa.get("windowOverlaps", []):
                shot_errs.append(
                    f"WINDOW_OVERLAP[{ph}]: '{wo_win.get('windowA')}' overlaps '{wo_win.get('windowB')}' "
                    f"(ovX={wo_win.get('overlapX')}m, ovY={wo_win.get('overlapY')}m, dz={wo_win.get('dz')}m)"
                )
            for wl in sa.get("windowActorLeakedLimbs", []):
                shot_errs.append(
                    f"WINDOW_ACTOR_LEAKED_LIMBS[{ph}]: actor '{wl.get('actorId')}' behind '{wl.get('windowName')}' "
                    f"leaks {wl.get('leakDepthM')}m below sillY={wl.get('sillY')}m without sill clippingPlane"
                )
            for wo in sa.get("walkerOcclusions", []):
                warnings.append(
                    f"{sid} ({sset}): ACTOR_OCCLUDING_WALKER[{ph}]: moving '{wo.get('walkerId')}' "
                    f"passes behind '{wo.get('occluderId')}' head box (ndcDx={wo.get('ndcDx')}, ndcDy={wo.get('ndcDy')})"
                )
            # Engine v5 Forensic Hard Gates (D04, D06, D07, D11, D13, D14, D16, D19, D24)
            for hp in sa.get("heldPropDetached", []):
                shot_errs.append(
                    f"HELD_PROP_DETACHED[{ph}]: prop '{hp.get('propName')}' detached from hand ({hp.get('reason')}, offset={hp.get('offsetDistM')}m)"
                )
            for hn in sa.get("hatchNoCavity", []):
                shot_errs.append(
                    f"HATCH_NO_CAVITY[{ph}]: open hatch '{hn.get('hatchName')}' ({hn.get('reason')})"
                )
            for up in sa.get("unreachablePortals", []):
                shot_errs.append(
                    f"CLIMB_UNREACHABLE_PORTAL[{ph}]: '{up.get('actorId')}' reachY={up.get('actorReachY')}m < hatchY={up.get('hatchY')}m (shortfall={up.get('shortfallM')}m)"
                )
            for fm in sa.get("flashlightMismatches", []):
                shot_errs.append(
                    f"FLASHLIGHT_EMITTER_MISMATCH[{ph}]: '{fm.get('flashlightName')}' alignmentDot={fm.get('alignmentDot')} < 0.98"
                )
            for hb in sa.get("happyBlinkViolations", []):
                shot_errs.append(
                    f"HAPPY_BLINK_IN_DARK_MOOD[{ph}]: '{hb.get('actorId')}' fired happy_arc blink during expr='{hb.get('expr')}'"
                )
            for gp in sa.get("gogglesPoseViolations", []):
                shot_errs.append(
                    f"HAND_FACE_GOGGLES_POSE[{ph}]: '{gp.get('actorId')}' uses banned symmetrical crab-claw pose"
                )
            for mc in sa.get("missingContactAO", []):
                shot_errs.append(
                    f"MISSING_CONTACT_AO[{ph}]: grounded actor '{mc.get('actorId')}' lacks under-sole contact-AO shadow"
                )
            for mp in sa.get("misdirectedPointing", []):
                shot_errs.append(
                    f"MISDIRECTED_POINTING[{ph}]: '{mp.get('actorId')}' ({mp.get('reason')}, dot={mp.get('dot')})"
                )
            for nd in sa.get("narrowDoors", []):
                shot_errs.append(
                    f"DOOR_NARROW_WIDTH[{ph}]: door '{nd.get('doorName')}' width={nd.get('doorWidthM')}m < {nd.get('minWidthM')}m"
                )

        # Frame-1 strict 5% inner actor head margin check (Engine v5 — fixes D14!)
        if ep_sh.get("enforceFrame1Margin", False) or mid.get("engineV5Strict", False):
            for a0 in (sh.get("actorNdcStart") or []):
                hx0 = float(a0.get("headX", 0))
                if abs(hx0) > 0.90:
                    shot_errs.append(
                        f"FRAME1_ACTOR_EDGE_CROP: '{a0.get('id', '?')}' headX={hx0} violates 5% inner frame margin on Frame 1"
                    )

        # Persistent Scene-Graph State Ledger Checks (D08, D19, D20, D25)
        state_samples = sh.get("sceneStateSamples") or []
        if not state_samples and mid.get("sceneStateAudit"):
            state_samples = [{"phase": "mid", "t": sh.get("midTime", 0), "state": mid.get("sceneStateAudit")}]
        for stp in state_samples:
            st = stp.get("state")
            if not isinstance(st, dict):
                continue
            ph = stp.get("phase", "?")
            for pr in st.get("prematureReveals", []):
                shot_errs.append(
                    f"PREMATURE_REVEAL_PROP[{ph}]: '{pr.get('propId')}' visible at t={pr.get('t')}s ({pr.get('earlyBySec')}s before revealAt={pr.get('revealAt')}s)"
                )
            for rh in st.get("rehungRemovedProps", []):
                shot_errs.append(
                    f"REHUNG_REMOVED_PROP[{ph}]: '{rh.get('propId')}' reappeared at t={rh.get('t')}s after removedAt={rh.get('removedAt')}s"
                )
            for eq in st.get("earlyEquippedProps", []):
                shot_errs.append(
                    f"EARLY_EQUIPPED_PROP[{ph}]: '{eq.get('propId')}' visible {eq.get('earlyBySec')}s before narration beat"
                )
            for cr in st.get("clonedRooms", []):
                shot_errs.append(
                    f"CLONED_ROOM_LAYOUT[{ph}]: {cr.get('roomA')} vs {cr.get('roomB')} ({cr.get('detail')})"
                )
            for lm in st.get("locationMismatches", []):
                shot_errs.append(
                    f"LOCATION_MISMATCH[{ph}]: actualSet='{lm.get('actualSet')}' != expectedSet='{lm.get('expectedSet')}' ({lm.get('beat')})"
                )

        # Motivated Lighting & Head-Rim Contrast Engine Checks (D02, D15)
        lstate = mid.get("lightingState")
        if isinstance(lstate, dict) and lstate.get("darkRoom") is True:
            if float(lstate.get("ambientFillNorm", 0)) > 0.14 and int(lstate.get("activeEmittersCount", 0)) == 0:
                shot_errs.append(
                    f"DARK_ROOM_UNMOTIVATED_LIGHT: darkRoom ambientFill={lstate.get('ambientFillNorm')}>0.14 with 0 active emitters"
                )
        for hr in (mid.get("headRimContrast") or []):
            if hr.get("pass") is False:
                shot_errs.append(
                    f"HEAD_BG_CONTRAST_LOW: actor '{hr.get('actorId')}' head-edge rim delta={hr.get('medianDelta')}<0.08 (bgLuma={hr.get('bgMeanLuma')})"
                )

        # 9:16 Safe-Zone UI, Captions & Clean End-Card Checks (D01, D16, D23, D25, D28)
        ui_audit = mid.get("uiSafeZoneAudit")
        if isinstance(ui_audit, dict):
            top_pct = ui_audit.get("topBadgeTopPct")
            if top_pct is not None and float(top_pct) < 14.0:
                shot_errs.append(f"TOP_BADGE_DEADZONE: topBadge sits at {top_pct:.1f}% < 14.0% safe zone")
            if ui_audit.get("captionHasMergedSentence") is True:
                shot_errs.append(f"CAPTION_SENTENCE_MERGE: caption merges sentences ('{ui_audit.get('captionText', '')}')")
            if ui_audit.get("endCardHasInternalCode") is True:
                shot_errs.append(f"END_CARD_INTERNAL_ID_LEAK: end card exposes internal build ID ('{ui_audit.get('endCardText', '')}')")
            for db in (ui_audit.get("diegeticTextBoxes") or []):
                if float(db.get("maxX", 0)) > 0.80 or float(db.get("maxY", 0)) > 0.78:
                    shot_errs.append(
                        f"DIEGETIC_TEXT_DEADZONE: '{db.get('text', '?')}' (maxX={db.get('maxX')}, maxY={db.get('maxY')}) enters platform UI dead zone"
                    )

        # Optional dusk/night luminance & regional wall contrast check (F-010 / F-012)
        luma = mid.get("luminanceCheck")
        if isinstance(luma, dict) and luma.get("meanLuma") is not None:
            mean_l = float(luma.get("meanLuma", 50))
            std_l = float(luma.get("stdLuma", 30))
            is_motivated_dark = isinstance(lstate, dict) and bool(lstate.get("darkRoom"))
            if mean_l < (7.0 if is_motivated_dark else 12.0):
                shot_errs.append(f"CRUSHED_BLACK_FRAME: meanLuma={mean_l:.1f}<12.0 (add E3 bounce fill)")
            if std_l < 10.0 and not is_motivated_dark:
                warnings.append(f"{sid} ({sset}): LOW_CONTRAST_WASH: stdLuma={std_l:.1f}<10.0")
            regs = luma.get("regions")
            if isinstance(regs, dict) and bool(mid.get("isInterior", False)) and not is_motivated_dark:
                ml = float(regs.get("midLeft", 50))
                mc = float(regs.get("midCenter", 50))
                mr = float(regs.get("midRight", 50))
                min_mid = min(ml, mc, mr)
                mid_mean = (ml + mc + mr) / 3.0
                if min_mid < 10.0 and mid_mean < 20.0:
                    shot_errs.append(
                        f"REGIONAL_CRUSHED_BLACK: interior mid-wall crushed dark "
                        f"(midLeft={ml:.1f}, midCenter={mc:.1f}, midRight={mr:.1f}, minMid={min_mid:.1f}<10.0 — add sconce/bounce fill!)"
                    )

        # 2.5D portrait/prop detail & overhead perspective gate (F-001, D25/D29)
        req_persp = ep_sh.get("requiredIllustrationPerspective")
        for pp in mid.get("portraitPropAudit", []) or []:
            if pp.get("usesLockedCutout") is False:
                shot_errs.append(
                    f"PLACEHOLDER_PORTRAIT_PROP: {pp.get('name', '?')} does not use drawLocked25DPortrait()"
                )
            if req_persp and pp.get("perspective") != req_persp:
                shot_errs.append(
                    f"ILLUSTRATION_PERSPECTIVE_MISMATCH: '{pp.get('name', '?')}' perspective='{pp.get('perspective')}' != required '{req_persp}'"
                )

        for e in shot_errs:
            failures.append(f"{sid} ({sset}): {e}")

        shot_summaries.append({
            "id": sid,
            "set": sset,
            "solidCount": len(solids),
            "missingBumpOrRoughCount": len(miss_br),
            "rigViolCount": len(rig_v),
            "setHasCeiling": has_ceil,
            "backdropHits": f"{backdrop.get('raysHit', '-')}/{backdrop.get('raysTotal', '-')}",
            "shadowMapW": shd.get("mapSizeW", 0),
            "meshesCasting": shd.get("meshesCasting", 0),
            "meshesReceiving": shd.get("meshesReceiving", 0),
            "bgMoved": bg_moved,
            "bgKeys": sorted(bg0.keys()),
            "actorsMoved": actors_moved,
            "actors": actors,
            "solidSamples": solids[:3],
            "missingBumpSamples": miss_br[:5],
            "pass": len(shot_errs) == 0,
            "errors": shot_errs,
        })

        # Enforce actor motion on every shot with visible actors (catches frozen lying/standing rigs)
        if actors and not actors_moved:
            msg = "static_actor_pose(actorsMoved=false)"
            shot_errs.append(msg)
            failures.append(f"{sid} ({sset}): {msg}")
            shot_summaries[-1]["pass"] = False

    craft_summary = _audit_episode_craft(report, episode_data, failures, warnings)

    return {
        "episode_id": report.get("episode_id", ""),
        "verdict": "PASS" if not failures else "FAIL",
        "shot_count": len(shots),
        "shots_passed": sum(1 for s in shot_summaries if s["pass"]),
        "console_errors": len(console_errors),
        "craft_gates": craft_summary,
        "failures": failures,
        "warnings": warnings,
        "shots": shot_summaries,
    }


def _vec_dist(a: list[float], b: list[float]) -> float:
    return sum((float(x) - float(y)) ** 2 for x, y in zip(a, b)) ** 0.5


def _audit_episode_craft(
    report: dict[str, Any],
    episode_data: dict[str, Any] | None,
    failures: list[str],
    warnings: list[str],
) -> dict[str, Any]:
    """Cinematic & Motion Craft Gates (DP-022): catches C-tier shortcuts that pass basic tech checks."""
    shots_rep = report.get("shots", [])
    dur_by_id = {
        s.get("id", ""): max(0.05, float(s.get("end", 0)) - float(s.get("start", 0)))
        for s in shots_rep
    }
    max_shot_dur = max(dur_by_id.values()) if dur_by_id else 0.0
    avg_shot_dur = (sum(dur_by_id.values()) / len(dur_by_id)) if dur_by_id else 0.0

    # 1. Shot pacing / stale-hold gate: no shot > 5.5s (forces reaction/angle cuts on longer audio!)
    long_shots: list[str] = []
    for sid, sdur in dur_by_id.items():
        if sdur > 5.5:
            long_shots.append(f"{sid}({sdur:.1f}s)")
            failures.append(f"{sid}: shot_too_long({sdur:.1f}s>5.5s) — split into reaction/insert/angle cuts!")
    if avg_shot_dur > 3.6 and len(dur_by_id) >= 6:
        warnings.append(f"slow_cut_rhythm(avg={avg_shot_dur:.2f}s>3.6s) — add tighter visual beats/cuts")

    if not episode_data:
        return {
            "episode_json_loaded": False,
            "max_shot_dur_s": round(max_shot_dur, 2),
            "avg_shot_dur_s": round(avg_shot_dur, 2),
            "long_shots": long_shots,
        }

    ep_shots = episode_data.get("shots", [])
    single_loc = bool(episode_data.get("single_location", False))
    set_counts: dict[str, int] = {}
    action_counts: dict[str, int] = {}
    total_actor_slots = 0
    treadmills: list[str] = []
    cam_cancels: list[str] = []
    static_cams: list[str] = []

    WALK_ACTIONS = {"walk", "shop_walk"}
    SLOW_WALK_ACTIONS = {"walk_sad"}
    RUN_ACTIONS = {"run", "sprint", "rush", "chase"}
    GENERIC_ACTIONS = {"idle_talk", "caught_freeze"}

    for s in ep_shots:
        sid = s.get("id", "?")
        sset = s.get("set", "?")
        set_counts[sset] = set_counts.get(sset, 0) + 1
        sdur = dur_by_id.get(sid, 2.0)

        cf_pos = s.get("cam_from", {}).get("pos", [0, 0, 0])
        ct_pos = s.get("cam_to", {}).get("pos", [0, 0, 0])
        cf_look = s.get("cam_from", {}).get("look", [0, 0, 0])
        ct_look = s.get("cam_to", {}).get("look", [0, 0, 0])
        cam_move = _vec_dist(cf_pos, ct_pos)
        look_move = _vec_dist(cf_look, ct_look)
        if cam_move < 0.20 and look_move < 0.15:
            static_cams.append(sid)
            warnings.append(f"{sid}: static_camera(cam_move={cam_move:.2f},look_move={look_move:.2f})")

        cam_delta = [float(b) - float(a) for a, b in zip(cf_pos, ct_pos)]

        for aid, a in s.get("actors", {}).items():
            act = a.get("action", "idle_talk")
            action_counts[act] = action_counts.get(act, 0) + 1
            total_actor_slots += 1

            pos = a.get("pos", [0, 0, 0])
            to = a.get("to")
            dist = _vec_dist(pos, to) if to else 0.0
            speed_ups = dist / max(0.1, sdur)

            if act in WALK_ACTIONS:
                min_dist = 0.30 if sdur <= 1.3 else 0.55
                min_spd = 0.28 if sdur <= 1.3 else 0.34
                # Stricter for longer hero walks (>2.0s) so slow creepers fail
                if sdur > 2.0:
                    min_dist, min_spd = 1.10, 0.50
                if dist < min_dist or speed_ups < min_spd:
                    msg = f"{sid}.{aid}({act}: dist={dist:.2f}u, {speed_ups:.2f}u/s)"
                    treadmills.append(msg)
                    failures.append(f"{sid}: treadmill_walk({msg}) — walk must visibly travel (>={min_dist:.2f}u, >={min_spd:.2f}u/s)!")
            elif act in SLOW_WALK_ACTIONS:
                if dist < 0.50 or speed_ups < 0.30:
                    msg = f"{sid}.{aid}({act}: dist={dist:.2f}u, {speed_ups:.2f}u/s)"
                    treadmills.append(msg)
                    failures.append(f"{sid}: treadmill_walk_sad({msg}) — slow walk must still travel (>=0.50u, >=0.30u/s)!")
            elif act in RUN_ACTIONS:
                if dist < 2.20 or speed_ups < 1.35:
                    msg = f"{sid}.{aid}({act}: dist={dist:.2f}u, {speed_ups:.2f}u/s)"
                    treadmills.append(msg)
                    failures.append(f"{sid}: treadmill_run({msg}) — run must visibly sprint (>=2.20u and >=1.35u/s)!")

            # Check if camera tracks in lockstep with a walking/running actor, making motion feel frozen
            if (act in WALK_ACTIONS or act in SLOW_WALK_ACTIONS or act in RUN_ACTIONS) and to and dist >= 0.90:
                act_delta = [float(b) - float(p) for p, b in zip(pos, to)]
                rel_delta = _vec_dist(cam_delta, act_delta)
                if rel_delta < 0.28 * dist:
                    cam_cancels.append(f"{sid}.{aid}(rel={rel_delta:.2f}/{dist:.2f})")
                    warnings.append(
                        f"{sid}: camera_cancels_locomotion({aid} moves {dist:.2f}u, cam tracks in lockstep; angle camera across motion!)"
                    )

    # 3. Action variety / generic-pose spam gate
    generic_slots = sum(action_counts.get(k, 0) for k in GENERIC_ACTIONS)
    generic_pct = (100.0 * generic_slots / total_actor_slots) if total_actor_slots else 0.0
    unique_actions = len(action_counts)
    if total_actor_slots >= 10 and generic_pct > 32.0:
        failures.append(
            f"generic_pose_spam({generic_slots}/{total_actor_slots}={generic_pct:.0f}% > 32% in idle_talk/caught_freeze) — use specific expressive actions!"
        )
    if len(ep_shots) >= 12 and unique_actions < 8:
        failures.append(f"low_action_variety({unique_actions}<8 unique actions across {len(ep_shots)} shots)")

    # 4. Set variety / monotony gate (unless single_location bottle episode)
    max_set_name, max_set_cnt = max(set_counts.items(), key=lambda kv: kv[1]) if set_counts else ("?", 0)
    max_set_pct = (100.0 * max_set_cnt / len(ep_shots)) if ep_shots else 0.0
    if not single_loc and len(ep_shots) >= 10:
        if max_set_pct > 45.0:
            failures.append(
                f"set_monotony({max_set_name}={max_set_cnt}/{len(ep_shots)}={max_set_pct:.0f}% > 45%) — diversify locations or sub-sets!"
            )
        if len(set_counts) < 3:
            warnings.append(f"low_set_variety({len(set_counts)} sets < 3)")

    # 5. Persistent World Cast Continuity Gate (Engine v5 — fixes D22 vanishing co-actor on MCU cuts!)
    # If an actor appears on a set, disappears on an adjacent shot of the EXACT same set without
    # an explicit doorwayExit/leftRoom flag, and reappears on a later shot of that same set -> HARD FAIL!
    vanished_cast: list[str] = []
    if episode_data.get("enforceCastContinuity", False):
        by_set: dict[str, list[tuple[int, dict[str, Any]]]] = {}
        for idx, s in enumerate(ep_shots):
            by_set.setdefault(s.get("set", "?"), []).append((idx, s))
        for sname, s_list in by_set.items():
            for k in range(1, len(s_list) - 1):
                _, prev_s = s_list[k - 1]
                _, cur_s = s_list[k]
                _, next_s = s_list[k + 1]
                if cur_s.get("insertOnly", False) or prev_s.get("allowCastChange", False) or cur_s.get("allowCastChange", False):
                    continue
                prev_a = set((prev_s.get("actors") or {}).keys())
                cur_a = set((cur_s.get("actors") or {}).keys())
                next_a = set((next_s.get("actors") or {}).keys())
                # Only trigger when cur_s has at least one visible actor (MCU cut!) and dropped a co-actor who teleports back
                if cur_a:
                    dropped = (prev_a & next_a) - cur_a
                    for aid in sorted(dropped):
                        msg = f"{cur_s.get('id', '?')} ({sname}): CO_ACTOR_VANISHED_SAME_SET: '{aid}' vanished between {prev_s.get('id', '?')} and {next_s.get('id', '?')} — keep co-actor in scene graph & use virtual camera MCU!"
                        vanished_cast.append(msg)
                        failures.append(msg)

    return {
        "episode_json_loaded": True,
        "max_shot_dur_s": round(max_shot_dur, 2),
        "avg_shot_dur_s": round(avg_shot_dur, 2),
        "long_shots": long_shots,
        "treadmills": treadmills,
        "cam_cancels": cam_cancels,
        "static_cams": static_cams,
        "vanished_cast": vanished_cast,
        "unique_actions": unique_actions,
        "generic_pose_pct": round(generic_pct, 1),
        "distinct_sets": len(set_counts),
        "dominant_set": f"{max_set_name} ({max_set_cnt}/{len(ep_shots)}, {max_set_pct:.0f}%)",
    }


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("--report", default=None, help="Path to qa_env_report.json")
    ap.add_argument("--episode", default=None, help="Episode directory to inspect live with Playwright")
    ap.add_argument("--episode-json", default=None, help="Optional explicit path to episode.json for craft gates")
    ap.add_argument("--json-out", default=None, help="Optional path to save audit summary JSON")
    args = ap.parse_args()

    ep_json_path: Path | None = Path(args.episode_json) if args.episode_json else None
    if args.report:
        rep_p = Path(args.report).resolve()
        raw = json.loads(rep_p.read_text(encoding="utf-8"))
        if ep_json_path is None:
            cand = rep_p.parent.parent.parent / "episode.json"
            if cand.exists():
                ep_json_path = cand
    elif args.episode:
        ep_dir = Path(args.episode).resolve()
        raw = _run_live_inspect(ep_dir)
        if ep_json_path is None and (ep_dir / "episode.json").exists():
            ep_json_path = ep_dir / "episode.json"
    else:
        ap.error("Provide either --report <qa_env_report.json> or --episode <ep_dir>")

    episode_data = json.loads(ep_json_path.read_text(encoding="utf-8")) if (ep_json_path and ep_json_path.exists()) else None
    result = audit_report(raw, episode_data)
    if args.json_out:
        Path(args.json_out).write_text(json.dumps(result, indent=2), encoding="utf-8")

    print(json.dumps(result, indent=2))
    print(f"\n[ENV QA VERDICT] {result['verdict']} | {result['shots_passed']}/{result['shot_count']} shots passed | errors={len(result['failures'])} | warnings={len(result['warnings'])}")
    if result["verdict"] != "PASS":
        sys.exit(1)


if __name__ == "__main__":
    main()

