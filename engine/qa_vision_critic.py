"""Engine v6 (M2) — Hardened Blind Captions-OFF Multimodal Vision-Critic Gate.

Design laws (Blueprint v6 Round 3):
  - Reject and rank ONLY — NEVER auto-approve on its own!
  - Blind reverse-captioning first (no script/code/author notes shown to the vision call),
    followed by a separate text-only comparison against the approved beat sheet's "must see".
  - Binary checks only (`CRAFT_PASS`, `EXPRESSION_PASS`, `COMPOSITION_PASS`, `CONTINUITY_PASS`)
    requiring a concrete marked region / evidence string for every FAIL.
  - Known-bad decoy injection: every critic batch includes >= 1 known-bad decoy frame;
    if ANY decoy passes (`decoy_passed == True`), the ENTIRE critic run is VOID (`CRITIC_DECOY_PASSED_VOID`)!
  - Hard loop cap: max 2 automated repair attempts per shot before escalating to human.
"""

from __future__ import annotations

import re
from typing import Any

MAX_REPAIR_ATTEMPTS = 2


def compare_blind_description_to_must_see(
    blind_desc: str,
    must_see_keywords: list[str],
    min_keyword_hit_ratio: float = 0.5,
) -> dict[str, Any]:
    """Separate text-only comparison of a blind visual description against the beat sheet's 'must see'."""
    if not must_see_keywords:
        return {
            "pass": False,
            "hit_ratio": 0.0,
            "missing": [],
            "violations": [{"code": "VISION_CRITIC_EMPTY_MUST_SEE", "detail": "0 must-see terms specified"}],
        }
    low = (blind_desc or "").lower()
    tokens = set(re.findall(r"[a-z0-9_]+", low))
    hits = []
    missing = []
    for kw in must_see_keywords:
        k = kw.strip().lower()
        if not k:
            continue
        if k in low or k in tokens:
            hits.append(k)
        else:
            missing.append(k)

    total = max(1, len(hits) + len(missing))
    ratio = len(hits) / total
    violations: list[dict[str, Any]] = []
    if ratio < min_keyword_hit_ratio:
        violations.append({
            "code": "VISION_CRITIC_SCRIPT_MISMATCH",
            "detail": f"blind description matched {len(hits)}/{total} must-see cues (missing={missing})",
        })
    return {
        "pass": len(violations) == 0,
        "hit_ratio": round(ratio, 3),
        "hits": hits,
        "missing": missing,
        "violations": violations,
    }


def evaluate_critic_batch(
    shot_judgments: list[dict[str, Any]],
    decoy_judgments: list[dict[str, Any]],
) -> dict[str, Any]:
    """Validate a batch of Vision-Critic judgments with decoy integrity + evidence-only rejection."""
    violations: list[dict[str, Any]] = []

    # Zero-trust decoy guard: if no decoys were injected OR any known-bad decoy passed -> VOID!
    if not decoy_judgments:
        violations.append({
            "code": "CRITIC_NO_DECOYS_VOID",
            "detail": "0 known-bad decoys injected; critic run voided",
        })
    for dec in decoy_judgments:
        if bool(dec.get("craft_pass", False)) and bool(dec.get("script_match_pass", False)):
            violations.append({
                "code": "CRITIC_DECOY_PASSED_VOID",
                "decoy_id": dec.get("id", "?"),
                "detail": f"known-bad decoy '{dec.get('id', '?')}' falsely passed — entire critic run VOID!",
            })

    if not shot_judgments:
        violations.append({"code": "CRITIC_ZERO_SHOTS", "detail": "0 shot judgments provided"})

    escalate_to_human: list[str] = []
    for sj in shot_judgments:
        sid = str(sj.get("shot_id", "?"))
        attempts = int(sj.get("repair_attempt", 0))
        if attempts > MAX_REPAIR_ATTEMPTS:
            escalate_to_human.append(sid)
            violations.append({
                "code": "CRITIC_MAX_REPAIRS_EXCEEDED",
                "shot_id": sid,
                "detail": f"shot {sid} exceeded max {MAX_REPAIR_ATTEMPTS} auto-repair attempts -> escalate to human",
            })

        # Blind reverse-caption check against beat sheet's "must see"
        if "blind_description" in sj and "must_see" in sj:
            sm = compare_blind_description_to_must_see(sj["blind_description"], sj["must_see"])
            if not sm["pass"]:
                for v in sm["violations"]:
                    violations.append({**v, "shot_id": sid})

        # Binary craft / expression / composition / continuity checks
        for flag, code in (
            ("craft_pass", "VISION_CRITIC_CRAFT_FAIL"),
            ("expression_pass", "VISION_CRITIC_EXPRESSION_FAIL"),
            ("composition_pass", "VISION_CRITIC_COMPOSITION_FAIL"),
            ("continuity_pass", "VISION_CRITIC_CONTINUITY_FAIL"),
        ):
            if sj.get(flag) is False:
                region = sj.get("marked_region")
                evidence = str(sj.get("evidence", "")).strip()
                violations.append({
                    "code": code,
                    "shot_id": sid,
                    "marked_region": region,
                    "detail": evidence or f"{flag}=False without evidence",
                })

    return {
        "pass": len(violations) == 0,
        "role": "reject_and_rank_only_never_final_approve",
        "shots_checked": len(shot_judgments),
        "decoys_checked": len(decoy_judgments),
        "escalate_to_human": escalate_to_human,
        "violations": violations,
    }
