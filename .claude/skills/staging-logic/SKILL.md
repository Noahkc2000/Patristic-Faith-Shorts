---
name: staging-logic
description: The common-sense staging check for EVERY shot on BOTH channels — where people are, which way they face and move, where they would really sleep, eat or work, who is shown when Scripture names a messenger, whether buildings stand on bases and floors, whether the background is filled with what belongs, whether lights and objects are carried by someone, and whether a reused component brought something wrong from another video. Load it when planning or building any shot, and in pre-render QA; and whenever the owner says "walking backwards", "that's obviously not right", "unrealistic", "empty", "floating", "where would he really be", or "I can't tell what's happening".
---

Start with the one-page World Card: .claude/skills/scene-detail/references/WORLD_CARD.md (place, hour, light, camera, things: what to decide, in what order, with which tool).

## WHAT TO DO (ten lines)
1. Write a costume line and a place line for every shot: who is there, what they wear and hold, which door, step, floor and lamp (section 7).
2. Put each person where they would really be at that hour (section 2). Show the speaker the text names (section 3).
3. Make every walker face the way they travel, with planted feet (section 1). New walks: `planRoute` in `src/engine/motion/Locomotion.ts`.
4. People are drawn OVER the 3D set. Whatever a person stands behind goes in the set's `Front` piece (section 4d).
5. A person seen through a window or a door is clipped to BOTH faces of the opening (section 4d).
6. Filter background people against the solid things: `keepVisible(people, cams, occluders)` (section 4c).
7. Keep the same door, step, floor and lamp in every shot of a place. A house door opens INWARD and the same way every time.
8. Stand everything on something real, and keep lines and round shapes off heads (sections 4 and 4b).
9. Lay the stills of one place side by side and compare them. Then follow each person through a sheet of one frame a second.
10. Answer every line of the checklist in section 8 for the first, middle and last frame of each shot.

# Staging logic — "would a stranger believe it at a glance?"

Owner, Joseph v1 review (2026-12-10): *"why are they walking backwards … that is obviously not right"*, *"have Joseph
sleeping in a spot where he would realistically sleep and not outside"*, *"when Joseph is told to go home is that an angel
telling him? … illustrate that way more clearly"*, *"the pillars go all the way down below their feet and past the bottom of
the screen. They are supposed to stop and have a base"*, *"it just shows a temple and the rest of the scene is empty"*,
*"show people with torches … better than a bunch of floating torches"*. All of these are staging errors a viewer catches
in under a second. This skill is the checklist that catches them first. It works with shot-design (camera), object-truth
(objects), scene-detail (places) and tool-handling (hands).

## 1. Facing and moving (the rig's rules)
- `turn > 0` without `flip` faces screen-RIGHT; `flip` mirrors. A walker faces the way they travel: moving +x → no flip
  and turn > 0; moving −x → flip. The walk cycle direction follows sign(turn). (Joseph S10 had flip + turn > 0 while
  moving right = walking backwards.)
- Feet stay planted: the figure's world speed = `walkSpeed / 400` m/s. An animal walking with them uses the same speed
  (Equine `speed` m/s). A slower cycle than the travel = skating; faster = moonwalking.
- Never move a front-facing figure UP the screen (reads as walking backwards) — use `back` for walking away.
- A group travelling together: leader at the animal's head, rider/carrier beside or behind, all facing the same way.
- (owner, 2026-11-30) people never walk through each other; important animals/props are large enough to read; no symbolic action that looks odd (e.g. a spear stabbing an empty cross).

## 2. Where would they really be? (place logic)
- People sleep INDOORS at night (1st-century Galilee/Judea: a mat on the floor of the house's main room or upper room, a
  blanket, a lamp in a wall niche), not sitting outside on the ground. Shepherds in the fields are the exception the story
  names.
- People eat reclining or sitting at low tables, work at benches in a courtyard/workshop by day, draw water at a well.
- Night scenes: indoors lamplight, outdoors moon/torches. Day work in daylight.
- Check `src/lore/04` (25 staged scenes) for the documented staging of famous scenes before improvising.

## 3. When Scripture names a speaker, SHOW the speaker
- "An angel of the Lord appeared to him in a dream" → the angel is IN the shot with the sleeper, clearly an angel (white
  robe, wings, soft light, the reverence guard), facing/addressing him, with a gesture that matches the words ("Go home"
  → an open hand toward the doorway, palm up). Then the light blooms and the angel is gone, and the sleeper wakes and
  RISES in the same space. A stamp names it ("AN ANGEL · MATTHEW 2:19–21").
