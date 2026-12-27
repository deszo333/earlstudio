# Earl Studio 2.5D — Cross-Theme Props Kit (`props_25d_kit.js`) Usage Guide

**Module:** `modes/2.5d/engine/web/core/props_25d_kit.js`
**Style Guarantee:** 100% PBR `CanvasTexture` (`map + bumpMap`), zero solid untextured colors, zero placeholder faces (`drawLocked25DPortrait`), and `surfaceY` / `hasInteriorRecess` metadata built in.

## Quick Import
```js
import {
  buildFramedPortrait,
  buildDetailedWindow,
  buildMissingCurtainWindow,
  buildSwingDoor,
  buildTable,
  buildChair,
  buildFence,
  buildWroughtIronGate,
  buildHousePlaque,
  buildShrub,
  buildWateringCan,
  buildSteamingMug,
  buildWrappedGift,
  buildGiftBag,
  buildMovingBox,
  buildMailbox,
  buildReadableProp,
  makeYardPhotoBackdrop,
  buildDarkDripDrop,
  buildSpreadingCeilingStain,
  buildReturnToSenderBox,
  buildRollUpGarageDoor,
  buildGateMailbox,
  buildUtilityBills,
  buildTravelDuffelBag,
  buildKeyProp,
  buildGarageShelf,
  buildGardenHose,
  buildUtilityCutter,
  buildBuzzingFlies,
  buildInsertHand,
} from '../core/props_25d_kit.js';
```

## Available Exports & Parameters

