#!/usr/bin/env python3
"""Ingest CC0 Freesound previews. Key from env FREESOUND_KEY (never commit it).
Usage: FREESOUND_KEY=... python3 tools/ingest_freesound.py"""
import os, sys, json, re, subprocess, urllib.parse
from pathlib import Path
KEY = os.environ.get("FREESOUND_KEY") or sys.exit("set FREESOUND_KEY")
ROOT = Path(__file__).resolve().parent.parent / "assets" / "audio"
# (kind, folder, query, where_to_use, max_dur, n)
Q = [
 ("people","laughing","laugh","Laughing: funny reactions, mocking, comedic beats.",6,8),
 ("people","laughing_evil","evil laugh","Evil/villain laugh: reveal of antagonist, smug moments.",8,5),
 ("people","crowd_laughter","crowd laughter","Audience/crowd laughing: public embarrassment, sitcom beats.",8,5),
 ("people","angry_shout","angry shout man","Angry male shout: confrontation, scolding, rage.",5,8),
 ("people","angry_shout_female","angry shout woman","Angry female shout: arguments, scolding.",5,6),
 ("people","scream","scream","Screams: fear, shock, horror jump scares.",5,8),
 ("people","gasp","gasp","Gasps: shock, surprise, realization.",3,8),
 ("people","crying","crying sobbing","Crying/sobbing: sad, heartbreak, regret.",8,8),
 ("people","sigh","sigh","Sighs: tired, disappointed, relief.",4,6),
 ("people","cough_clear_throat","cough","Coughs/throat clear: awkward, interrupt, sick.",4,5),
 ("people","grunt_effort","grunt effort","Effort grunts: lifting, throwing, getting hit.",3,8),
 ("people","pain_ow","pain ouch","Pain/ouch reactions: getting hit, falling.",3,6),
 ("people","punch_hit_body","punch body hit","Punch/body hit impacts: fight beats.",3,8),
 ("people","crowd_cheer","crowd cheer","Cheering crowd: victory, celebration.",8,5),
 ("people","crowd_boo","crowd boo","Booing crowd: rejection, embarrassment.",8,4),
 ("people","crowd_ooh","crowd ooh","Crowd 'ooh' reaction: burn, drama, gossip.",6,4),
 ("people","whisper","whisper","Whispering: secrets, tension, quiet moments.",8,5),
 ("people","kids_laugh_play","child laugh","Kids laughing/playing: childhood flashbacks, wholesome.",8,5),
 ("sfx","throwing_whoosh","throw whoosh","Throw/swing whoosh: tossing objects, swings, dodges.",3,8),
 ("sfx","slap","slap","Slap sounds: comedic or angry slap.",2,6),
 ("sfx","glass_smash","glass smash","Glass smash: thrown objects, anger, accidents.",4,6),
 ("sfx","plate_dishes_break","plate break","Plates/dishes breaking: kitchen fights, accidents.",4,6),
 ("sfx","food_eating","eating chewing","Eating/chewing: meal scenes.",6,4),
 ("sfx","phone","phone notification","Phone notification/vibrate/ringtone: texts, calls.",4,6),
 ("sfx","money_coins","coins money","Coins/money: utang, paying, counter transactions.",4,6),
 ("sfx","cloth_rustle_bag","bag rustle cloth","Cloth/bag rustle: grabbing bags, clothes, hugging.",4,5),
 ("sfx","comedy_boing_fx","cartoon boing","Cartoon boing/bonk: comedic accents.",3,6),
 ("sfx","sting_dramatic_hit","dramatic hit sting","Dramatic stingers: plot twist, reveal.",5,6),
 ("sfx","riser_whoosh","riser","Risers: build tension before reveal.",8,5),
 ("sfx","heartbeat","heartbeat","Heartbeat: fear/tension, emotional beats.",10,3),
 ("sfx","clock_tick","clock tick","Clock ticking: waiting, tension, time passing.",10,3),
 ("sfx","packing_tape","packing tape","Packing tape ripping/sealing moving boxes.",4,4),
 ("sfx","flashlight_click","flashlight click","Mechanical flashlight toggle click.",2,4),
 ("sfx","floorboard_creak","floorboard creak","Creaking ancestral house wooden floorboards.",5,6),
 ("sfx","attic_ladder","wooden attic ladder","Squeaky wooden attic/kisame ladder steps.",6,4),
 ("sfx","wood_crack","wood crack","Dry wood or ceiling plywood cracking/prying.",4,5),
 ("sfx","paper_flip","page turn paper flip","Turning/flipping yellowed sketch or diary pages.",4,6),
 ("sfx","deadbolt_lock","deadbolt metal latch","Heavy metal sliding bolt/deadbolt locking.",4,5),
 ("sfx","power_drill","power drill","Electric drill mounting locks or hardware.",5,4),
 ("sfx","water_drip_sink","water drop faucet drip","Single water drop plink in stainless sink.",4,5),
 ("sfx","ceramic_cup","ceramic cup saucer","Coffee cup/plate clink on saucer or wood table.",3,5),
 ("sfx","sub_boom_horror","horror sub boom","Muted horror sub-boom & dread cliffhanger drop.",6,5),
 ("sfx","phone_vibrate","phone vibrate","Smartphone vibrating on wooden table.",4,4),
]
def api(path):
    r = subprocess.run(["curl","-s","-m","60",f"https://freesound.org/apiv2{path}&token={KEY}"],capture_output=True,text=True)
    return json.loads(r.stdout)
def clean(n): return re.sub(r"[^a-z0-9]+","_",n.lower()).strip("_")[:40]
LIC='license:"Creative Commons 0"'
out=[]
for kind,folder,q,use,maxd,n in Q:
    p="/search/text/?"+urllib.parse.urlencode({"query":q,"filter":f'{LIC} duration:[0.2 TO {maxd}]',"sort":"rating_desc","page_size":n,"fields":"id,name,username,license,duration,tags,previews,url"})
    try: res=api(p).get("results",[])
    except Exception as e: print("ERR",folder,e); continue
    d=ROOT/kind/folder; d.mkdir(parents=True,exist_ok=True); files=[]
    for r in res:
        if "publicdomain/zero" not in r["license"]: continue
        u=r["previews"]["preview-hq-ogg"]; fn=f"{r['id']}_{clean(r['name'])}.ogg"
        subprocess.run(["curl","-s","-m","60","-o",str(d/fn),u])
        if (d/fn).stat().st_size<500: (d/fn).unlink(); continue
        files.append(dict(file=fn,name=r["name"],user=r["username"],url=r["url"],duration=round(r["duration"],1),tags=r["tags"][:8]))
    out.append(dict(kind=kind,folder=folder,query=q,use=use,files=files)); print(f"{kind}/{folder}: {len(files)}")
(ROOT/"_freesound_sources.json").write_text(json.dumps(out,indent=1),encoding="utf-8")
