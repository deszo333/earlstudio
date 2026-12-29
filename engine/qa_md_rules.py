"""Engine v6 — Code-Enforced Repository MD Rules Gate (`qa_md_rules.py`).

Runs in <0.5s inside `preview_animatic.py`, `qa_episode_gate.py`, and `approval_lock.py`
so ANY agent building an episode is automatically confronted with — and blocked by —
the studio's `.md` rules along the way, regardless of how short the user's prompt was.

Enforced rules (with exact `.md` citations):
  1. `FAILURE_LEDGER.md` Proof-of-Read (`AGENTS.md §0`, `FAILURE_LEDGER.md`):
     - `<ep_dir>/DIRECTOR_RATIONALE.md` MUST exist.
     - MUST cite the current live **Total Recorded Failures** count from `FAILURE_LEDGER.md`.
     - MUST contain `## Complete Prop Inventory` and `## Every-Shot Rationalization`.
  2. Shot Pacing Cap `<= 5.5s` (`PRE_FLIGHT_ZERO_DEFECT_MEMORY.md §2`, `AGENT_RULES.md §2.4`):
     - ZERO shots may exceed `5.5s` (`end - start <= 5.55`).
  3. Zero Literal Thought Bubbles (`AGENTS.md`, `STYLE_BIBLE.md §3`, `AGENT_RULES.md §2.4`):
     - Rejects literal thought/memory bubble meshes (`thoughtBubble`, `rivalBubble`, `memoryBubble`).
  4. Zero Solid Untextured Colors on Environments/Props (`STYLE_BIBLE.md §2-3`, `PRE_FLIGHT §3`):
     - Scans `*_sets.js` for flat untextured `MeshBasicMaterial({ color` or `MeshStandardMaterial({ color`
       without `map:` (ignoring glass/transparent/emissive-bulb lines).
  5. Reuse Kit & Living World (`AGENT_RULES.md §0`, `PRE_FLIGHT §3, §10`):
     - `*_sets.js` MUST import from shared core/theme helpers (`env_25d_helpers.js`, `props_25d_kit.js`, or `themes/`).
     - `*_sets.js` MUST define ambient motion (`updateAmbient` or animated dust/steam/sway).
  6. Genre Declared (`EPISODE_CHECKLIST.md §1`):
     - `episode.json` MUST declare `"genre"`.
  7. Consecutive Static Angle Cap (`PRE_FLIGHT §2`, `AGENT_RULES.md §2.4`):
     - Consecutive shots sharing the same `set`, same actor keys, and nearly identical camera
       `pos` (< 0.65m) + `look` (< 0.45m) MUST NOT exceed `6.5s` combined duration (`CONSECUTIVE_STATIC_ANGLE`).
  8. Whole-Sprite Shake Ban (`FAILURE_LEDGER.md`, `PRE_FLIGHT`):
     - `*_cast.js` and `*_scene.js` MUST NOT apply high-frequency (>= 18 rad/s) root transform
       shaking on `.rotation` / `.position` (`WHOLE_SPRITE_SHAKE_BAN`). Use localized `handTremor` instead.

CLI:
    python engine/qa_md_rules.py modes/2.5d/stories/<ep_slug>
"""

from __future__ import annotations

import argparse
import json
import math
import re
import sys
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent


def get_live_failure_count(repo_root: Path = ROOT_DIR) -> int | None:
    ledger = repo_root / "FAILURE_LEDGER.md"
    if not ledger.exists():
        return None
    txt = ledger.read_text(encoding="utf-8", errors="ignore")
    m = re.search(r"\|\s*\*\*Total Recorded Failures\*\*\s*\|\s*\*\*`?(\d+)`?\*\*\s*\|", txt)
    return int(m.group(1)) if m else None


def _find_episode_js_prefix(ep: dict[str, Any], repo_root: Path) -> tuple[Path, str] | None:
    stage_html = str(ep.get("stage_html", ""))
    m = re.search(r"scene=([a-zA-Z0-9_./-]+)", stage_html)
    if not m:
        return None
    tok = m.group(1).replace("./episodes/", "").replace(".js", "")
    prefix = tok.replace("_scene", "")
    ep_web_dir = repo_root / "modes" / "2.5d" / "engine" / "web" / "episodes"
    return ep_web_dir, prefix


