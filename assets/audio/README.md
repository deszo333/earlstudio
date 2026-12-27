# Audio Library (CC0 / Public Domain)

**71+ local packs + `1,397` indexed `kaino.dev` CC0 1.0 SFX** — all verified **CC0 (public domain)** from OpenGameArt (`tools/ingest_oga.py`), Freesound (`tools/ingest_freesound.py`), and Kaino.dev (`tools/ingest_kaino.py`). No attribution required; every source and license is logged in `_sources.json`, `_freesound_sources.json`, and `_kaino_sources.json`.

- **Beat-Driven Quick Index:** [`SFX_BEATS_INDEX.md`](./SFX_BEATS_INDEX.md) — browse SFX by story beat (`horror_dread`, `paper_letter_diary`, `packing_moving`, `doors_locks_hatch`, `water_rain_storm`, etc.)
- **Online CC0 Research & Expansion Shortlist:** [`SFX_RESEARCH_INDEX.md`](./SFX_RESEARCH_INDEX.md)
- **Kaino.dev Category Overview:** [`kaino/README.md`](./kaino/README.md)
- **Fast CLI Query:** `python engine/query_catalog.py --kind audio --search <beat_or_keyword>`

Rule: **only add files with a recorded license**. Never use CC-BY-NC. Generated cues in `engine/sfx_and_mix.py` remain the fallback when no library cue is wired.

## Browse by Category
- [people/](people/README.md) — Laughing, shouts, screams, gasps, crying, sighs, grunts, crowds, whispers
- [sfx/](sfx/README.md) — Impacts, breaking, throws, slaps, glass, dishes, phone, coins, doors, footsteps, UI, risers, stingers
- [ambience/](ambience/README.md) — Dark beds, crowd, outdoor, morning, night crickets
- [music/](music/README.md) — Tense, sad, piano, music box, chill, cinematic epic, horror, suspense

