# Visual Inspection Report — `ep05-sir-noel` (Round 3 Final Inspection)

## 1. Verdict & Grade

- **Verdict:** `PASS` *(GO)*
- **Grade:** `A-`
- **Score:** `91 / 100` *(up from `62 / 100` in Round 1 and `69 / 100` in Round 2)*
- **Defect Counts:** `0 P0` | `1 P1` | `3 P2`
- **Pillar Scores:**
  - `visual_craft_e3_matte`: `92 / 100`
  - `character_acting_framing`: `89 / 100`
  - `hero_props_zero_neglect`: `91 / 100`
  - `pacing_and_camera_grammar`: `90 / 100`
  - `subtitles_and_readability`: `94 / 100`

> **Round 3 Summary:** All 6 original P0 blockers and all major P1s are verified fixed on the freshly rendered QA sheets and action strips:
> - **`SIP_AT_MOUTH` (`#01`, `#08`, `#10`, `#22`, `#30`):** Verified on `qa_action_strips.jpg` — Sir Noel now smoothly lifts his iced latte from chest height up to his face to sip (`38%–65%`) and lowers it on reaction (`90%`).
> - **`WALK_3Q` (`#06`, `#09`):** Verified on `qa_action_strips.jpg` — Sir Noel walks with alternating leg strides across the tiled cafe floor and stays cleanly inside frame across `12% -> 90%`.
> - **`#05 S03a` Clock:** Exact **7:00** (*alas-siyete*).
> - **`#15 S06c` Jeepney:** Sculpted front hood, chrome bumper, headlights, `"CUBAO · ORTIGAS"` signage, and zero premature Act 4 `KUYA'S TAPSILOG` spoiler!
> - **`#41 S15a` Toast Raise:** Sir Noel raises the sleeved iced latte high in a clear farewell toast.
> - **`#46 S17b` Fork Bite:** Raised hand holding stainless fork with glazed beef tapa bite is clearly visible alongside the barista's grimace.
> - **`#16`, `#21`, `#28`, `#38`–`#39`, `#45`, `#48`:** Subtitles 100% clear of eyes, test cups visible on counter, 4-person queue + Act 3 fairy lights visible, dressed `"CAFE NI JUN"` flashback cafe + happy friend, organic caramelized tapa on `#45`, and shocked vendor on `#48`.
>
> Only `1` minor P1 remains (fork+tapa height in `#46` and peak sip height sit slightly over the eye/eyebrow rather than stopping at mouth height), which meets the strict `A-` (`0` P0, `<= 1` minor P1) **`PASS`** bar.

---

## 2. Story Check Table (Round 3 Final Verification)