def _find_episode_sets_js(ep: dict[str, Any], repo_root: Path) -> Path | None:
    found = _find_episode_js_prefix(ep, repo_root)
    if not found:
        return None
    ep_web_dir, prefix = found
    cand = ep_web_dir / f"{prefix}_sets.js"
    return cand if cand.exists() else None


def _find_episode_cast_and_scene_js(ep: dict[str, Any], repo_root: Path) -> list[Path]:
    found = _find_episode_js_prefix(ep, repo_root)
    if not found:
        return []
    ep_web_dir, prefix = found
    out: list[Path] = []
    for suffix in ("_cast.js", "_scene.js"):
        cand = ep_web_dir / f"{prefix}{suffix}"
        if cand.exists():
            out.append(cand)
    return out


def _vec3_dist(a: Any, b: Any) -> float | None:
    if not (isinstance(a, (list, tuple)) and isinstance(b, (list, tuple))):
        return None
    if len(a) < 3 or len(b) < 3:
        return None
    try:
        dx = float(a[0]) - float(b[0])
        dy = float(a[1]) - float(b[1])
        dz = float(a[2]) - float(b[2])
    except (TypeError, ValueError):
        return None
    return math.sqrt(dx * dx + dy * dy + dz * dz)


_SHAKE_ASSIGN_RE = re.compile(
    r"(?P<recv>[A-Za-z_$][\w$.]*)\.(?P<prop>rotation|position)\.(?P<axis>[xyz])"
    r"\s*(?:\+|-)?=[^;\n]{0,160}?Math\.(?:sin|cos)\s*\((?P<arg>[^)\n]{1,80})\)"
)
_SHAKE_FREQ_RE = re.compile(
    r"(?:\b[A-Za-z_$]\w*\s*\*\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*\*\s*[A-Za-z_$]\w*\b)"
)
_SHAKE_LOCALIZED_EXEMPT_RE = re.compile(
    r"(handtremor|hand|wrist|finger|cup|mug|steam|dust|particle|flame|spark)",
    re.I,
)


