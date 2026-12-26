# Earl Studio (2.5D Mode) — Universal Style Bible

> **Status:** **`in_review` (HITL Phase 1 — Awaiting User Selection of People Design + Environment Design)**
> **Reference Inspiration:** `@jaonimations` (*STORYAHE* — flat expressive 2D cutout characters standing inside real 3D environments with foreground occlusion, warm bulbs, and real ground shadows) upgraded with Earl Studio's Masterpiece standards (`DP-001`–`DP-035`).
> **Machine-Readable Tokens:** [`modes/2.5d/design-system/tokens.json`](./tokens.json)

---

## 1. Core 2.5D Architecture (Paper-Cutout 2D Characters in Real 3D Worlds)
1. **Why 2.5D:** Replaces heavy blocky 3D limbs (which suffer shoulder/table clipping) with **razor-crisp, articulated 2D character cutouts** rendered on high-res (`1024px`) cached offscreen canvases, standing upright inside real 3D sets.
2. **Real 3D Depth & Occlusion:** Foreground chairs, dining tables, steel front gates, doorways, and foliage sit at closer `Z` coordinates in front of the 2D character, while walls, bamboo fences, palms, doors, and practical bulbs sit behind — producing authentic depth parallax and occlusion on every camera move.
3. **True Silhouette Shadows:** Every 2D cutout uses an alpha-tested `customDepthMaterial` (`alphaTest: 0.45`) plus a grounded foot contact shadow oval so the character casts a **real person-shaped shadow** across dirt roads and floors (never a square card shadow!).
4. **Universal Inherited Locks (Active Immediately):**
   - **ZERO solid flat untextured colors** on any environment/prop surface (procedural Canvas PBR or painted cel textures everywhere).
   - **ZERO goofy pink tongues** (`#18181f` cavity + `#f8fafc` teeth).
   - **ZERO literal floating thought/memory bubbles.**
   - **ZERO continuous idle camera shake** (`<= 0.35s` impact punch only).
   - **Locked Subtitles:** `earl_bold_gold_pop` (`assets/subtitles/styles.json`, `73%` safe band, `<= 14`-char line budget).
   - **Relaxed CC0 Audio:** `assets/audio/` (`<= 1.5 cues/sec`, `-14 LUFS`, `TP <= -1.2 dBTP`).

---

## 2. People Design Candidates (`in_review` — Select in HITL!)

| Option | ID | Visual Signature | Best Strength | Status |
| :---: | :--- | :--- | :--- | :---: |
| **P1** | `storyahe_bold` | Thick plum-dark ink outline (`#2b1636`), rounded oval head, big clean cartoon eyes, rosy cheeks, expressive articulated pill arms, bold color-blocked clothes (`@jaonimations` *STORYAHE* vibe) | Instantly iconic viral Filipino storytelling charm; ultra-readable on phone | `in_review` |
| **P2** | `chibi_anime_cel` | Medium dark ink (`#1f1b24`), layered anime hair with shine halo & bangs, jewel eyes with lashes & dual highlights, 2-tone cel shading on skin & clothes, articulated hands | Higher anime polish & stronger emotional expressions while staying friendly | `in_review` |
| **P3** | `webtoon_drama` | Taller manhwa/webtoon cutout proportions, refined tapered ink linework, sculpted hair & jawline, detailed collars/lanyards/folds, expressive dramatic eyes | Maximum cinematic seriousness for heavy POV drama, thriller, & horror | `in_review` |

---

## 3. Environment Design Candidates (`in_review` — Select in HITL!)

| Option | ID | Visual Signature | Best Strength | Status |
| :---: | :--- | :--- | :--- | :---: |
| **E1** | `toon_inked_3d` | Stylized 3D sets with crisp dark ink outlines on walls, bamboo fences, doors, tables, & chairs + painted cel textures + bold ground shadows | Closest cohesive match to `@jaonimations` *STORYAHE* cartoon-3D look | `in_review` |
| **E2** | `storybook_pbr_3d` | Tactile matte PBR 3D worlds (real woodgrain, plaster, floral oilcloth, acoustic ceiling, dirt/tile) with crisp 2D cutout standing inside | Handcrafted *Paper Mario* / *Gumball* diorama richness | `in_review` |
| **E3** | `cinematic_mood_25d` | Deep moody warm-vs-cool lighting, practical bulb halation glow, floating dust motes, soft vignette & atmospheric depth | High-emotion indie short-film atmosphere (drama & barrio horror) | `in_review` |

*(Once the user approves/locks their chosen People + Environment — or a hybrid blend — this Style Bible will be frozen to **`locked`**!)*