| Panel # | Shot ID | Time | Locked Script Line | What Screen Shows (Round 3) | Alignment |
| :---: | :---: | :---: | :--- | :--- | :---: |
| `#01` | `S01a` | `0.0–4.9s` | "May regular customer ako sa maliit kong coffee shop na laging nilalait 'yung kape ko." | Inside "KAPE SA KANTO"; Action Strip #01 confirms Sir Noel lifts iced latte to face to sip (`38%–65%`) and lowers it with a frown (`90%`). | `MATCH` |
| `#02` | `S01b` | `4.9–9.2s` | "Araw-araw siyang nakasimangot. Pero araw-araw pa rin siyang bumabalik." | Worried young barista behind wooden counter with espresso machine and mug. | `MATCH` |
| `#03` | `S02a` | `9.2–13.6s` | "Bago lang 'yung pwesto ko. Maliit lang, halos walang pumapasok," | Wider interior shot of empty small coffee shop; sad barista behind counter. | `MATCH` |
| `#04` | `S02b` | `13.6–17.7s` | "at nangangamba na akong magsara bago matapos 'yung kontrata ko sa renta." | Close-up of "KONTRATA SA RENTA / OVERDUE / RENTA DUE" notice. | `MATCH` |
| `#05` | `S03a` | `17.7–19.4s` | "Tapos dumating si Sir" | Crisp wall clock pointing directly to **7:00** (*alas-siyete*). | `MATCH` |
| `#06` | `S03b` | `19.4–23.4s` | "Noel. Mga kwarenta anyos, naka-polo, laging" | Action Strip #06 confirms Sir Noel walks across tiled floor with alternating leg strides and stays cleanly inside frame `12% -> 90%`. | `MATCH` |
| `#07` | `S03c` | `23.4–27.2s` | "dadaan eksaktong alas-siyete ng umaga bago pumasok sa trabaho." | Two-shot inside cafe: barista behind counter left, Sir Noel foreground right. | `MATCH` |
| `#08` | `S04a` | `27.2–32.5s` | "Lunes, umorder siya ng iced latte. Isang higop pa lang, napakunot agad 'yung noo" | Action Strip #08 confirms full sip progression: chest (`12%`) -> raised sip (`38%–65%`) -> lowered cup with furrowed brow (`90%`). | `MATCH` |
| `#09` | `S04b` | `32.5–37.4s` | "noo niya. 'Sunog 'yung beans mo, iho,' sabi niya, sabay lakad palabas." | Action Strip #09 confirms Sir Noel frowning and walking right out of frame. | `MATCH` |
| `#10` | `S05a` | `37.4–42.2s` | "Martes, bumalik siya. 'Matabang naman ngayon. Puro yelo.'" | Action Strip #10 confirms Sir Noel raises watery iced latte to sip (`38%–65%`) and lowers it with disgust (`90%`). | `MATCH` |
| `#11` | `S05b` | `42.2–44.4s` | "Miyerkules, nandiyan na naman siya." | Close-up insert of separated iced coffee cup on wooden counter. | `MATCH` |
| `#12` | `S05c` | `44.4–46.5s` | "'Hindi pantay 'yung halo.'" | Sir Noel in grey shirt scowling critically inside cafe. | `MATCH` |
| `#13` | `S06a` | `46.5–51.2s` | "Akala ko talaga, may-ari siya ng katabing coffee shop na nanggugulo lang." | Full `"KAPE SA KANTO"` storefront sign cleanly framed with Sir Noel outside on sidewalk. | `MATCH` |
| `#14` | `S06b` | `51.2–54.2s` | "Sinundan ko pa siya ng tingin sa labas isang umaga." | Barista behind counter glancing down-right with worried expression. | `MATCH` |
| `#15` | `S06c` | `54.2–57.8s` | "Hindi naman, sumasakay lang ng jeep papasok ng opisina." | Unmistakable Philippine jeepney (`CUBAO · ORTIGAS`, sculpted front hood, chrome bumper, headlights) crossing street; zero premature Act 4 spoiler. | `MATCH` |
| `#16` | `S07` | `57.8–62.7s` | "Nainis na ako. Hindi na para sa negosyo. Pride ko na 'yung nakataya." | Angry barista cleanly framed above `"PARA SA"` caption. | `MATCH` |
| `#17` | `S08a` | `62.7–66.3s` | "Nung gabing 'yon, nagpuyat ako kakapanood ng tutorials." | Tired barista behind counter with open laptop. | `MATCH` |
| `#18` | `S08b` | `66.3–68.7s` | "Pinalitan ko 'yung supplier ng beans ko." | "BENGUET ARABICA / SINGLE ORIGIN" bean pouch with scattered roasted beans. | `MATCH` |
| `#19` | `S08c` | `68.7–70.8s` | "Tinimbang ko 'yung kape, sinukat" | Digital coffee scale reading `17.7g` with dosing cup. | `MATCH` |
| `#20` | `S08d` | `70.8–72.8s` | "ko pati temperatura ng gatas," | Stainless milk pitcher with `65°C` thermometer and rising steam. | `MATCH` |
| `#21` | `S08e` | `72.8–76.5s` | "paulit-ulit kong tinikman hanggang manginig na ako sa kape." | Sweating, wide-eyed barista 100% clear above subtitles across all 4 frames of Action Strip #21, with test cups lined up on counter. | `MATCH` |
| `#22` | `S09a` | `76.5–82.0s` | "Kinabukasan, dumating ulit si Sir Noel. Humigop siya. Naghintay ako." | Two-shot: Sir Noel actively raising iced latte to sip on left while barista watches anxiously behind counter right. | `MATCH` |
| `#23` | `S09b` | `82.0–87.3s` | "'Mas okay na,' sabi niya ng seryoso. 'Pero kulang pa sa tamis.'" | Sir Noel lowers cup to chest height, speaking seriously. | `MATCH` |
| `#24` | `S10a` | `87.3–90.6s` | "Nanggigil ulit ako, kaya inayos ko na naman." | Two-shot: Sir Noel left, angry determined barista right behind counter. | `MATCH` |
| `#25` | `S10b` | `90.6–93.8s` | "Linggo-linggo, may bago siyang reklamo, at" | `65°C` milk pitcher insert with rising steam. | `MATCH` |
| `#26` | `S10c` | `93.8–97.3s` | "linggo-linggo ko namang pinapaganda para lang mapatahimik siya." | Barista smiling warmly behind counter next to espresso machine. | `MATCH` |
| `#27` | `S11a` | `97.3–101.4s` | "Hindi ko namalayan, dahil sa kakaayos ko, biglang dumami 'yung" | Barista smiling warmly and waving behind counter. | `MATCH` |
| `#28` | `S11b` | `101.4–105.2s` | "mga customer ko. Lagi nang may pila tuwing umaga." | Wider interior shot with warm fairy lights and all 4 queued customers clearly visible. | `MATCH` |
| `#29` | `S11c` | `105.2–109.1s` | "Sabi ng iba, ito na raw 'yung pinakamasarap na kape sa kanto." | Hero swirled iced latte with kraft `"KAPE..."` sleeve on wooden counter. | `MATCH` |
| `#30` | `S12a` | `109.1–114.2s` | "Hanggang isang Biyernes, pumasok ulit si Sir Noel. Humigop siya." | Sir Noel under warm fairy lights actively lifting sleeved iced latte to sip. | `MATCH` |
| `#31` | `S12b` | `114.2–118.9s` | "At sa unang pagkakataon sa tatlong buwan, hindi siya sumimangot." | Sir Noel lowers cup, beaming with big happy closed-eye smile under fairy lights. | `MATCH` |
| `#32` | `S12c` | `118.9–121.3s` | "Tumango lang siya, nag-iwan ng" | Crisp yellow Philippine ₱500 bill ("LIMANG DAANG PISO") on wooden counter. | `MATCH` |
| `#33` | `S12d` | `121.3–124.3s` | "limang daan sa counter, at ngumiti ng tipid." | Shocked barista behind counter (sliver of ₱500 bill at bottom edge). | `MATCH` |
| `#34` | `S13a` | `124.3–129.7s` | "'Keep the change, iho. Nalipat na ako ng branch sa kabilang syudad. Huling daan ko na 'to.'" | Two-shot under fairy lights: worried barista left, smiling Sir Noel right. | `MATCH` |
| `#35` | `S13b` | `129.7–134.7s` | "Hindi na ako nakatiis. 'Sir, teka lang po! Tatlong buwan niyo akong" | Barista calling out eagerly behind counter. | `MATCH` |
| `#36` | `S13c` | `134.7–139.7s` | "nilalait araw-araw. Kung pangit pala 'yung kape ko, bakit kayo bumabalik ng bumabalik?'" | Two-shot under fairy lights: solemn emotional beat between both characters. | `MATCH` |
| `#37` | `S14a` | `139.7–144.8s` | "Natawa ng mahina si Sir Noel. 'Nung unang linggo mo, wala kang customer,'" | Sir Noel speaking under fairy lights (expression slightly solemn rather than chuckling). | `PARTLY` |
| `#38` | `S14b` | `144.8–149.8s` | "sabi niya. 'Barista rin 'yung anak ko dati. Nagsara 'yung shop niya pagkatapos" | Dressed `"CAFE NI JUN"` flashback cafe with chalkboard, mugs, smiling son barista, and smiling friend. | `MATCH` |
| `#39` | `S14c` | `149.8–154.0s` | "ng anim na buwan. Kasi lahat ng kaibigan niya, masarap lang ng" | `"CLOSED"` sign on dressed flashback cafe counter with espresso machine on right. | `MATCH` |
| `#40` | `S14d` | `154.0–158.3s` | "masarap kahit hindi naman. Walang naglakas loob magsabi ng totoo.'" | Sir Noel deeply sad/regretful under warm fairy lights. | `MATCH` |
| `#41` | `S15a` | `158.3–162.5s` | "Itinaas niya 'yung baso niya bago lumabas ng pinto. 'At saka..." | Sir Noel visibly raises his sleeved iced latte high in a farewell toast beside his head! | `MATCH` |
| `#42` | `S15b` | `162.5–166.8s` | "masarap na talaga 'yung kape mo. Hindi mo na ako kailangan.'" | Sir Noel smiling warmly by the cafe doorway (tapsilog across street cleanly hidden in Act 3). | `MATCH` |
| `#43` | `S16a` | `166.8–171.8s` | "Kinabukasan, may bagong bukas na maliit na tapsilogan sa tapat ng shop" | Exterior of `"KUYA'S TAPSILOG"` stall with nervous young vendor in red apron behind counter. | `MATCH` |
| `#44` | `S16b` | `171.8–176.5s` | "ko. Halos walang tao, halatang kinakabahan 'yung batang may-ari." | Closer shot of sweating, stressed young tapsilog vendor behind counter. | `MATCH` |
| `#45` | `S17a` | `176.5–180.7s` | "Tumawid ako, umorder ng tapsilog, at sumubo ng isa." | Cleanly lifted tapsilog plate with garlic rice, sunny-side-up egg, and organic glistening caramelized beef tapa. | `MATCH` |
| `#46` | `S17b` | `180.7–184.6s` | "Medyo maalat 'yung tapa, hilaw pa ng konti 'yung itlog." | Barista grimacing while raising a stainless fork with glazed beef tapa bite in front of `"KAPE SA KANTO"` (minor P1: fork/tapa sits slightly high over left eye/eyebrow). | `PARTLY` |
| `#47` | `S18a` | `184.6–189.4s` | "Tumingin ako doon sa may-ari at ngumiti ng bahagya. 'Boss, medyo" | Barista smiling warmly with closed eyes in front of `"KAPE SA KANTO"`. | `MATCH` |
| `#48` | `S18b` | `189.4–193.9s` | "maalat 'to ah. Babalik ako bukas, tignan ko kung naayos mo na.'" | Young tapsilog vendor with wide shocked/surprised eyes behind counter. | `MATCH` |