def check_md_rules(ep_dir: Path, repo_root: Path = ROOT_DIR) -> dict[str, Any]:
    ep_dir = ep_dir.resolve()
    violations: list[dict[str, Any]] = []

    ep_json = ep_dir / "episode.json"
    if not ep_json.exists():
        return {
            "pass": False,
            "violations": [{
                "code": "MISSING_EPISODE_JSON",
                "rule_md": "modes/2.5d/EPISODE_CHECKLIST.md",
                "detail": f"Missing {ep_json}",
            }],
        }

    ep = json.loads(ep_json.read_text(encoding="utf-8"))

    # 1. Genre declared
    if not ep.get("genre"):
        violations.append({
            "code": "MISSING_GENRE",
            "rule_md": "modes/2.5d/EPISODE_CHECKLIST.md §Step 1",
            "detail": 'episode.json must declare "genre" (e.g. psychological_horror, grounded_drama, heartwarming_comedy, mystery).',
        })

    # 2. Mandatory DIRECTOR_RATIONALE.md + FAILURE_LEDGER.md proof-of-read + Prop Inventory
    rationale_p = ep_dir / "DIRECTOR_RATIONALE.md"
    live_count = get_live_failure_count(repo_root)
    if not rationale_p.exists():
        violations.append({
            "code": "MISSING_DIRECTOR_RATIONALE",
            "rule_md": "AGENTS.md §0 & FAILURE_LEDGER.md (Mandatory Anti-Skim Rule)",
            "detail": (
                f"Missing {rationale_p.name}. Read FAILURE_LEDGER.md (currently {live_count} recorded failures), "
                "modes/2.5d/RESOURCE_CATALOG.md, and modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md, "
                "then write DIRECTOR_RATIONALE.md with Failure-Ledger Acknowledgment, Complete Prop Inventory, "
                "and Every-Shot Rationalization BEFORE rendering!"
            ),
        })
    else:
        rtxt = rationale_p.read_text(encoding="utf-8", errors="ignore")
        if live_count is not None and str(live_count) not in rtxt:
            violations.append({
                "code": "STALE_FAILURE_LEDGER_ACK",
                "rule_md": "AGENTS.md §0 & FAILURE_LEDGER.md",
                "detail": f"DIRECTOR_RATIONALE.md does not cite current Total Recorded Failures count ({live_count}). Re-read FAILURE_LEDGER.md.",
            })
        if "prop inventory" not in rtxt.lower():
            violations.append({
                "code": "MISSING_PROP_INVENTORY",
                "rule_md": "AGENTS.md §0 & PRE_FLIGHT_ZERO_DEFECT_MEMORY.md §8 (Zero-Neglect Law)",
                "detail": "DIRECTOR_RATIONALE.md must include a 'Complete Prop Inventory' detailing every visible hero & secondary prop.",
            })
        if "shot" not in rtxt.lower() or "rational" not in rtxt.lower():
            violations.append({
                "code": "MISSING_SHOT_RATIONALIZATION",
                "rule_md": "AGENTS.md §0 & modes/2.5d/AGENT_RULES.md §0",
                "detail": "DIRECTOR_RATIONALE.md must include 'Every-Shot Rationalization'.",
            })
        if "e3_connected_diorama_standard" not in rtxt.lower():
            violations.append({
                "code": "MISSING_E3_DIORAMA_STANDARD_ACK",
                "rule_md": "AGENTS.md & modes/2.5d/design-system/E3_CONNECTED_DIORAMA_STANDARD.md",
                "detail": "DIRECTOR_RATIONALE.md must acknowledge E3_CONNECTED_DIORAMA_STANDARD.md (Upgraded Ang Mantsa matte-PBR diorama + Inspector workflow).",
            })

    # 2b. Repo-wide MD sync checks (HANDOVER.md + DECISIONS_25D.md)
    handover_p = repo_root / "modes" / "2.5d" / "HANDOVER.md"
    if handover_p.exists() and live_count is not None:
        htxt = handover_p.read_text(encoding="utf-8", errors="ignore")
        if str(live_count) not in htxt:
            violations.append({
                "code": "STALE_HANDOVER_MD",
                "rule_md": "modes/2.5d/HANDOVER.md & modes/2.5d/AGENT_RULES.md §2.7",
                "detail": f"modes/2.5d/HANDOVER.md does not cite current live failure count ({live_count}). Update HANDOVER.md!",
            })
    decisions_p = repo_root / "modes" / "2.5d" / "DECISIONS_25D.md"
    if decisions_p.exists():
        dtxt = decisions_p.read_text(encoding="utf-8", errors="ignore").lower()
        ep_slug = ep_dir.name.lower()
        ep_prefix = ep_slug.split("-")[0]  # e.g. ep05
        if ep_slug not in dtxt and ep_prefix not in dtxt:
            violations.append({
                "code": "MISSING_DECISIONS_25D_ENTRY",
                "rule_md": "modes/2.5d/DECISIONS_25D.md & modes/2.5d/AGENT_RULES.md §2.7",
                "detail": f"modes/2.5d/DECISIONS_25D.md has no DP25-XXX decision logged for '{ep_slug}'. Log your architecture decision!",
            })

    # 3. Shot duration cap <= 5.5s AND actor-less insert shot cap <= 4.2s
    shots = ep.get("shots") or []
    long_shots = []
    long_inserts = []
    for s in shots:
        dur = round(float(s.get("end", 0)) - float(s.get("start", 0)), 3)
        if dur > 5.55:
            long_shots.append(f"{s.get('id', '?')}({dur:.2f}s)")
        elif not (s.get("actors") or {}) and dur > 4.25:
            long_inserts.append(f"{s.get('id', '?')}({dur:.2f}s)")
    if long_inserts:
        violations.append({
            "code": "INSERT_SHOT_TOO_LONG",
            "rule_md": "modes/2.5d/design-system/E3_CONNECTED_DIORAMA_STANDARD.md §3 & FAILURE_LEDGER.md (F-028)",
            "detail": (
                f"{len(long_inserts)} actor-less insert shot(s) exceed 4.2s: {long_inserts[:6]}. "
                "Keep clock/bill/object inserts crisp (1.5-3.5s) and cut to the character while describing them!"
            ),
        })
    if long_shots:
        violations.append({
            "code": "SHOT_TOO_LONG",
            "rule_md": "modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md §2 & AGENT_RULES.md §2.4",
            "detail": (
                f"{len(long_shots)} shot(s) exceed the 5.5s maximum duration: {long_shots[:8]}. "
                "Split long holds into crisp 2.5-4.5s sub-cuts with fresh framing/acting!"
            ),
        })

    # 3b. Consecutive static angle hold > 6.5s (prevents long static holds disguised as sub-cuts)
    static_runs: list[str] = []
    if len(shots) >= 2:
        run_shots: list[dict[str, Any]] = [shots[0]]
        run_dur = max(0.0, float(shots[0].get("end", 0)) - float(shots[0].get("start", 0)))

        def _flush_static_run(r_shots: list[dict[str, Any]], r_dur: float) -> None:
            if len(r_shots) >= 2 and r_dur > 6.5:
                ids = "+".join(str(x.get("id", "?")) for x in r_shots)
                static_runs.append(f"{ids}({r_dur:.2f}s)")

        for curr in shots[1:]:
            prev = run_shots[-1]
            curr_dur = max(0.0, float(curr.get("end", 0)) - float(curr.get("start", 0)))
            same_set = prev.get("set") == curr.get("set")
            prev_actors = set((prev.get("actors") or {}).keys())
            curr_actors = set((curr.get("actors") or {}).keys())
            same_actors = prev_actors == curr_actors

            prev_cam = prev.get("cam_to") or prev.get("cam_from") or {}
            curr_cam = curr.get("cam_from") or curr.get("cam_to") or {}
            pos_delta = _vec3_dist(prev_cam.get("pos"), curr_cam.get("pos"))
            look_delta = _vec3_dist(prev_cam.get("look"), curr_cam.get("look"))

            is_static_cont = (
                same_set
                and same_actors
                and pos_delta is not None
                and look_delta is not None
                and pos_delta < 0.65
                and look_delta < 0.45
            )
            if is_static_cont:
                run_shots.append(curr)
                run_dur += curr_dur
            else:
                _flush_static_run(run_shots, run_dur)
                run_shots = [curr]
                run_dur = curr_dur
        _flush_static_run(run_shots, run_dur)

    if static_runs:
        violations.append({
            "code": "CONSECUTIVE_STATIC_ANGLE",
            "rule_md": "modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md §2 & AGENT_RULES.md §2.4",
            "detail": (
                f"{len(static_runs)} consecutive static-angle run(s) exceed 6.5s combined duration: "
                f"{static_runs[:6]}. Change camera angle (pos >= 0.65m or look >= 0.45m), "
                "switch set, or change framing/cast between sub-cuts!"
            ),
        })

    # 4. Inspect bespoke *_sets.js (if present) for Zero Solid Colors, Thought Bubbles, and Library Reuse
    sets_js = _find_episode_sets_js(ep, repo_root)
    if sets_js is not None:
        stxt = sets_js.read_text(encoding="utf-8", errors="ignore")
        # Strip comments
        cleaned = re.sub(r"/\*.*?\*/", "", stxt, flags=re.S)
        cleaned = re.sub(r"//.*", "", cleaned)

        # 4a. Zero literal thought/memory bubbles
        m_bub = re.search(r"\b(thoughtBubble|rivalBubble|memoryBubble)\b", cleaned)
        if m_bub:
            violations.append({
                "code": "LITERAL_THOUGHT_BUBBLE_BANNED",
                "rule_md": "AGENTS.md & modes/2.5d/design-system/STYLE_BIBLE.md §3",
                "detail": f"Found banned literal thought/memory bubble '{m_bub.group(1)}' in {sets_js.name}. Use a real visual cut/flashback instead.",
            })

        # 4a2. Ban object-arg bug on makeSmoothMattePlasterMat({ ... }) which silently turns walls pure white (F-028)
        scan_files = [(sets_js.name, cleaned)]
        city_js = repo_root / "modes" / "2.5d" / "engine" / "web" / "core" / "city3d_stage.js"
        if "city3d_stage.js" in stxt and city_js.exists():
            ctxt = re.sub(r"/\*.*?\*/", "", city_js.read_text(encoding="utf-8", errors="ignore"), flags=re.S)
            ctxt = re.sub(r"//.*", "", ctxt)
            scan_files.append((city_js.name, ctxt))
        for fname, src in scan_files:
            if re.search(r"makeSmoothMattePlasterMat\s*\(\s*\{", src):
                violations.append({
                    "code": "PLASTER_MAT_OBJECT_ARG_BUG",
                    "rule_md": "modes/2.5d/design-system/E3_CONNECTED_DIORAMA_STANDARD.md §1 & FAILURE_LEDGER.md (F-028)",
                    "detail": (
                        f"Found makeSmoothMattePlasterMat({{ ... }}) in {fname}. "
                        "First argument MUST be a numeric hex (e.g. 0x9c8b73), otherwise Three.js renders pure white untextured walls!"
                    ),
                })

        # 4b. Zero flat untextured solid-color MeshStandardMaterial / MeshBasicMaterial (except transparent/glass/emissive/dark-metal)
        flat_hits = 0
        for m_mat in re.finditer(r"new\s+THREE\.Mesh(?:Standard|Basic)Material\s*\(\s*\{([^}]{1,360})\}\s*\)", cleaned):
            body = m_mat.group(1)
            has_map = bool(re.search(r"\bmap\s*:", body))
            is_exempt = bool(re.search(r"\b(transparent\s*:\s*true|emissiveIntensity|metalness\s*:\s*0\.[4-9]|opacity\s*:)\b", body))
            if not has_map and not is_exempt and re.search(r"\bcolor\s*:", body):
                flat_hits += 1
        if flat_hits > 0:
            violations.append({
                "code": "SOLID_UNTEXTURED_MATERIAL",
                "rule_md": "modes/2.5d/design-system/STYLE_BIBLE.md §2-3 & PRE_FLIGHT_ZERO_DEFECT_MEMORY.md §3",
                "detail": (
                    f"Found {flat_hits} untextured solid-color MeshStandardMaterial/MeshBasicMaterial call(s) in {sets_js.name}. "
                    "ZERO solid flat untextured colors allowed — use makeCanvasPBR / PBR texture maps on every environment & prop surface!"
                ),
            })

        # 4c. Living environment / ambient motion check
        if not re.search(r"\b(updateAmbient|dustMotes|steam|sway|buildDriftingClouds|buildRainStreaks|buildWindowLightShaft)\b", cleaned):
            violations.append({
                "code": "NO_AMBIENT_MOTION",
                "rule_md": "modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md §3",
                "detail": f"{sets_js.name} has no ambient living motion (updateAmbient / dustMotes / steam / light shafts / swaying lamps).",
            })

        # 4d. Must import shared library helpers (prevent crude scratch-box rebuilding)
        if not re.search(r"(props_25d_kit\.js|env_25d_helpers\.js|themes/)", stxt):
            violations.append({
                "code": "NO_SHARED_LIBRARY_REUSE",
                "rule_md": "modes/2.5d/AGENT_RULES.md §0 & modes/2.5d/RESOURCE_CATALOG.md",
                "detail": f"{sets_js.name} does not import from props_25d_kit.js, env_25d_helpers.js, or themes/. Read RESOURCE_CATALOG.md first!",
            })

    # 5. Scan *_cast.js and *_scene.js for banned high-frequency whole-sprite root transform shaking
    shake_hits: list[str] = []
    for js_path in _find_episode_cast_and_scene_js(ep, repo_root):
        jtxt = js_path.read_text(encoding="utf-8", errors="ignore")
        jcleaned = re.sub(r"/\*.*?\*/", "", jtxt, flags=re.S)
        jcleaned = re.sub(r"//.*", "", jcleaned)
        for m_sh in _SHAKE_ASSIGN_RE.finditer(jcleaned):
            recv = m_sh.group("recv")
            if _SHAKE_LOCALIZED_EXEMPT_RE.search(recv):
                continue
            arg = m_sh.group("arg")
            max_freq = 0.0
            for m_fr in _SHAKE_FREQ_RE.finditer(arg):
                val = float(m_fr.group(1) or m_fr.group(2))
                if val > max_freq:
                    max_freq = val
            if max_freq >= 18.0:
                shake_hits.append(
                    f"{js_path.name}:{recv}.{m_sh.group('prop')}.{m_sh.group('axis')}({max_freq:g} rad/s)"
                )
    if shake_hits:
        violations.append({
            "code": "WHOLE_SPRITE_SHAKE_BAN",
            "rule_md": "FAILURE_LEDGER.md & modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md",
            "detail": (
                f"Found {len(shake_hits)} high-frequency (>= 18 rad/s) whole-sprite root transform shake(s): "
                f"{shake_hits[:5]}. Whole-sprite shaking is BANNED — use localized `handTremor` instead!"
            ),
        })

    return {
        "pass": len(violations) == 0,
        "episode_dir": ep_dir.as_posix(),
        "live_failure_count": live_count,
        "violation_count": len(violations),
        "violations": violations,
    }