| Export | Tags | Key Parameters & Defaults | Notes |
| :--- | :--- | :--- | :--- |
| `buildFramedPortrait(opts)` | `interior`, `portrait`, `hero` | `{ w=0.72, h=0.54, tiltX=0, titleText='', subjects=[], drawBackdrop=null }` | Uses real `drawLocked25DPortrait()` (`F-001` compliant); tags `portraitProp.usesLockedCutout = true` |
| `buildBed(opts)` | `interior`, `furniture`, `solid` | `{ w=1.48, l=2.05, h=0.54, frameHex=0x5c3c24, blanketHex='#6d8299', pillowHex='#f1ece2', unmade=false }` | Textured bedroom bed w/ rumpled unmade variant & `surfaceY` |
| `buildStairs(opts)` | `interior`, `architecture`, `solid` | `{ steps=8, width=1.65, stepH=0.24, stepD=0.32, woodHex=0x5c3c24, railSide='left' }` | Indoor wooden staircase w/ risers, treads, handrail & `topY` |
| `makeYardPhotoBackdrop(ctx, w, h)` | `portrait`, `backdrop` | Callback for `buildFramedPortrait({ drawBackdrop })` | Sunny PH sky + lawn + house backdrop |
| `buildDetailedWindow(opts)` | `architecture`, `window` | `{ w=1.75, h=1.45, curtainBase='#e9e4d9', curtainStripe='#8ab0c9', lace=false, glassAlpha=0.55 }` | Guarantees `curtainZ >= mullionFrontZ + 0.025` (`F-007`); exposes `userData.curtains` |
| `buildMissingCurtainWindow(opts)` | `architecture`, `window`, `horror` | `{ w=1.92, h=1.56, missingSide='right', curtainBase='#ddd6c8', lace=true }` | Bare curtain rod + brass rings + black glass void; exposes `userData.remainingCurtain` |
| `buildSwingDoor(opts)` | `architecture`, `door` | `{ w=1.36, h=2.76, woodHex=0x5b3b24, knobHex=0xd9a74a, withRecess=true, swingOut=true, hingeSide='left', recessDepth=0.72 }` | Built-in dark interior recess (`hasInteriorRecess=true`); supports left/right hinge & inward/outward swing; works with `guard.registerDoor()` |
| `buildTable(opts)` | `furniture`, `solid` | `{ w=1.5, h=0.88, d=0.82, woodHex=0x6b4528, runner=true, apron=true }` | Exposes `userData.surfaceY` for `guard.placeOnTop()` |
| `buildChair(opts)` | `furniture`, `solid` | `{ seatH=0.52, woodHex=0x5d3b22 }` | Exposes `userData.surfaceY` |
| `buildFence(opts)` | `exterior`, `fence`, `solid` | `{ length=8.0, height=1.35, style='plank'\|'picket', sightlineSafe=true }` | Clamps height `<= 1.40m` when `sightlineSafe: true` (`F-006`) |
| `buildWroughtIronGate(opts)` | `exterior`, `gate`, `solid` | `{ span=2.64, pillarH=1.42, railTopY=1.12, pillarHex='#6e685f' }` | Exposes `userData.{pillarL, pillarR, capR}` (`capR.userData.surfaceY` ready for notes/props!) |
| `buildHousePlaque(opts)` | `exterior`, `sign` | `{ text='24', bgHex='#1e293b', fgHex='#f8e6a0', w=0.56, h=0.34 }` | Crisp framed house number / sign |
| `buildShrub(opts)` | `exterior`, `foliage` | `{ scale=1.0, flowerHex=null, baseHex='#264f22' }` | Garden bush / swaying foreground branch cluster |
| `buildWateringCan(opts)` | `handheld`, `garden` | `{ bodyHex='#3b82f6', withDrops=true }` | Drops parented inside group (`F-007`); attach via `guard.attachToActorHand()` |
| `buildSteamingMug(opts)` | `handheld`, `interior` | `{ bodyHex='#e8e2d5', stripeHex='#b45309', withSteam=true }` | Exposes `userData.updateSteam(t, rawU)` |
| `buildWrappedGift(opts)` | `handheld`, `prop` | `{ w=0.36, h=0.28, d=0.30, paperHex='#d48a4e', ribbonHex='#991b1b' }` | Exposes `userData.surfaceY` |
| `buildGiftBag(opts)` | `handheld`, `prop` | `{ w=0.28, h=0.34, d=0.16, bagHex='#c29b6c', badgeHex='#991b1b' }` | Kraft/gift bag for porch/fence or handheld carry |
| `buildMovingBox(opts)` | `prop`, `solid` | `{ w=0.68, h=0.52, d=0.52, labelTop='FRAGILE' }` | Textured cardboard box with tape & `surfaceY` |
| `buildMailbox(opts)` | `exterior`, `solid` | `{ postH=1.15, boxHex=0x3b4856 }` | Post-mounted suburban mailbox with flag |
| `buildReadableProp(opts)` | `handheld`, `hero` | `{ kind='letter'\|'phone'\|'id_card'\|'note', title, body, accentHex }` | Crisp readable handheld prop for `attachToActorHand()` |
| `buildBed(opts)` | `interior`, `furniture`, `solid` | `{ w=1.48, l=2.05, h=0.54, frameHex, blanketHex, pillowHex, unmade=false }` | Exposes `userData.surfaceY` |
| `buildStairs(opts)` | `interior`, `architecture` | `{ steps=8, width=1.65, stepH=0.24, stepD=0.32, woodHex, railSide='left'\|'right'\|'both' }` | Exposes `userData.{topY, totalRun}` |
| `buildWindowActorFrame(opts)` | `architecture`, `window`, `hero` | `{ w=1.84, h=1.46, frameHex, curtainBase, interiorHex, withShutters }` | Dedicated window for actors watching from inside: flush opaque room recess, NO face-bisecting center mullion, hardware `userData.clipActorToWindow(actor)` (`F-012`) |
| `buildStairwellModule(opts)` | `interior`, `architecture`, `hero` | `{ steps=8, width=1.76, stepH=0.24, stepD=0.34, landingDepth=1.35, doorOpenAngle=0.28, withUpperSconce=true, withRunner=true }` | Complete 2-story stairwell w/ dual rails, runner, upper landing + balustrade, recessed top door & warm upper sconce (`F-012`) |
| `buildStepLadder(opts)` | `interior`, `prop`, `solid` | `{ height=1.92, width=0.64, rungs=5, woodHex=0x7c5432 }` | Folding wooden A-frame step ladder w/ treads, steel spreader hinges & `surfaceY` / `topRungY` |
| `buildFlashlight(opts)` | `handheld`, `horror`, `lighting` | `{ length=0.28, bodyHex='#2a303a', beamLength=4.2, beamRadius=1.15, withBeam=true }` | Knurled handheld flashlight w/ glowing lens, volumetric light cone, live `SpotLight` & `userData.setOn(bool)` for `attachToActorHand()` |
| `buildPaperStack(opts)` | `interior`, `prop`, `solid` | `{ w=0.42, d=0.54, thickness=0.16, sheets=9, tintHex='#e6d6b0', weathered=true }` | Staggered stack of aged/yellowed papers or dossiers w/ `surfaceY` |
| `buildCeilingHatch(opts)` | `interior`, `architecture`, `horror` | `{ w=1.28, d=1.24, frameHex=0x523723, stainIntensity=0.9, openAngle=0 }` | Recessed attic access panel w/ dark upper void, spreading brown water stain & animated `userData.setOpenAngle(rad)` |
| `buildJalousieWindow(opts)` | `architecture`, `window`, `ph` | `{ w=1.56, h=1.44, frameHex=0x523622, slats=10, nightMode=false }` | Authentic PH frosted-glass-blade jalousie window w/ louver tracks, crank & overcast/night sky backing |
| `buildSketchSheet(opts)` | `interior`, `portrait`, `hero`, `horror` | `{ w=0.78, h=1.02, subjects=[], mode='sleeping_kids', detailLevel=1.0, paperHex='#e7d7b2' }` | Graphite/charcoal sketch on aged paper compositing real locked `H1_p1p4_bold` cutouts (`usesLockedCutout: true`, `F-001` compliant) |
| `buildCeilingWithPortal(opts)` | `interior`, `architecture`, `horror` | `{ roomW=10, roomD=12, centerZ=0.5, ceilingY=3.45, portalX=0, portalZ=-1.65, portalW=1.28, portalD=1.24, ceilingMat }` | 4-panel punched-through ceiling cutout eliminating unbroken ceiling tiles over open ceiling hatches (`F-014`) |
| `buildForSaleSign(opts)` | `interior`, `exterior`, `sign`, `hero` | `{ w=0.72, h=0.52, title='FOR SALE', sub='IBINEBENTA ANG BAHAY' }` | Weathered Filipino house-sale placard communicating selling intent visually even with captions OFF |
| `buildEmptyWallNailMark(opts)` | `interior`, `continuity`, `prop` | `{ w=0.78, h=0.58 }` | Faded rectangular wall dust outline + bare nail proving removed wall-portrait continuity across cuts (`F-018`) |
| `buildFloorEntryHatch(opts)` | `interior`, `architecture`, `horror` | `{ w=1.24, d=1.12, lidSide='left', withUpLight=true, withShaft=true }` | Reciprocal open attic floor hatch w/ hinged lid, peeking ladder rails, warm spill decal & motivated up-light (`F-014`) |
| `buildPitchedAtticTrusses(opts)` | `interior`, `architecture`, `horror` | `{ zPositions=[-3.6,-2,-0.4,1.2], spanWidth=9.2, tieY=3.65 }` | Exposed dark timber collar beams & pitched roof rafters for attics, lofts & barns |
| `buildCeilingCrackPovFrame(opts)` | `interior`, `architecture`, `horror` | `{ woodHex=0x1a120d, slats=null }` | Foreground overhead dark wooden ceiling-crack/vent slats framing steep ~70deg top-down POV cameras |
| `buildCeilingFan(opts)` | `interior`, `ph`, `animated` | `{ blades=3, span=1.24, dropH=0.42, bladeHex='#6c5a46' }` | Spinning PH bedroom ceiling fan with pure `t`-driven `userData.update(t, speed)` |
| `buildTornBreadBag(opts)` | `kitchen`, `food`, `prop` | `{ w=0.30, h=0.16, d=0.18, bagHex='#e8dec8' }` | Crinkled translucent Pinoy `tasty` bread bag with stray fallen slices & `surfaceY` |
| `buildBiscuitTin(opts)` | `kitchen`, `food`, `prop` | `{ w=0.28, h=0.22, d=0.24, tinHex='#9e2a2b', lidOpen=true }` | Vintage square PH `biskwit` tin with open lid, inner stack & crumbs |
| `buildRoastChickenPlatter(opts)` | `kitchen`, `food`, `hero` | `{ radius=0.28, halfMissing=true, plateHex='#e6dfd3' }` | Ceramic platter + banana leaf + golden `litsong manok` with carved missing half |
| `buildInsulationRoll(opts)` | `handheld`, `construction`, `prop` | `{ length=0.88, radius=0.21, foamHex='#d89a9e' }` | Thick rolled pink foam insulation bundle for two-hand carry beats |
| `buildMetalSlideBolt(opts)` | `hardware`, `horror`, `hero` | `{ scale=1.0, plateHex=0x3b4048, open=true }` | Heavy iron sliding barrel bolt w/ screw plates & animated `userData.setLocked(0..1)` |
| `buildPowerDrill(opts)` | `handheld`, `tool`, `prop` | `{ length=0.26, bodyHex=0xd99b26 }` | Cordless power drill w/ battery pack, chuck & steel bit for `attachToActorHand()` |
| `buildCurledPaperSheet(opts)` | `handheld`, `paper`, `horror` | `{ w=0.44, h=0.56, curl=0.032, withBackBleed=true }` | Thin curved yellowed sketch/letter sheet w/ subtle charcoal bleed-through (replaces slab blocks) |
| `buildSandwichPlate(opts)` | `kitchen`, `food`, `handheld` | `{ radius=0.19, plateHex='#ece6da' }` | Ceramic plate holding bread & roast chicken slice for feeding/domestic beats |
| `buildDarkDripDrop(opts)` | `horror`, `fx`, `prop` | `{ radius=0.048, hex=0x100c0a }` | Glossy viscous dark liquid droplet for ceiling leaks & horror drips |
| `buildSpreadingCeilingStain(opts)` | `horror`, `architecture`, `animated` | `{ w=2.6, d=2.6 }` | Animated blooming wet dark ceiling stain w/ gathering center drop (`userData.setSpread(u)`) |
| `buildReturnToSenderBox(opts)` | `prop`, `hero`, `horror`, `solid` | `{ w=0.88, h=0.68, d=0.72, stampText='RETURN TO SENDER', dented=false, stained=false, flapOpen=0, interiorMode=false, carriedGrip=false }` | Multi-state hollow corrugated hero box w/ tape-overlaid crimson stamp, `setDented` (L+R top corners), `setStained`, `setTapeCut`, `setFlapOpen`, `setCarriedGrip`, `setInteriorMode` |
| `buildRollUpGarageDoor(opts)` | `exterior`, `architecture`, `hero` | `{ w=3.4, h=2.6, slats=16, baseHex='#66716e', rustHex='#6e3218', openAmount=0, jamTilt=0 }` | Weathered rusty corrugated metal roll-up garage door w/ solid light-tight backing plate, overlapped tracks, `setOpenAmount(u)` & `setJamTilt(rad)` |
| `buildGateMailbox(opts)` | `exterior`, `prop`, `hero` | `{ w=0.34, h=0.40, d=0.16, bodyHex='#3b4b41', rustHex='#75381c', open=0 }` | Rusty gate/wall-mounted metal mailbox w/ single front `MAIL` plate, wide-clearance hinged lid (`userData.setOpen(u)`) & inner cavity |
| `buildUtilityBills(opts)` | `handheld`, `prop` | `{ count=3, w=0.24, h=0.115 }` | Fanned stack of 2–3 crisp plain white utility bill envelopes w/ address window & postmark |
| `buildTravelDuffelBag(opts)` | `handheld`, `prop`, `solid` | `{ w=0.58, h=0.30, d=0.28, bodyHex='#374c5e', trimHex='#231f1c' }` | Canvas travel duffel bag w/ leather end caps, zipper, carry handles & `surfaceY` |
| `buildKeyProp(opts)` | `handheld`, `prop` | `{ scale=1.0, tagText='DAN', tagHex='#c2410c' }` | Brass spare key + steel keyring + labeled tag (`attachToActorHand` compatible) |
| `buildGarageShelf(opts)` | `interior`, `furniture`, `solid` | `{ w=1.45, h=1.85, d=0.48, steelHex=0x454c54, woodHex=0x6f553b }` | Cluttered garage shelving unit w/ paint can, oil jug & storage bin (`surfaceY`) |
| `buildGardenHose(opts)` | `exterior`, `interior`, `prop` | `{ radius=0.25, coils=5, hoseHex='#2e6e3e' }` | Coiled hanging rubber garden hose on rusted wall hook w/ brass spray nozzle |
| `buildUtilityCutter(opts)` | `handheld`, `tool`, `hero` | `{ length=0.24, bodyHex='#d99b16', bladeExtended=1.0 }` | Retractable utility/box cutter w/ segmented snap-off metallic blade (`setBladeExtended(u)`) |
| `buildBuzzingFlies(opts)` | `horror`, `fx`, `animated` | `{ count=3, spread=0.40, scale=1.85 }` | Articulated hovering flies w/ distinct thorax/abdomen/veined wings & deterministic `userData.update(t)` (`(0,0)` Box3-safe) |
| `buildInsertHand(opts)` | `handheld`, `insert`, `hero` | `{ side='right', pose='pinch_bills'\|'grip_cutter'\|'grip_box', skinHex='#e3ab82', inkHex='#241715', cuffHex='#9a5b44', knuckleTension=false }` | `H1_p1p4_bold`-styled 2.5D close-up hand/wrist insert mesh w/ front/back sandwich grip planes for macro envelope & cutter beats |

## Copy-Paste Example
```js
const gate = buildWroughtIronGate({ span: 2.64, pillarH: 1.42 });
gate.position.set(0, 0, -0.35);
setGroup.add(gate);
guard.registerSolid(gate.userData.pillarL, 'gate_L', { set: 'front_gate', margin: 0.03 });
guard.registerSolid(gate.userData.pillarR, 'gate_R', { set: 'front_gate', margin: 0.03 });

const note = buildReadableProp({ kind: 'letter', title: "PARA SA'YO", body: 'Huwag kang lumingon.' });
guard.placeOnTop(note, gate.userData.capR);
setGroup.add(note);
```
