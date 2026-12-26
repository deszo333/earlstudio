# Earl Studio (2.5D Mode) — Live Agent Handover State

> **Last Updated:** `2026-12-26 07:39 UTC` (`DP25-006` / `DP-040`)
> **Current Gate:** **`EP02 PART 1 VERIFIED (GRADE A) & QUEUED ON COLAB — READY FOR PART 2`**
> **Locked Visual Stack:** **`H1_p1p4_bold`** (People + `drawLocked25DPortrait`) + **`E3_cinematic_mood_25d`** (Environment)
> **Live Failure Ledger Count:** **`7`** (`FAILURE_LEDGER.md` — `F-001`–`F-007`)

## Active 2.5D Episodes
| Episode / Part | Status | Duration / Shots | Verification |
| :--- | :---: | :---: | :--- |
| `ep01-my-twin` | `rendered_limit_test` | `292.5s` / 82 shots | Limit test rendered on Colab (`228.94 MB`); lessons captured in `F-001`–`F-005` |
| `ep02-mang-brian/pt1` | **`queued_colab`** | `44.196s` / 14 shots (5 sets) | **PASS** `qa_env_audit` (14/14, 0 err, 0 warn), **PASS** `qa_audio_audit` (-14.96 LUFS), Role 2 QA fixed (`F-006`, `F-007`), **Grade A** |

## Next Step
- Render **Part 1** via `colab/runner.ipynb` (`production/manifest.json` → `ep02-mang-brian-pt1-25d-v1`).
- Await **Part 2: Ang Nawawalang Kurtina** voiceover MP3 (shared cast already in `ep02_mang_brian_cast.js`!).