def format_violation_banner(res: dict[str, Any]) -> str:
    lines = [
        "======================================================================",
        " [EARL STUDIO MD-RULE GATE BLOCKED] READ THE REPO MDs BEFORE CONTINUING",
        "======================================================================",
    ]
    for i, v in enumerate(res.get("violations", []), 1):
        lines.append(f" {i}. [{v['code']}] ({v['rule_md']})")
        lines.append(f"    -> {v['detail']}")
    lines.append(" Mandatory MD Backtrack Checklist (GO BACK & READ BEFORE RE-RUNNING):")
    lines.append("   [ ] FAILURE_LEDGER.md (check live count & log new F-XXX on any defect)")
    lines.append("   [ ] modes/2.5d/design-system/E3_CONNECTED_DIORAMA_STANDARD.md (Ang Mantsa matte-PBR recipe)")
    lines.append("   [ ] modes/2.5d/design-system/VISUAL_INSPECTOR_AGENT_PROMPT.md (run generate_qa_pack.py -> visual-inspector!)")
    lines.append("   [ ] modes/2.5d/DECISIONS_25D.md & modes/2.5d/RESOURCE_CATALOG.md")
    lines.append("======================================================================")
    return "\n".join(lines)


def check_role2_scorecard(ep_dir: Path) -> dict[str, Any] | None:
    sc_path = ep_dir / "qa_scorecard.json"
    if not sc_path.exists():
        return {
            "code": "MISSING_ROLE2_SCORECARD",
            "rule_md": "modes/2.5d/design-system/VISUAL_INSPECTOR_AGENT_PROMPT.md",
            "detail": (
                f"Missing {sc_path.name}. Run `python engine/generate_qa_pack.py <ep_dir>` and spawn a fresh "
                "`visual-inspector` subagent using `modes/2.5d/design-system/VISUAL_INSPECTOR_AGENT_PROMPT.md`!"
            ),
        }
    try:
        sc = json.loads(sc_path.read_text(encoding="utf-8"))
    except Exception as exc:
        return {
            "code": "INVALID_ROLE2_SCORECARD",
            "rule_md": "modes/2.5d/design-system/VISUAL_INSPECTOR_AGENT_PROMPT.md",
            "detail": f"Corrupt qa_scorecard.json: {exc}",
        }
    grade = str(sc.get("grade") or "").strip().upper()
    p0 = int(sc.get("p0_count") or 0)
    if p0 > 0 or not grade.startswith("A"):
        return {
            "code": "ROLE2_GRADE_BELOW_A",
            "rule_md": "modes/2.5d/design-system/VISUAL_INSPECTOR_AGENT_PROMPT.md",
            "detail": f"visual-inspector graded this episode '{grade or 'MISSING'}' (p0={p0}). ONLY Grade A-/A/A+ with 0 P0s is PASS (GO signal)!",
        }
    return None