---

## 3. Neglect List (5 Weakest Visible Elements)

1. **Raised prop peak-height alignment (`#46 S17b` fork bite & `#01/#08/#10/#22/#30` peak sip):** Fork+tapa in `#46` crosses the barista's left eye up to eyebrow height, and peak sip cup overlaps Sir Noel's left glasses lens slightly instead of stopping right at mouth height.
2. **Toast cup right-edge margin (`#41 S15a`):** Sir Noel's raised toast cup sits right against the right frame edge (slightly clipped on its right rim).
3. **Sir Noel chuckle expression (`#37 S14a`):** Open lip-sync mouth reads slightly solemn/neutral rather than a warm gentle chuckle (*"Natawa ng mahina"*).
4. **Insert variety & polish (`#11 S05b`, `#25 S10b`, `#45 S17a`):** `#11` separated latte is flatter than `#29`; `#25` reuses the exact `65°C` milk pitcher insert from `#20`; `#45` tapsilog insert runs `4.2s` with utensils off-frame.
5. **Minor staging details (`#04 S02b`, `#33`–`#36`, `#46`–`#47`):** Private `"RENTA DUE"` notice sits directly below public menu board (`#04`); `php500_bill` is barely/not visible in `#33`–`#36`; background queue extras outside Kape sa Kanto stay frozen across `#46`–`#47`.