- Never leave the viewer to infer who spoke from a glow alone.
- Holy figures never shown in an undignified way; God the Father never as a man (CLAUDE.md §2).

## 4. Everything stands on something
- Columns: base (plinth + torus) on a stylobate (steps) on the floor; capital + entablature on top. They END on the floor
  inside the frame or behind a clearly lower foreground object — never run down past people's feet and off the bottom.
- Walls have footings, buildings have ground lines, doors have thresholds and thickness, steps lead somewhere.
- People's feet on the floor plane (contact shadow); props on surfaces; carried things in hands.
- (3D sets, owner 2026-12-08) Characters never stand inside a 3D object; check feet on the floor and occlusion order.
- A light source is carried, mounted or set down: torches in hands (a person holding each), lamps on stands/niches/in hands.

## 4b. Tangents and group shots (owner, Forgive v5: "the face line is weird and the hair is cut off")
- **No set line lands on a head.** A wall seam, door jamb, lintel, pole, roof edge or window frame that meets a head reads
  as a string, a shelf or a hat. Check every head against the lines behind it; move the person or the camera (or use an
  opt-in like YardView `seamless`, which joins the wall above the door so no seam runs up from the jambs).
- **Every named person in a group is fully visible:** no head cut by the frame edge, none hidden behind another's head.
  Stage in DEPTH with the camera a little ABOVE eye level (~1.9 m) so the person behind shows over the shoulders of the ones
  in front — at eye level a back-row head hides behind the big rig heads in front.
- **Nothing round behind a head** (a rosette, shield, lamp, window arch centred on it): it reads as a halo.

## 4c. Nobody ON a roof, nobody INSIDE a tent (owner, Goliath re-cut 2, 2026-12-21: "people are in the middle of the tents as well as on top of the tents in the background")
**Why it happens:** on this channel the 2D people are always painted OVER the 3D set. The set can never hide a person. So a
man who stands BEHIND a tent, hut, wall, cart or rock is painted on its roof, and a man whose spot is INSIDE its footprint
looks as if he grew out of it. An army or crowd that is scattered by a rule (rows, islands, random spots) WILL land there.
- **Every solid piece near background people is declared, and the crowd is filtered:** `keepVisible(people, cams, occluders)`
  from `src/engine/world/Occluders.ts` (boxes, ridge tents, cones; self-test `npx tsx tools/qa_occluders.ts`). It leaves out
  anyone inside a footprint, wholly behind a solid, or HALF behind one (a head over a roof edge reads as a man on the roof).
- **Ask from fixed cameras, never from "this frame's camera":** pass the shot's first, middle and last camera. A test that
  changes with the frame makes a man pop out as the camera moves.
- **A filtered camp can end up EMPTY.** Then place two or three people BY HAND in open ground you have checked (clear of
  tents, rocks and the main person's head for the whole move), doing something that belongs there (watching the newcomer,
  talking, carrying). Search for the spots with numbers (project the feet and the head through each camera), then look.
- **Nothing tall behind the main person's head:** a flag pole, spear rack, tent pole or tree trunk that meets the head or
  runs beside a held staff reads as a second staff or a horn. Switch it off for that shot (an opt-in on the set, e.g.
  `standards={false}`) or move the camera. (Same rule as §4b, for set dressing.)
- **A camp floor in a close shot is not a flat colour:** clumps of dry grass thinned on the walked line, a few stones, none
  inside a tent (`CampGround` in src/goliath/v3/ElahSet3D.tsx is the model). No ink hulls on blades and pebbles.
- **Look at it.** The code check warns when a crowd is drawn over a 3D set with no occluder test, but only a still shows a
  man on a roof: on every draft, read each wide and each camp/street/court shot for heads above roof lines and bodies cut
  by a wall.