def main() -> None:
    ap = argparse.ArgumentParser(description="Enforce ALL Earl Studio repo MD rules & Role-2 scorecard in code.")
    ap.add_argument("episode_dir", help="Episode directory path (e.g. modes/2.5d/stories/ep05-sir-noel)")
    ap.add_argument("--draft", action="store_true", help="Allow pre-QA draft check without Role-2 qa_scorecard.json")
    ap.add_argument("--json", action="store_true", help="Output raw JSON")
    args = ap.parse_args()
    res = check_md_rules(Path(args.episode_dir))
    if not args.draft:
        sc_viol = check_role2_scorecard(Path(args.episode_dir).resolve())
        if sc_viol:
            res["violations"].append(sc_viol)
            res["violation_count"] = len(res["violations"])
            res["pass"] = False
    if args.json:
        print(json.dumps(res, indent=2))
    else:
        if res["pass"]:
            print(f"[MD-RULE GATE] PASS ({res['episode_dir']}, live_failures={res['live_failure_count']}, role2_scorecard={'SKIPPED(draft)' if args.draft else 'GRADE_A_VERIFIED'})")
        else:
            print(format_violation_banner(res), file=sys.stderr)
    sys.exit(0 if res["pass"] else 2)


if __name__ == "__main__":
    main()