---

## 4. Remaining Defects

| ID | Panel # & Shot ID | Severity | What Is Wrong | What It Should Look Like | Engine/MD Check To Prevent Permanently |
| :---: | :---: | :---: | :--- | :--- | :--- |
| `R3-P1-1` | `#46 S17b` (and peak-sip `#01/#08/#10/#22/#30`) | `P1` | Raised `heroForkBite` in `#46` sits slightly too high (fork handle crosses left eye, tapa bite sits at eyebrow/forehead height); peak `SIP_AT_MOUTH` cup rim similarly overlaps Sir Noel's left glasses lens slightly. | Lower `HOLD_FORK_BITE` and `SIP_AT_MOUTH` peak `y` target by `~10–12%` so the fork bite / cup straw sits cleanly at mouth/chin level without touching the eye line. | Clamp raised prop top `y` below `eye_line_y` for mouth-level eating/drinking poses. |
| `R3-P2-1` | `#41 S15a`, `#37 S14a` | `P2` | In `#41`, Sir Noel's raised toast cup slightly touches/clips the right edge of frame; in `#37`, his expression reads solemn instead of a gentle chuckle. | Shift Sir Noel slightly left in `#41` so the toast cup has clean right margin; preserve curved happy eyes during `#37` lip-sync. | Margin check on raised props (`x_max <= 0.96`). |
| `R3-P2-2` | `#11 S05b`, `#25 S10b` | `P2` | `#11` separated latte looks flatter than `#29`; `#25` duplicates the exact `65°C` milk pitcher insert from `#20`. | Add softer shading/AO to `#11`; vary `#25` angle or prop beat. | Flag identical insert reuse within `< 30s`. |
| `R3-P2-3` | `#04 S02b`, `#33`–`#36`, `#45 S17a` | `P2` | Private `"RENTA DUE"` notice sits beneath public menu board (`#04`); `php500_bill` barely/not visible in `#33`–`#36`; `#45` runs `4.2s` with utensils off-frame. | Relocate rent notice to back-counter board; nudge ₱500 bill higher in `#33`–`#36`; tighten `#45` to `~3.2s`. | Minor polish guidelines. |

---

## 5. Unverified

- Live 24fps motion smoothness and interpolation between sampled keyframes
- Audio playback quality, voice acting delivery, background music mix, and frame-exact lip-sync timing
- Transitions, fades, and sound effects

---

## 6. Coverage

- **Total shots in episode:** `48` (`S01a`–`S18b`)
- **Total QA sheet panels inspected (Round 3):** `48 / 48` across `qa_sheet_01.jpg` – `qa_sheet_06.jpg`
- **Action progression strips inspected (Round 3):** `8 / 8` on `qa_action_strips.jpg`
- **Skipped shots:** `0`
