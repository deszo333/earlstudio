# Earl Studio (2.5D Mode) — Universal Style Bible

> **Status:** **`partial_lock_env_only` — Environment `E3_cinematic_mood_25d` LOCKED (`DP25-002`); People Design v2 (PH Features) `in_review`**
> **Reference Inspiration:** `@jaonimations` (*STORYAHE* — flat expressive 2D cutout characters standing inside real 3D environments with foreground occlusion, warm bulbs, and real ground shadows) upgraded with Earl Studio's Masterpiece standards (`DP-001`–`DP-037`).
> **Machine-Readable Tokens:** [`modes/2.5d/design-system/tokens.json`](./tokens.json)

---

## 1. Core 2.5D Architecture (Paper-Cutout 2D Characters in Real 3D Worlds)
1. **Why 2.5D:** Replaces heavy blocky 3D limbs (which suffer shoulder/table clipping) with **razor-crisp, articulated 2D character cutouts** rendered on high-res (`1024px`) cached offscreen canvases, standing upright inside real 3D sets.
2. **Real 3D Depth & Occlusion:** Foreground chairs, dining tables, steel front gates, doorways, and foliage sit at closer `Z` coordinates in front of the 2D character, while walls, bamboo fences, palms, doors, and practical bulbs sit behind — producing authentic depth parallax and occlusion on every camera move.
3. **True Silhouette Shadows:** Every 2D cutout uses an alpha-tested `customDepthMaterial` (`alphaTest: 0.45`) plus a grounded foot contact shadow oval so the character casts a **real person-shaped shadow** across dirt roads and floors (never a square card shadow!).
4. **Filipino (PH) Character Mandate (`DP25-002`):**
   - Warm kayumanggi / morena / moreno skin palette (`#e0ad82`, `#d49b6e`, `#c4885a`, `#eab991`) — never pale default anime peach unless a specific character calls for it.
   - Dark espresso/warm brown eyes (`#2b1a12`, `#3d2518`, `#4f3120`), expressive thick Pinoy brows, soft rounded Pinoy nose bridge & nostrils, natural warm terracotta lips.
   - Thick dark-espresso Pinoy hair silhouettes (messy *pusod* w/ loose strands, barbers side-part, *nanay* low bun w/ silver streaks, *bata* bangs).
   - Authentic everyday PH outfits (*pambahay* tee & shorts, floral *daster*, hoodie, *sando*, office polo, *tsinelas* / slip-on sandals).
5. **Universal Inherited Locks (Active Immediately):**
   - **ZERO solid flat untextured colors** on any environment/prop surface (procedural Canvas PBR or painted cel textures everywhere).
   - **ZERO goofy pink tongues** (`#18181f` cavity + `#f8fafc` teeth).
   - **ZERO literal floating thought/memory bubbles.**
   - **ZERO continuous idle camera shake** (`<= 0.35s` impact punch only).
   - **Locked Subtitles:** `earl_bold_gold_pop` (`assets/subtitles/styles.json`, `73%` safe band, `<= 14`-char line budget).
   - **Relaxed CC0 Audio:** `assets/audio/` (`<= 1.5 cues/sec`, `-14 LUFS`, `TP <= -1.2 dBTP`).

---

## 2. Environment Design — **LOCKED (`E3_cinematic_mood_25d` / `DP25-002`)**

| Option | ID | Visual Signature | Status |
| :---: | :--- | :--- | :---: |
| **E3** | **`E3_cinematic_mood_25d`** | **LOCKED:** Deep moody warm-vs-cool 3D lighting, dusk/night sky tones, practical hanging bulb halation glow, floating dust motes, tactile matte PBR surfaces (no toon ink edges on 3D sets), soft atmospheric vignette & foreground occlusion | **`locked` (`DP25-002`)** |
| **E1** | `E1_toon_inked_3d` | Stylized 3D sets with dark ink outlines on architecture & props | `rejected_by_user` |
| **E2** | `E2_storybook_pbr_3d` | Bright sunlit matte PBR 3D diorama | `rejected_by_user` |

---

## 3. People Design Candidates v2 — Authentic PH Features (`in_review` — Select in HITL!)

All 5 candidates (`modes/2.5d/engine/web/core/cutout_people_v2_ph.js`) implement the PH Character Mandate, 4 family cast roles (`ate`, `kuya`, `nanay`, `bata`), articulated arms, live emotions (`happy`, `heartbroken`, `angry`, `neutral`, `worried`, `shocked`), zero pink tongues, and alpha-tested silhouette cast shadows tested live inside **locked `E3`**.

| Option | ID | Visual Signature | Best Strength in `E3` | Status |
| :---: | :--- | :--- | :--- | :---: |
| **P1** | `P1_storyahe_ph` | Thick warm espresso outline (`15px`, `#241715`), rounded oval Pinoy head, big expressive dark-brown eyes, soft rounded nose, bold color-blocked *pambahay* clothes | Iconic viral Pinoy *STORYAHE* charm; ultra-punchy contrast against moody `E3` shadows | `in_review` |
| **P2** | `P2_pinoy_chibi_cel` | Medium warm ink (`10px`, `#211613`), soft Pinoy chibi-anime proportions, layered hair sheen, expressive warm brown eyes with lashes & dual highlights, 2-tone cel shading | Sweet spot between viral approachability & anime emotional polish | `in_review` |
| **P3** | `P3_komiks_drama` | Refined tapered ink (`7px`, `#1c1412`), taller modern Pinoy *komiks* / webtoon proportions, sculpted jaw & nose bridge, structured shirt folds & subtle shadows | Maximum dramatic weight for heavy POV *hugot*, family conflict, & thriller/horror | `in_review` |
| **P4** | `P4_soft_storybook_ph` | Soft warm-umber colored outlines (`6px`, `#4a2c20`), painterly blush & skin-shadow gradients, gentle storybook Pinoy silhouette | Blends organically into `E3`'s warm bulb glow & dust motes like an indie animated short film | `in_review` |
| **P5** | `P5_bold_graphic_ph` | Clean modern 2D graphic vector shapes (`4px`, `#2c1b15`) with crisp cel plane breaks and warm golden rim-light baked directly onto the cutout edge | Ultra-modern Netflix/indie editorial pop; reads like custom-lit 2D characters inside `E3` | `in_review` |

*(Once the user approves/locks their chosen PH People style — or a hybrid blend — `active_people_style` and `style_status` will freeze to **`locked`**!)*
