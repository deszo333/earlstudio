# Earl Studio (2.5D Mode) — Human-in-the-Loop (HITL) Design Review Protocol

> **Inherited From:** `DP-002`, `DP-003`, `DP-005`, `DP-006`, `DP-007`, `DP-008`
> **Golden Rule:** Never guess the user's taste and jump straight into full episode rendering. Every new style or major archetype in 2.5D passes through the strict **6-Stage HITL Gate**:

```
DRAFT ──▶ PREVIEW (Visual Comparison Sheets) ──▶ USER FEEDBACK ──▶ REVISE ──▶ USER LOCK ──▶ EPISODE / COLAB ENCODE
```

---

## Stage 1 — People Design Selection (`in_review`)
Before building any 2.5D story cast, present **3 distinct visual candidates** side by side (same pose, same lighting, plus adult + child/elder range and expressions) on a clean high-resolution comparison sheet:
- **`P1 — storyahe_bold`**: Thick dark plum-ink outline (`@jaonimations` *STORYAHE* style), friendly oval head, big expressive cartoon eyes, rosy cheeks, articulated pill arms & grounded legs.
- **`P2 — chibi_anime_cel`**: Medium dark ink outline, sculpted layered anime hair with shine halo, jewel anime eyes with upper lashes & catchlights, 2-tone cel shading, expressive articulated arms/hands.
- **`P3 — webtoon_drama`**: Taller dramatic manhwa/webtoon cutout proportions, refined tapered ink linework, sharper jawline & detailed clothing folds/collars/lanyards, emotive eyes suited for heavy POV drama/horror.

**Human Decision Options:**
- Pick one outright (e.g., `"LOCK P1"` or `"LOCK P2"`), **OR**
- Mix attributes in plain language (e.g., `"P2 face + hair, but thicker outline like P1 and taller body like P3"`), which triggers a clean **REVISE → PREVIEW v2** round before locking.

---

## Stage 2 — Environment Design Selection (`in_review`)
Present **3 distinct 3D-World-for-2D-Cutout environments** rendered across the exact 3 signature camera setups from the user's reference (Outdoor Barrio Road, Indoor Dining Table w/ Foreground Chair Occlusion, and Front Gate Doorway w/ Warm Practical Bulb + Real Ground Shadow):
- **`E1 — toon_inked_3d`**: Stylized 3D world with crisp dark ink edge outlines on walls, bamboo fences, doors, tables, and chairs + painted cel textures (closest to `@jaonimations`).
- **`E2 — storybook_pbr_3d`**: Rich tactile matte PBR 3D sets (`pbr_textures.js`: real woodgrain, plaster, floral oilcloth, acoustic ceiling, dirt/tile) where crisp 2D cutouts pop like a handcrafted diorama (*Paper Mario* / *Gumball*).
- **`E3 — cinematic_mood_25d`**: Dramatic warm-vs-cool lighting, soft halation/bulb glow, dust motes, deep vignette, and subtle depth atmosphere for high-emotion POV dramas & barrio horror.

---

## Stage 3 — Lock & Freeze Rules
1. Only after the user explicitly replies **`LOCK`** / **`APPROVE`** (naming chosen People + Environment styles, or approved v2 hybrid) may the agent:
   - Set `"status": "locked"` in [`modes/2.5d/assets/registry.json`](../assets/registry.json) and [`modes/2.5d/design-system/tokens.json`](./tokens.json).
   - Mark rejected candidates `"status": "rejected_by_user"` with exact critique reason so no future agent revives them.
   - Freeze [`modes/2.5d/design-system/STYLE_BIBLE.md`](./STYLE_BIBLE.md) and proceed to build the first 2.5D Golden Base episode!
2. Before pushing ANY HITL sheet to the user, the agent MUST visually inspect every generated `.png`/`.jpg` with `view_file` to catch broken outlines, clipped heads, missing shadows, or console errors first.