## 4d. Behind a sill, a table, a counter (owner, Nicholas v5, 2026-12-23) and the ready sets: `docs/research/ULTRA_2026-12/18b_HERO_SETS_BUILD.md`
- **A person seen through a window or a door is clipped to BOTH ends of the opening**, the wall's outer face AND its inner face: two nested `ClipQuad`s at z 0 and z minus the wall's thickness (`ClipQuad` in `src/nicholas/NicholasArt.tsx`; wall numbers in `NicholasWorld.tsx`). Clipped to the outer edge alone, the body is painted over the sill. When the true cut hides too much of the person, move the OPENING, never the camera the owner approved.
- **In a NEW shot on a 3D set the ready-made cut is `<SeenThrough id cam hole>`** (`src/engine/sets/SeenThrough.tsx`). It cuts by both ends of the hole, for any camera. `hole` is a box as deep as the wall is thick: a ready set's own `room.open[i]`, or `{min, max}` in the set's metres. `cam` is the shot's own camera at that moment.
  - Wrap only a person who stands BEYOND the wall. A hand or an arm that comes INTO the hole (hands on a sill) is drawn by itself with `ends="near"`.
  - Before building, for the shot's first and last camera: `checkSeenThrough(cam, hole, [{name, at}])`. It names a person who should not be wrapped, one the opening does not show, a face cut by the edge and a sliver of a body.
  - A slit nearly as deep as it is wide: say `axis`, the direction the hole goes through the wall (0 along x, 1 up and down, 2 along z).
  - This figure's hair ends near 2.1 m and a period door is about 1.95 m, so the lintel cuts the hair of a man just outside. Stand him a step back if the head must be whole.
- **Anything a person stands BEHIND goes in the set's `Front` piece** (a table, a counter, a column, a boat's edge) and the angle is marked `fg: true`, or the person stands on top of it.
- **The frame is narrow:** the main person within about 14 degrees of the middle of the view.
- **A low camera that looks up cuts people at the knees.** Stand them on the steps, or farther away.
- **Each angle names its own spot for the second person.** A spot that works in one view hides them behind the first in another.
- **A high view shows what the camera stands on.** Stand at the roof's inner edge.

## 5. Fill the frame with what belongs
- No large empty areas behind the action. Build the PLACE: e.g. the Temple court = the sanctuary façade, the inner wall
  and gate, porticoes with columns, paving in perspective, altar smoke, pilgrims, a scribe, doves. A house = mats, jars,
  a low table, bread, a niche lamp, a peg with a cloak. A road at night = soldiers in a column, torches, the town on its hill.
- Fill only with period-true things (scene-detail), keep the action's silhouette clear, and keep the area behind the
  captions calm.
- A foreground piece (table, jar, trough, column edge) gives depth in most interiors and yards.
- Background PEOPLE and animals (owner 2026-12-18): plan them with `.claude/skills/living-world/` — the right amount per place,
  hour, mood and shot; walkers face where they go and never cross a face or the key background action on a key line;
  standing groups in a ring with one talker; everyone on their depth line with a contact shadow (`src/engine/world/`).

## 6. Reused components carry their old story (audit them)
- A component borrowed from another video may still hold that video's details. Joseph v1's donkey used the 1204 sack
  video's `pack` — with looted church silver (chalice, gold candlestick, censer) poking out, right behind Mary's head.
  Before using any shared component: read its props/defaults, look at it at full size, and turn off what doesn't belong
  with an OPTION (never change the default: other videos must render unchanged), e.g. `packLoot={false}`.

## 7. Continuity of the story in the picture
- Who is carrying whom, who leads, what time it is, indoors/outdoors, and what was established must match the narration
  and the previous shot ("that same night" → night; "go home" → the doorway home in the shot).
