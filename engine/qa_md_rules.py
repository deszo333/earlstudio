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

CLI:
    python engine/qa_md_rules.py modes/2.5d/stories/<ep_slug>
"""

from __future__ import annotations

import argparse
import json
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


def _find_episode_sets_js(ep: dict[str, Any], repo_root: Path) -> Path | None:
    stage_html = str(ep.get("stage_html", ""))
    m = re.search(r"scene=([a-zA-Z0-9_./-]+)", stage_html)
    if not m:
        return None
    tok = m.group(1).replace("./episodes/", "").replace(".js", "")
    prefix = tok.replace("_scene", "")
    cand = repo_root / "modes" / "2.5d" / "engine" / "web" / "episodes" / f"{prefix}_sets.js"
    return cand if cand.exists() else None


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

    # 3. Shot duration cap <= 5.5s (PRE_FLIGHT §2, AGENT_RULES §2.4)
    shots = ep.get("shots") or []
    long_shots = []
    for s in shots:
        dur = round(float(s.get("end", 0)) - float(s.get("start", 0)), 3)
        if dur > 5.55:
            long_shots.append(f"{s.get('id', '?')}({dur:.2f}s)")
    if long_shots:
        violations.append({
            "code": "SHOT_TOO_LONG",
            "rule_md": "modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md §2 & AGENT_RULES.md §2.4",
            "detail": (
                f"{len(long_shots)} shot(s) exceed the 5.5s maximum duration: {long_shots[:8]}. "
                "Split long holds into crisp 2.5-4.5s sub-cuts with fresh framing/acting!"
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
    lines.append(" Required reading: FAILURE_LEDGER.md | modes/2.5d/AGENT_RULES.md |")
    lines.append("   modes/2.5d/RESOURCE_CATALOG.md | modes/2.5d/design-system/PRE_FLIGHT_ZERO_DEFECT_MEMORY.md")
    lines.append("======================================================================")
    return "\n".join(lines)


def main() -> None:
    ap = argparse.ArgumentParser(description="Enforce Earl Studio repo MD rules in code.")
    ap.add_argument("episode_dir", help="Episode directory path (e.g. modes/2.5d/stories/ep05-sir-noel)")
    ap.add_argument("--json", action="store_true", help="Output raw JSON")
    args = ap.parse_args()
    res = check_md_rules(Path(args.episode_dir))
    if args.json:
        print(json.dumps(res, indent=2))
    else:
        if res["pass"]:
            print(f"[MD-RULE GATE] PASS ({res['episode_dir']}, live_failures={res['live_failure_count']})")
        else:
            print(format_violation_banner(res), file=sys.stderr)
    sys.exit(0 if res["pass"] else 2)


if __name__ == "__main__":
    main()
