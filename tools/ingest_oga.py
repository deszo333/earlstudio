#!/usr/bin/env python3
"""Ingest CC0 audio packs from OpenGameArt into assets/audio/<kind>/<folder>/ with a license check.
Usage: python3 tools/ingest_oga.py   (re-runnable; skips existing files)"""
import re, subprocess, json, zipfile, shutil, sys, io, os
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent / "assets" / "audio"
AUD = (".wav", ".ogg", ".mp3", ".flac")
# (kind, folder, slug, where_to_use)
PACKS = [
 ("sfx","impacts_breaking","75-cc0-breaking-falling-hit-sfx","Slams, things breaking/falling, body hits, objects dropped (S-impact beats, shock moments)."),
 ("sfx","wood_metal_foley","100-cc0-metal-and-wood-sfx","Wood/metal props: cabinets, tools, table knocks, cutlery, shelf and gate sounds."),
 ("sfx","general_100","100-cc0-sfx","Misc general SFX; browse for gadget/thud/whoosh variety."),
 ("sfx","doors","4-door-closes","Door closing in interior scenes (entering/leaving, slam on anger or exit)."),
 ("sfx","footsteps","footsteps-0","Walking footsteps on hard floor; use under walk cycles."),
 ("sfx","metal_impacts","metal-impact-sounds","Clinks, bings, bongs: metal pot/pan/coin/gate hits, comedic accents."),
 ("sfx","ui","51-ui-sound-effects-buttons-switches-and-clicks","Phone/UI taps, switches, notification-style clicks, caption/stinger accents."),
 ("sfx","creaky_door","creaky-door-hinge-spooky","Spooky door creak: slow reveals, horror/mystery entrances."),
 ("sfx","doorbell","doorbell-ring","Doorbell: visitor arrives, interruption beats."),
 ("ambience","dark_ambiences","dark-ambiences","Low dark beds for tension, night, horror, dread under dialogue."),
 ("ambience","crowd","crowd-shoutingspeaking-ambience","Crowd murmur/shouting: street, market, mob, public scenes."),
 ("ambience","outside","amb-outside-1","Outdoor daytime bed: street/yard/exterior establishing shots."),
 ("ambience","morning","amb-morning-sounds-perfect-loop","Morning birds/neighborhood loop: dawn, wake-up, calm home exterior."),
 ("ambience","crickets_night","crickets-ambient-noise-loopable","Night crickets: night exteriors, quiet/lonely beats."),
 ("music","tense_courtroom","courtroom-and-judgement","Tense/serious: confrontation, accusation, judgment scenes."),
 ("music","tense_assault","assault","Fast tense/action: chase, fight, high-stakes peak."),
 ("music","sad_emotional_piano","emotional-piano-loop","Sad/emotional piano: heartbreak, regret, reconciliation ending."),
 ("music","sad_contemplation","contemplation-0","Reflective/sad: quiet realization, aftermath, thoughtful beats."),
 ("music","sad_music_box","4-music-box-tracks","Fragile/sad/creepy music box: childhood memory, eerie or tender moments."),
 ("music","comedy_funny","comedy-funny-background-song","Comedy/funny: light gag, awkward, meme-style beats."),
 ("music","chill_loopable","a-chill-fever-loopable","Chill loop: calm background, slice-of-life, relaxed narration."),
 ("music","chill_bossa","bossa-nova","Light bossa nova: cheerful/casual, daily-life comedy-lite scenes."),
 ("music","cinematic_epic","adventure-intro-title-cinematic-epic","Cinematic epic: title card, big reveal, hero moment."),
 ("music","horror_ambient","ambient-horror-track-01","Ambient horror: creeping dread, horror genre bed."),
 ("music","suspense_darkest_hour","darkest-hour","Dark suspense: dread build-up, villain/threat, plot twist setup."),
 # v4.2 Expansion — Verified CC0 packs for horror, mystery, domestic foley, weather & Kisame trilogy
 ("sfx","paper_pages","various-paper-sound-effects","Paper rustling, unfolding notes, reading secret letters & sketches."),
 ("sfx","book_page_flips","10-book-page-flips","Crisp book and notebook page turns & rapid page flipping."),
 ("sfx","horror_hits","horror-hit-soundpack-1","Deep horror sub-booms, dread impacts, cliffhanger reveal hits."),
 ("sfx","horror_accents","horror-sfx","Creepy horror stings, eerie textures, unsettling transitions."),
 ("sfx","horror_breathing","horror-breathing","Quiet tense breathing under stealth, shock, or dread beats."),
 ("sfx","scrapes_scratches","scrapes","Scratching, scraping on wood/walls (attic/ceiling scratching beats)."),
 ("sfx","water_drops","water-drops","Single water drops and sink plinks for quiet tension beats."),
 ("sfx","water_drip_loop","dripping-water-loop","Slow dripping water loop for leaks, damp rooms, night sinks."),
 ("sfx","clicks_switches","equipment-click","Crisp mechanical click / flashlight toggle switch."),
 ("sfx","lighter_click","zippo-click-sound","Sharp metallic snap/click (flashlight, lighter, metal latch)."),
 ("sfx","jumpscare","jumpscare-sound","Sharp horror jumpscare stinger for peak reveal moments."),
 ("sfx","footsteps_surfaces","different-steps-on-wood-stone-leaves-gravel-and-mud","Surface-specific footsteps on wood, stone, gravel, leaves, and mud."),
 ("ambience","wind_hollow","wind1","Hollow eerie wind drafts (attic/kisame opening, spooky hallways)."),
 ("ambience","rain_thunder","rain-long-thunder","Heavy PH rain & long rolling thunder bed."),
 ("ambience","rain_loop","rain-loopable","Clean loopable steady rain ambience for indoor/window beats."),
 ("ambience","horror_beds","ambient-horror","Dark eerie ambient horror beds for mystery and dread scenes."),
]
def get(u, binary=False):
    r = subprocess.run(["curl.exe","-s","-L","-m","120","-A","Mozilla/5.0",u],capture_output=True)
    return r.stdout if binary else r.stdout.decode("utf8","ignore")