- Every event's cause is visible or said (CLARITY_PASS: say the why).
- **WHAT A PERSON WEARS OR HOLDS NEVER CHANGES OFF SCREEN** (owner, Goliath re-cut 2, 2026-12-21: "why does david not have
  armor then all of a sudden have armor that he is taking off?"). David walked in wearing a tunic; the next shot opened
  with a mail coat already on him; only the helmet was put on and taken off on screen; two shots later the coat was gone
  again. Rule: for every person, write down what they wear and hold in EACH shot (a "costume line" in the shot list). Any
  change between two shots must be either SEEN happening (who gives it, whose hands, where it goes) or SAID in the
  narration while a picture shows it. If there is no time to show a thing going on and coming off, do not put it on:
  tell the beat with the ONE object you can show completely (here: only the helmet; David stays in his tunic).
  A removed thing is last seen in a hand or on the ground, never just absent.
- **SHOW WHY with the picture when the voice does not say it** (same review). "David took it off" has no reason in the
  narration, so the picture gives one: the king's helmet sits too big on the boy, down at his eyebrows.
- **EVERY PERSON'S SIDE IS NAMED ON SCREEN** (owner, same day: "is goliath sauls son? i dont get the story"). A famous story
  is not known to everyone, and the owner himself could not tell who belonged to whom. Each named person and each group
  gets ONE label that says whose they are, the first time they appear, in words that ADD to the caption (never repeat
  it): ISRAEL'S ARMY, ISRAEL'S KING, HE'LL FIGHT GOLIATH. A label like "KING SAUL'S OWN" under the caption "KING SAUL PUT
  HIS OWN ARMOR" adds nothing. Two people or sides must also LOOK different: if a friend's helmet is the same drawing as
  the enemy's helmet, viewers link them. Test: could a stranger say, for every person on screen, "friend or enemy of the
  hero, and why is he doing that"?

- **A BODY PART BELONGS TO SOMEONE, AND SO DOES THE HAND THAT TOUCHES IT** (owner, the furnace, 2026-12-21: "make it clear
  on whose hair and clothes they are checking for burns and match it with someone unless the character wasn't shown
  yet"). The ending cut to a lock of hair, a hem and a nose: three inserts of nobody. Rule: an insert of a part of a
  person (hair, hem, hand, foot) STARTS ON THAT PERSON'S FACE in the same shot, then moves to the part; and whoever
  touches or checks it is a person the video has already shown, in the same clothes (sleeve colour is enough to know
  him), seen arriving before he acts. Three checks in a row use three different people and three different actions
  (lift a lock, lift a hem with both hands, lean in and sniff). Never a new unnamed hand from off-frame.
- **THE SAME PLACE KEEPS THE SAME DOOR, STEP, FLOOR AND LAMP IN EVERY SHOT** (owner, Nicholas v2, 2026-12-22). A house door
  opens INWARD and the same way in every shot, and the light in a doorway is the light of the room we just saw (one constant
  for the night). Lay the stills of one place side by side and compare them.
- **ONE PERSON KEEPS ONE STAGE NAME** (the `id` of his entry in `characters`) in every shot of the video. The probe, the first-cut check and the walk check follow a person by that name; a new name at a cut makes him a new person to every check.
- **A HELPER NEVER STANDS EXACTLY BEHIND THE PERSON HE HANDLES** (same pass). Two soldiers stood straight behind the men
  they push: their helmets sat on the men's heads like second hats and their faces were gone. Half a body to the outside,
  reaching in, face in view. In a narrow frame count the heads at one depth first: five heads do not fit side by side.

## 8. QA checklist — answer every line for every shot (first, middle, last frame)
☐ each walker faces their travel direction; feet planted at the travel speed; animals match
☐ each person is where they would really be for this hour and action
☐ every speaker the text names is visible and identifiable; gestures match the words
☐ columns/walls/doors/steps have bases, thickness and ground contact inside the frame
☐ no floating lights or props; every torch/lamp/tool has a holder or a surface
☐ no big empty zones behind the action; everything added belongs to the place and period
☐ reused components checked for leftovers from other videos
☐ the picture matches the narration's time, place and who-does-what
☐ no seam/jamb/pole/edge touches a head; no round shape centred behind a head; every person in a group fully visible
☐ nobody is painted over a sill, table, counter or tent they stand behind; window and door people clipped to both faces
☐ the same door, step, floor and lamp as in every other shot of this place; the door opens the same way

## HONEST LIMITS
- No tool reads a picture for staging sense. Most lines here are judged by eye on full-size stills.
- `keepVisible` only knows the solid things you declare. It cannot see a set piece nobody listed.
- The code check warns when a crowd is drawn over a 3D set with no occluder test. Only a still shows a man on a roof.
- The self-test of the ready sets cannot see one person hiding another. Look at the picture.
- In a new video a person can face any way (`turned=`, stage 7). People in armour, vestments or modern clothes still face the camera or turn their backs. Lying round a table at a meal is not built.
- The ready sets are empty stages with plain colour outside their doors and windows.

---
#### Which way people face (stage 7, 2026-12-26)
In a NEW video a person can face any way: `turned=` on `<LampRig>` (apostolic-shorts, "Turned views").
- People who talk face EACH OTHER, not the lens.
- A walker faces the way he goes. The rig audit warns WALK-WAY when a turned body moves against its facing for half a
  second: that is a man walking backwards. Look first: with a camera that travels the picture can lie.
- A person who listens to someone behind him turns the head first (`turnedHead=`), then the body.
- People in clothes the turn cannot draw yet (soldiers in armour, bishops, priests, modern clothes) still face the lens or
  show their backs with the older drawing. Stage them so that this is natural: on guard at a door, at an altar, in a row.
