# Earl Studio 2.5D — Reusable Character Preset Library (`H1_p1p4_bold`)

**Files:** `modes/2.5d/assets/characters/{characters.json, character_presets.js}`
**Style Lock:** Strictly `H1_p1p4_bold` with automatic `validateHairGender()` enforcement (`F-007` impossible!).

## Quick Copy-Paste Usage
```js
import { buildCharacterPreset, getCharacterPreset } from '../../../assets/characters/character_presets.js';

// 1. Spawn a ready-made actor with optional color/hair overrides:
const dad = buildCharacterPreset('dad_office', { topHex: '#335c67' });
const lola = buildCharacterPreset('lola_barrio');

// 2. Reuse the exact same config inside buildFramedPortrait() / drawLocked25DPortrait():
const dadCfg = getCharacterPreset('dad_office', { topHex: '#335c67' });
```

## Available Verified Presets (`14`)

| Preset ID | Gender / Age | Hairstyle | Outfit | Height | Best For |
| :--- | :--- | :--- | :--- | :---: | :--- |
| `dad_office` | male / adult | `barbers_part` | `office_polo` | `2.86` | Working Filipino dad / protagonist |
| `elder_neighbor` | male / elder | `tatay_short` | `pambahay_tee` | `2.74` | Quiet elder neighbor (glasses + mustache) |
| `concerned_neighbor` | male / adult | `barbers_part` | `street_hoodie` | `2.82` | Adult neighbor / warning messenger |
| `boy_kid` | male / child | `boy_crop` | `sando_shorts` | `1.98` | Young Filipino boy |
| `girl_kid` | female / child | `long_wavy` | `floral_daster` | `2.04` | Young Filipino girl |
| `girl_pigtails` | female / child | `bata_bangs` | `sando_shorts` | `1.96` | Playful little girl (red-tie pigtails) |
| `nanay_home` | female / elder | `nanay_bun` | `floral_daster` | `2.74` | Classic warm Nanay (glasses + pearls) |
| `lola_barrio` | female / elder | `lola_wave` | `floral_daster` | `2.68` | Province Lola (silver-streaked wave) |
| `ate_home` | female / adult | `messy_pusod` | `apron_home` | `2.76` | Ate at home (apron + pusod wisps) |
| `ate_student` | female / adult | `high_ponytail` | `school_uniform` | `2.70` | Pinay student / campus lead |
| `kuya_teen` | male / adult | `teen_fade` | `street_hoodie` | `2.84` | Pinoy Kuya / modern teen |
| `tatay_barong` | male / elder | `tatay_short` | `barong_casual` | `2.86` | Formal/fiesta Tatay |
| `hunter_barrio` | male / adult | `curly_kulot` | `hunter_coat` | `2.88` | Barrio hunter / night watchman |
| `mailman_suburban` | male / adult | `barbers_part` | `mailman` | `2.82` | Delivery / neighborhood mailman |

## Hairstyles, Outfits, Poses & Hand Shapes
- **Hairstyles (`12`):** Female: `messy_pusod`, `nanay_bun`, `long_wavy`, `bata_bangs`, `bob_cut`, `high_ponytail`, `lola_wave` | Male: `barbers_part`, `tatay_short`, `boy_crop`, `teen_fade` | Unisex: `curly_kulot`.
- **Outfits (`13`):** `floral_daster`, `pambahay_tee`, `office_polo`, `street_hoodie`, `sando_shorts`, `school_uniform`, `hunter_coat`, `mailman`, `skeleton_costume`, `chicken_costume`, `barong_casual`, `apron_home`, `raincoat`.
- **Poses (`30`):** `idle`, `walk`, `walk_carry`, `walk_sneak`, `run`, `wave`, `point`, `arms_out`, `hold_prop`, `hand_off`, `handshake`, `door_knock`, `door_open`, `shrug`, `beckon`, `tremble_fear`, `head_turn_look`, `pickup`, `sit`, `sit_typing`, `sit_sad`, `lean`, `peek`, `peek_corner`, `climb`, `hold_hands`, `reach_cheeks`, `aim_rifle`, `kneel`, `cry_crouch`, `hold_face`.
- **Hand Shapes (`7`):** `relaxed`, `open`, `point`, `wave`, `grip`, `fist`, `cover_face`.
- **Add a new preset safely:** `python engine/scaffold_asset.py character --id <id> --role <role> --gender <male|female> --hair <hairStyle> --outfit <outfit>`