def clean(n): return re.sub(r"[^a-z0-9]+","_",n.lower()).strip("_")
existing_by_slug = {}
if (ROOT / "_sources.json").exists():
    try:
        for row in json.loads((ROOT / "_sources.json").read_text(encoding="utf-8")):
            existing_by_slug[row.get("slug")] = row
    except Exception:
        pass
manifest=[]
for kind,folder,slug,use in PACKS:
    dest=ROOT/kind/folder
    if dest.exists() and any(f.suffix.lower() in AUD for f in dest.iterdir() if f.is_file()) and slug in existing_by_slug:
        manifest.append(existing_by_slug[slug])
        print(f"CACHED {kind}/{folder}: {existing_by_slug[slug].get('files', '?')} files", flush=True)
        continue
    h=get("https://opengameart.org/content/"+slug)
    text=re.sub(r"<[^>]+>"," ",h)
    m=re.search(r"License\(s\):(?:&nbsp;|\s)*([A-Za-z0-9\- .]+?)\s+(?:Collections|Favorites|Tags)",text)
    lic=(m.group(1).strip() if m else "?")
    t=re.search(r"<title>(.*?)\|",h,re.S); title=t.group(1).strip() if t else slug
    a=re.search(r"Author:(?:&nbsp;|\s)*([^\s].*?)\s{2,}",text); author=a.group(1).strip() if a else "?"
    if not lic.startswith("CC0"):
        print(f"SKIP {slug}: license={lic}"); continue
    urls=sorted(set(re.findall(r'href="(https://opengameart.org/sites/default/files/[^"?]+\.(?:zip|wav|ogg|mp3|flac))"',h)))
    dest=ROOT/kind/folder; dest.mkdir(parents=True,exist_ok=True)
    n=0
    for u in urls:
        data=get(u,True)
        if not data: continue
        if u.endswith(".zip"):
            try: z=zipfile.ZipFile(io.BytesIO(data))
            except Exception: continue
            for i in z.infolist():
                if i.filename.lower().endswith(AUD) and not i.is_dir() and "__MACOSX" not in i.filename and not Path(i.filename).name.startswith("._"):
                    base=Path(i.filename); out=dest/(clean(base.stem)+base.suffix.lower())
                    out.write_bytes(z.read(i)); n+=1
        else:
            base=Path(u.split("/")[-1]); out=dest/(clean(base.stem)+base.suffix.lower()); out.write_bytes(data); n+=1
    manifest.append(dict(kind=kind,folder=folder,slug=slug,title=title,author=author,license="CC0",source=f"https://opengameart.org/content/{slug}",use=use,files=n))
    print(f"OK {kind}/{folder}: {n} files ({title} by {author})")
(ROOT/"_sources.json").write_text(json.dumps(manifest,indent=2),encoding="utf-8")