| Kind | Folder | Files | Source | Where to use |
|---|---|---|---|---|
| people | [angry_shout](people/angry_shout/README.md) | 4 | Freesound | Angry male shout: confrontation, scolding, rage. |
| people | [angry_shout_female](people/angry_shout_female/README.md) | 5 | Freesound | Angry female shout: arguments, scolding. |
| people | [cough_clear_throat](people/cough_clear_throat/README.md) | 5 | Freesound | Coughs/throat clear: awkward, interrupt, sick. |
| people | [crowd_boo](people/crowd_boo/README.md) | 4 | Freesound | Booing crowd: rejection, embarrassment. |
| people | [crowd_cheer](people/crowd_cheer/README.md) | 5 | Freesound | Cheering crowd: victory, celebration. |
| people | [crowd_laughter](people/crowd_laughter/README.md) | 5 | Freesound | Audience/crowd laughing: public embarrassment, sitcom beats. |
| people | [crowd_ooh](people/crowd_ooh/README.md) | 3 | Freesound | Crowd 'ooh' reaction: burn, drama, gossip. |
| people | [crying](people/crying/README.md) | 3 | Freesound | Crying/sobbing: sad, heartbreak, regret. |
| people | [gasp](people/gasp/README.md) | 8 | Freesound | Gasps: shock, surprise, realization. |
| people | [grunt_effort](people/grunt_effort/README.md) | 8 | Freesound | Effort grunts: lifting, throwing, getting hit. |
| people | [kids_laugh_play](people/kids_laugh_play/README.md) | 5 | Freesound | Kids laughing/playing: childhood flashbacks, wholesome. |
| people | [laughing](people/laughing/README.md) | 8 | Freesound | Laughing: funny reactions, mocking, comedic beats. |
| people | [laughing_evil](people/laughing_evil/README.md) | 5 | Freesound | Evil/villain laugh: reveal of antagonist, smug moments. |
| people | [pain_ow](people/pain_ow/README.md) | 6 | Freesound | Pain/ouch reactions: getting hit, falling. |
| people | [punch_hit_body](people/punch_hit_body/README.md) | 8 | Freesound | Punch/body hit impacts: fight beats. |
| people | [scream](people/scream/README.md) | 8 | Freesound | Screams: fear, shock, horror jump scares. |
| people | [sigh](people/sigh/README.md) | 6 | Freesound | Sighs: tired, disappointed, relief. |
| people | [whisper](people/whisper/README.md) | 5 | Freesound | Whispering: secrets, tension, quiet moments. |
| sfx | [clock_tick](sfx/clock_tick/README.md) | 3 | Freesound | Clock ticking: waiting, tension, time passing. |
| sfx | [cloth_rustle_bag](sfx/cloth_rustle_bag/README.md) | 2 | Freesound | Cloth/bag rustle: grabbing bags, clothes, hugging. |
| sfx | [comedy_boing_fx](sfx/comedy_boing_fx/README.md) | 6 | Freesound | Cartoon boing/bonk: comedic accents. |
| sfx | [creaky_door](sfx/creaky_door/README.md) | 1 | OpenGameArt | Spooky door creak: slow reveals, horror/mystery entrances. |
| sfx | [doorbell](sfx/doorbell/README.md) | 1 | OpenGameArt | Doorbell: visitor arrives, interruption beats. |
| sfx | [doors](sfx/doors/README.md) | 4 | OpenGameArt | Door closing in interior scenes (entering/leaving, slam on anger or exit). |
| sfx | [food_eating](sfx/food_eating/README.md) | 4 | Freesound | Eating/chewing: meal scenes. |
| sfx | [footsteps](sfx/footsteps/README.md) | 6 | OpenGameArt | Walking footsteps on hard floor; use under walk cycles. |
| sfx | [general_100](sfx/general_100/README.md) | 100 | OpenGameArt | Misc general SFX; browse for gadget/thud/whoosh variety. |
| sfx | [glass_smash](sfx/glass_smash/README.md) | 6 | Freesound | Glass smash: thrown objects, anger, accidents. |
| sfx | [heartbeat](sfx/heartbeat/README.md) | 3 | Freesound | Heartbeat: fear/tension, emotional beats. |
| sfx | [impacts_breaking](sfx/impacts_breaking/README.md) | 75 | OpenGameArt | Slams, things breaking/falling, body hits, objects dropped (S-impact beats, shock moments). |
| sfx | [metal_impacts](sfx/metal_impacts/README.md) | 7 | OpenGameArt | Clinks, bings, bongs: metal pot/pan/coin/gate hits, comedic accents. |
| sfx | [money_coins](sfx/money_coins/README.md) | 6 | Freesound | Coins/money: utang, paying, counter transactions. |
| sfx | [phone](sfx/phone/README.md) | 6 | Freesound | Phone notification/vibrate/ringtone: texts, calls. |
| sfx | [plate_dishes_break](sfx/plate_dishes_break/README.md) | 6 | Freesound | Plates/dishes breaking: kitchen fights, accidents. |
| sfx | [riser_whoosh](sfx/riser_whoosh/README.md) | 5 | Freesound | Risers: build tension before reveal. |
| sfx | [slap](sfx/slap/README.md) | 6 | Freesound | Slap sounds: comedic or angry slap. |
| sfx | [sting_dramatic_hit](sfx/sting_dramatic_hit/README.md) | 6 | Freesound | Dramatic stingers: plot twist, reveal. |
| sfx | [throwing_whoosh](sfx/throwing_whoosh/README.md) | 7 | Freesound | Throw/swing whoosh: tossing objects, swings, dodges. |
| sfx | [ui](sfx/ui/README.md) | 51 | OpenGameArt | Phone/UI taps, switches, notification-style clicks, caption/stinger accents. |
| sfx | [wood_metal_foley](sfx/wood_metal_foley/README.md) | 100 | OpenGameArt | Wood/metal props: cabinets, tools, table knocks, cutlery, shelf and gate sounds. |
| ambience | [crickets_night](ambience/crickets_night/README.md) | 1 | OpenGameArt | Night crickets: night exteriors, quiet/lonely beats. |
| ambience | [crowd](ambience/crowd/README.md) | 1 | OpenGameArt | Crowd murmur/shouting: street, market, mob, public scenes. |
| ambience | [dark_ambiences](ambience/dark_ambiences/README.md) | 5 | OpenGameArt | Low dark beds for tension, night, horror, dread under dialogue. |
| ambience | [morning](ambience/morning/README.md) | 2 | OpenGameArt | Morning birds/neighborhood loop: dawn, wake-up, calm home exterior. |
| ambience | [outside](ambience/outside/README.md) | 2 | OpenGameArt | Outdoor daytime bed: street/yard/exterior establishing shots. |
| music | [chill_bossa](music/chill_bossa/README.md) | 1 | OpenGameArt | Light bossa nova: cheerful/casual, daily-life comedy-lite scenes. |
| music | [chill_loopable](music/chill_loopable/README.md) | 1 | OpenGameArt | Chill loop: calm background, slice-of-life, relaxed narration. |
| music | [cinematic_epic](music/cinematic_epic/README.md) | 1 | OpenGameArt | Cinematic epic: title card, big reveal, hero moment. |
| music | [horror_ambient](music/horror_ambient/README.md) | 1 | OpenGameArt | Ambient horror: creeping dread, horror genre bed. |
| music | [sad_contemplation](music/sad_contemplation/README.md) | 1 | OpenGameArt | Reflective/sad: quiet realization, aftermath, thoughtful beats. |
| music | [sad_emotional_piano](music/sad_emotional_piano/README.md) | 1 | OpenGameArt | Sad/emotional piano: heartbreak, regret, reconciliation ending. |
| music | [sad_music_box](music/sad_music_box/README.md) | 4 | OpenGameArt | Fragile/sad/creepy music box: childhood memory, eerie or tender moments. |
| music | [suspense_darkest_hour](music/suspense_darkest_hour/README.md) | 1 | OpenGameArt | Dark suspense: dread build-up, villain/threat, plot twist setup. |
| music | [tense_assault](music/tense_assault/README.md) | 1 | OpenGameArt | Fast tense/action: chase, fight, high-stakes peak. |
| music | [tense_courtroom](music/tense_courtroom/README.md) | 2 | OpenGameArt | Tense/serious: confrontation, accusation, judgment scenes. |
