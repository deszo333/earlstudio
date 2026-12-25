# Earl Studio — Character & Fantasy Race Adaptation Guide

When the user asks for **any new humanoid or fantasy race**, adapt from our locked **`r6_v4`** rig (`LatheGeometry` curved head + soft matte `roughness: 0.90–0.94` + bold animated 2D faces in `faces_v4.js`) using the ratios below:

| Archetype | Height Scale | Torso Width | Head Radius | Signature Visual Additions |
| :--- | :---: | :---: | :---: | :--- |
| **`human`** *(locked)* | `1.00×` | `1.00×` | `0.44` | Standard proportions, wrapped shirt/jacket + denim |
| **`baby`** *(locked)* | `0.60×` | `0.90×` | `0.49` | Big cute head ratio, soft curls, overalls/onesie |
| **`child`** *(6–10 yrs)* | `0.76×` | `0.92×` | `0.46` | Ideal for child-POV house dramas; backpack/tee |
| **`dwarf`** *(example)* | **`0.68×`** | **`1.24×`** | **`0.48`** | Stocky wide shoulders, thick **braided sculpted beard** with gold ring clasps, horned/iron headband or leather tunic w/ wide brass belt buckle, heavy boots, optional mini-axe |
| **`elf`** | `1.06×` | `0.90×` | `0.43` | Tall slender R6 frame, angled **pointed ears** on curved head, long sweeping layered hair, hooded cloak trim & leaf emblem |
| **`elder`** | `0.92×` | `0.96×` | `0.44` | Silver hair/bun, glasses decal option, shawl/cardigan texture, cane |
| **`villain` / `guard`** | `1.12×` | `1.12×` | `0.44` | Broad commanding shoulders, armored trim collar or dark coat, sharper angry brows |

## Rule for Adding New Races
1. **Reuse `createRobloxHeadGeometry()` + `drawFaceV4()`** so every race unmistakably belongs to Earl Studio.
2. **Never skip wrapped canvas textures** — always paint seams, buckles, embroidery, or folds onto the torso, sleeves, and legs.
3. **Never add glossy plastic shine** (`roughness >= 0.88` on skin/cloth; only metallic buckles/blades/gems use lower roughness).
4. Render a **side-by-side lineup next to locked `human`** to confirm scale before marking `locked`.
