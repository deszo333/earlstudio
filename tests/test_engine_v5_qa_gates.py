#!/usr/bin/env python3
"""Permanent Adversarial Negative Test Suite for ALL Engine v5 Forensic Hard QA Gates.

Run directly:
    python tests/test_engine_v5_qa_gates.py

Also invoked automatically by `engine/validate_library.py` so no Engine v5 QA gate can
silently regress or become a no-op stub.
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT_DIR / "engine"))

import qa_env_audit  # noqa: E402


def clean_shot(sid="S01", sset="test_room", sa_patch=None, state_patch=None, mid_patch=None, start_ndc=None):
    sa = {
        "solidGuardActive": True,
        "registeredSolidsCount": 4,
        "solidCollisions": [],
        "actorOverlaps": [],
        "faceHidden": [],
        "propFloating": [],
        "hairGenderMismatches": [],
        "actorSunken": [],
        "doorNoRecess": [],
        "windowOverlaps": [],
        "windowActorLeakedLimbs": [],
        "walkerOcclusions": [],
        "heldPropDetached": [],
        "hatchNoCavity": [],
        "unreachablePortals": [],
        "flashlightMismatches": [],
        "happyBlinkViolations": [],
        "gogglesPoseViolations": [],
        "missingContactAO": [],
        "misdirectedPointing": [],
        "narrowDoors": [],
    }
    if sa_patch:
        sa.update(sa_patch)
    st = {
        "ledgerActive": True,
        "prematureReveals": [],
        "rehungRemovedProps": [],
        "earlyEquippedProps": [],
        "clonedRooms": [],
        "locationMismatches": [],
    }
    if state_patch:
        st.update(state_patch)
    mid = {
        "isInterior": True,
        "engineV5Strict": True,
        "spatialAudit": sa,
        "sceneStateAudit": st,
        "lightingState": {"darkRoom": False, "ambientFillNorm": 0.5, "activeEmittersCount": 2},
        "headRimContrast": [{"actorId": "narrator", "medianDelta": 0.18, "bgMeanLuma": 28.0, "pass": True}],
        "uiSafeZoneAudit": {
            "topBadgeTopPct": 15.0,
            "captionHasMergedSentence": False,
            "endCardHasInternalCode": False,
            "diegeticTextBoxes": [],
        },
        "luminanceCheck": {
            "meanLuma": 44.0,
            "stdLuma": 26.0,
            "regions": {"midLeft": 28, "midCenter": 32, "midRight": 26},
        },
        "setHasCeiling": True,
        "actorNdc": [],
        "portraitPropAudit": [],
        "shadowStats": {"keyCastShadow": True, "mapSizeW": 2048, "meshesCasting": 12, "meshesReceiving": 12},
    }
    if mid_patch:
        mid.update(mid_patch)
    return {
        "id": sid,
        "set": sset,
        "start": 0.0,
        "end": 2.0,
        "inspectMid": mid,
        "actorNdcStart": start_ndc or [],
        "motionFpT0": {"background": {"x": 1.0}, "actors": {}},
        "motionFpT1": {"background": {"x": 1.4}, "actors": {}},
    }


def run_case(shots, ep_data=None):
    return qa_env_audit.audit_report(
        {
            "has_qa_hook": True,
            "frame_zero_shot_id": shots[0]["id"],
            "stage_html": "modes/2.5d/engine/web/stage_25d.html?scene=test_scene",
            "shots": shots,
        },
        ep_data,
    )


def run_all_tests() -> tuple[bool, int, list[str]]:
    errors: list[str] = []

    # 0. Control clean PASS
    c0 = run_case([clean_shot()])
    if c0["verdict"] != "PASS":
        errors.append(f"Clean control failed: {c0['failures']}")

    cases = [
        (
            "HELD_PROP_DETACHED",
            [clean_shot(sa_patch={"heldPropDetached": [{"propName": "photo", "offsetDistM": 0.19, "reason": "offset_exceeds_hand_socket_14cm"}]})],
            None,
        ),
        (
            "HELD_PROP_DETACHED",
            [clean_shot(sa_patch={"heldPropDetached": [{"propName": "mug", "offsetDistM": 0.13, "reason": "palm_to_prop_air_gap_exceeds_9cm"}]})],
            None,
        ),
        (
            "HATCH_NO_CAVITY",
            [clean_shot(sa_patch={"hatchNoCavity": [{"hatchName": "hatch", "openAngleRad": 1.2, "reason": "solid_unpunched_ceiling"}]})],
            None,
        ),
        (
            "CLIMB_UNREACHABLE_PORTAL",
            [clean_shot(sa_patch={"unreachablePortals": [{"actorId": "narrator", "hatchName": "hatch", "actorReachY": 3.1, "hatchY": 4.85, "shortfallM": 1.75}]})],
            None,
        ),
        (
            "FLASHLIGHT_EMITTER_MISMATCH",
            [clean_shot(sa_patch={"flashlightMismatches": [{"flashlightName": "fl", "alignmentDot": -0.92}]})],
            None,
        ),
        (
            "HAPPY_BLINK_IN_DARK_MOOD",
            [clean_shot(sa_patch={"happyBlinkViolations": [{"actorId": "ate_bea", "expr": "scared", "blinkStyle": "happy_arc"}]})],
            None,
        ),
        (
            "HAND_FACE_GOGGLES_POSE",
            [clean_shot(sa_patch={"gogglesPoseViolations": [{"actorId": "ate_bea", "pose": "hold_face"}]})],
            None,
        ),
        (
            "MISSING_CONTACT_AO",
            [clean_shot(sa_patch={"missingContactAO": [{"actorId": "narrator"}]})],
            None,
        ),
        (
            "MISDIRECTED_POINTING",
            [clean_shot(sa_patch={"misdirectedPointing": [{"actorId": "narrator", "reason": "pointing_directly_at_coactor_ate_bea", "dot": 0.96}]})],
            None,
        ),
        (
            "DOOR_NARROW_WIDTH",
            [clean_shot(sa_patch={"narrowDoors": [{"doorName": "topDoor", "doorWidthM": 0.52, "minWidthM": 0.95}]})],
            None,
        ),
        (
            "FRAME1_ACTOR_EDGE_CROP",
            [clean_shot(start_ndc=[{"id": "narrator", "headX": -0.95, "headZ": 0.95}])],
            None,
        ),
        (
            "PREMATURE_REVEAL_PROP",
            [clean_shot(state_patch={"prematureReveals": [{"propId": "kids_sketch", "t": 39.5, "revealAt": 44.5, "earlyBySec": 5.0}]})],
            None,
        ),
        (
            "REHUNG_REMOVED_PROP",
            [clean_shot(state_patch={"rehungRemovedProps": [{"propId": "family_portrait", "t": 41.0, "removedAt": 6.25}]})],
            None,
        ),
        (
            "EARLY_EQUIPPED_PROP",
            [clean_shot(state_patch={"earlyEquippedProps": [{"propId": "flashlight", "t": 28.0, "equippedAt": 29.0, "earlyBySec": 1.0}]})],
            None,
        ),
        (
            "DARK_ROOM_UNMOTIVATED_LIGHT",
            [clean_shot(mid_patch={"lightingState": {"darkRoom": True, "ambientFillNorm": 0.45, "activeEmittersCount": 0}})],
            None,
        ),
        (
            "HEAD_BG_CONTRAST_LOW",
            [clean_shot(mid_patch={"headRimContrast": [{"actorId": "narrator", "medianDelta": 0.03, "bgMeanLuma": 8.0, "pass": False}]})],
            None,
        ),
        (
            "TOP_BADGE_DEADZONE",
            [clean_shot(mid_patch={"uiSafeZoneAudit": {"topBadgeTopPct": 5.0}})],
            None,
        ),
        (
            "CAPTION_SENTENCE_MERGE",
            [clean_shot(mid_patch={"uiSafeZoneAudit": {"captionHasMergedSentence": True, "captionText": "NAMIN. PLANO"}})],
            None,
        ),
        (
            "END_CARD_INTERNAL_ID_LEAK",
            [clean_shot(mid_patch={"uiSafeZoneAudit": {"endCardHasInternalCode": True, "endCardText": "Earl Studio 2.5D (H1 x E3)"}})],
            None,
        ),
        (
            "DIEGETIC_TEXT_DEADZONE",
            [clean_shot(mid_patch={"uiSafeZoneAudit": {"diegeticTextBoxes": [{"text": "Peb. 1998", "maxX": 0.96, "maxY": 0.88}]}})],
            None,
        ),
        (
            "ILLUSTRATION_PERSPECTIVE_MISMATCH",
            [clean_shot("S18", mid_patch={"portraitPropAudit": [{"name": "sketch1", "usesLockedCutout": True, "perspective": "FRONT_0"}]})],
            {
                "mode": "2.5d",
                "shots": [
                    {
                        "id": "S18",
                        "set": "test_room",
                        "requiredIllustrationPerspective": "TOP_DOWN_90",
                        "cam_from": {"pos": [0, 1, 3], "look": [0, 1, 0]},
                        "cam_to": {"pos": [0.5, 1, 3], "look": [0, 1, 0]},
                        "actors": {},
                    }
                ],
            },
        ),
        (
            "CO_ACTOR_VANISHED_SAME_SET",
            [clean_shot("S16", "dining"), clean_shot("S17", "dining"), clean_shot("S20", "dining")],
            {
                "mode": "2.5d",
                "enforceCastContinuity": True,
                "shots": [
                    {"id": "S16", "set": "dining", "cam_from": {"pos": [0, 1, 4], "look": [0, 1, 0]}, "cam_to": {"pos": [0.5, 1, 4], "look": [0, 1, 0]}, "actors": {"narrator": {}, "ate_bea": {}}},
                    {"id": "S17", "set": "dining", "cam_from": {"pos": [0, 1, 3], "look": [0, 1, 0]}, "cam_to": {"pos": [0.5, 1, 3], "look": [0, 1, 0]}, "actors": {"narrator": {}}},
                    {"id": "S20", "set": "dining", "cam_from": {"pos": [0, 1, 4], "look": [0, 1, 0]}, "cam_to": {"pos": [0.5, 1, 4], "look": [0, 1, 0]}, "actors": {"narrator": {}, "ate_bea": {}}},
                ],
            },
        ),
    ]

    for expected_code, shots, ep in cases:
        res = run_case(shots, ep)
        if res["verdict"] != "FAIL" or not any(expected_code in f for f in res["failures"]):
            errors.append(f"FAILED TO CATCH {expected_code}! Got: {res['failures']}")

    return len(errors) == 0, len(cases), errors


def main() -> int:
    ok, count, errors = run_all_tests()
    if not ok:
        for e in errors:
            print(f"FAIL: {e}")
        return 1
    print(f"PASS: ALL {count} ADVERSARIAL NEGATIVE GATES + 1 CLEAN CONTROL PASSED 100%!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
