# 21b. Light and colour that tell the story: what was built (Ultra T21, 2026-12-19)

Research: `21_LIGHT_COLOUR_RESEARCH.md` (68 sources). Code: `src/engine/light/`. Checks: `tools/qa_light.ts`,
`tools/qa_hue.py` (version 2). Sheets: comps `LightTest` (pages 0 to 4) and `LightShots` (three places, before and after).

**Status: the light plan was APPROVED by the owner on 2026-12-20 ("Yes, use it"). Every NEW video uses it; the checklist
(step D2L) and the code check look for it. Pro Look's own shading is a separate switch and still waits.**
Nothing happens to a video unless a figure is wrapped in `<Lit>`. Finished videos are untouched (golden check).

## 1. The problem in one paragraph

The channel had four separate light systems that did not know about each other: the scene wrapper's light, the rig's own
rim and form shading, the 2D light rigs with presets set by eye, and the painted light of the 3D sets. So in every
finished video each person carried the same private light: the same brightness everywhere, and the same warm edge on the
upper left, whether the sun was on the right, behind the camera, or there was no sun at all. The sets were lit well. The
people were not lit by the sets' light.

## 2. What there is now

One **light plan** per shot. You say what the light is. The plan then tells every figure five things: which side is lit,
how deep the shadow side is, whether there is a rim (edge) light and how wide, where the floor shadow falls and how soft
it is, and how bright the whole figure is.

| File | What it does |
|---|---|
| `LightPlan.ts` | The planner (pure maths). `lightPlan(spec)` then `figureLight(plan, at)`. Ten kinds of light in `LIGHT_TYPES`: sun, lowSun, overcast, dusk, moon, lamp, candle, torch, fire, window. |
| `LightKit.tsx` | The pieces you draw with: `<Lit>`, `<FloorShadow>`, `<FlamePool>`, `<DepthLayer>` (lens blur), `<AirLayer>` (haze), `litPlace()`. |
| `LightPlan3.ts` | The same plan inside the nine 3D hero sets: `lightPlan3`, `lampPlans3`, `at3`, `charKey3`. |
| `LitContext.ts` | How the plan reaches the rig. `CharacterRig` reads it; with no `<Lit>` round a figure nothing changes. |
| `ColourScript.ts` | The colour plan of a whole video: acts, `ACT_KITS`, `checkColourScript`, `scriptJson`. |
| `LightTest.tsx`, `LightShots.tsx` | The proof sheets. |

## 3. How to use it

### A 2D shot laid out in metres

```tsx
const view = {horizon: 900, camH: 1.6};                                   // where the horizon is in the picture
const plan = lightPlan({view, when: {season: 'spring', sunHour: 9}, heading: 0});   // the sun, found for you
// or: lightPlan({view, from: {az: 300, height: 32, kind: 'sun'}})          // say where the light is yourself
// or: lightPlan({view, near: {kind: 'lamp', at: [0.6, 1.1, 3.2]}})         // a lamp: [right, up, away] in metres
const at = {X: -0.4, Z: 6};                                                // where the feet are, in metres
const p = litPlace(plan, at);                                              // picture place and rig scale
<Lit plan={plan} at={at}><LampRig {...castRig(who)} x={p.x} y={p.y} scale={p.scale} /></Lit>
```

`<Lit>` draws the floor shadow, dims the figure if it is far from a flame, and hands the light to the rig. Do not also
pass `light`, `rim`, `formLight` to the rig: what you pass by hand wins over the plan.

### Inside a 3D hero set

```tsx
const plan = lightPlan3({cam, key: preset.keyDir, kind: 'sun'});           // the set's own sun or moon
const plans = lampPlans3({cam, lamps: [{kind: 'lamp', at: [2.6, 1.36, -3.5]}, ...]});   // a room of lamps
characters={people.map((q) => { const at = at3(cam, q.pos), mine = pickPlan(plans, at);
  return {id, pos: q.pos, keyDir: charKey3(mine, q.pos, cam, preset.keyDir),
    render: (p) => <Lit plan={mine} at={at} shadow={false} dim={0.45}><LampRig {...p} shadow={false} /></Lit>}; })}
```

The 3D floor draws its own shadows, so `shadow={false}`. `keyDir` tells the floor which way THIS person's shadow falls
(away from a flame, each in its own direction). `dim={0.45}` because the sets' walls are drawn evenly bright (rule 6).

### Lens and air

```tsx
<DepthLayer z={16} lens={{mm: 50, fStop: 2.8, focus: 7}}>...the far layer...</DepthLayer>
<AirLayer d={16} air="summerHaze" />        // after the far layers, before the nearer ones
```

### The colour script of a video (do this at SCRIPT time)

```ts
const script: ColourScript = {video: 'jairus', dur: 48, acts: [
  act('road',  0, 11, 'noonDust',  {change: 'first'}),
  act('house', 11, 27, 'lampGrief', {change: 'place'}),
  act('room',  27, 40, 'nightFire', {change: 'light'}),
  act('door',  40, 48, 'dawnHope',  {change: 'hour'})]};
checkColourScript(script);                       // .fails must be empty
// save scriptJson(script) as docs/<video>/colour_script.json
```

Then on the draft: `python tools/qa_hue.py draft.mp4 --script docs/<video>/colour_script.json --strict --barcode out.png`.
`qa_all.py` runs this by itself when that file exists.

## 4. The numbers (all from the research file; "house" = our own choice, nobody publishes one)

| Light | Shadow side is drawn | Rim | Cast shadow | Whole figure |
|---|---|---|---|---|
| Direct sun | 45 % darker, hard edge | only if the sun is beside or behind the figure | hard, length = height / tan(sun height) | full |
| Low golden sun | 42 % darker | the best rim of the day | very long, capped at 6 x height | full |
| Overcast | 14 % (top to bottom only) | never | none, only a soft dark under the feet | 94 % |
| Dusk | 16 % | never | none | 80 % |
| Full moon | 32 % | when behind | one faint shadow | 64 % (house) |
| Oil lamp, candle | up to 45 % | when behind | long, soft, AWAY from the flame | by distance |
| Torch, fire | up to 45 % | when behind | as a lamp, stronger | by distance, reaches much further |
| Window | 42 %, soft | weak | soft | by distance |

- **Rim gate.** A rim is drawn only when the light is at least 100 degrees round from behind the camera. Never under
  overcast or dusk. Width 1.5 to 4 px. In the self-test it is drawn in under half of all cases: a rim is the exception.
- **Lamp falloff, the half-stops rule.** Real light from one lamp falls so fast that a person 2 m away gets full-moon
  light (0.25 lux). A phone cannot show that. So the ORDER is kept and the fall is halved: 1 m = 73 %, 2 m = 53 %,
  3 m = 45 %, never under 36 %.
- **Shade.** Real open shade is about 40 % of sunlight. Drawn at 68 % (house), so the person is still readable.
- **Skin.** Figures are dimmed by brightness only. Measured worst case over every light, distance and 11 skin colours:
  hue moved 2.1 degrees, saturation 3.3 points (the limits are 5 and 10). On the three real shots skin hue moved 0.0 to
  0.1 degrees between before and after.

## 5. Checks

- `npx tsx tools/qa_light.ts` : 3,291 checks, 0 failed, 1 warning (the one in section 7, limit 1). Nine parts: shading by
  kind of light, the rim gate, cast shadows, flames, skin, one light for everyone, the 3D sets, lens, colour script.
  `--say` explains each kind of light. `--script file.json` checks one video's colour script.
- `python tools/qa_hue.py video.mp4 --v2` : colour shares weighted by how vivid and bright a pixel is, the neutral share,
  and the shares again without skin. `--script` compares each act with the plan. `--strict` turns warnings into FAIL.
  `--barcode` writes a one-stripe-a-second picture of the whole video. The plain call prints what it always printed.
  It also no longer crashes when run by hand on this PC (it could not print an arrow).
- On the finished Christmas video the new check measures 71 % orange-brown and 94 % warm: the "one colour all the way
  through" problem, now caught as a FAIL once a video has a colour script.
- **The colour-arc test** (`out/ultra/t21/clips_arc_test.mp4`, 12 s: street at noon, the lake at noon, the lamp-lit room,
  the shore at night with a fire). First try with three acts FAILED honestly: the noon street and the lamp room are both
  orange-brown (66 % of the video in one family). Fixed by adding a truly different place, not a filter. Now PASS:
  orange-brown 53 %, cyan-blue 43 %, every act led by the family its plan names, every neighbour different.
- Code-rule check on every new and touched file: PASS, nothing flagged.
- **Golden check** (finished videos must not change; `CharacterRig.tsx` was edited): full run 78 identical, 1 changed,
  2 skipped. The changed one (`TurnaroundTest`) is identical when run again alone, so it was a one-off render glitch, not
  the edit. The 2 skipped are two `FigVideo` frames whose background pictures are not on this PC. `LightTest` added to
  the golden list.

## 6. Rules learned while building

1. **A figure's brightness must agree with the wall behind it.** Dimming a person by the lamp rule in a room whose
   walls are drawn evenly bright does not read as "far from the lamp". It reads as darker skin. In the 3D sets use
   `dim={0.4}` to `0.5`. Full dimming only where the set itself goes dark away from the flame.
2. **A room has several lamps.** One lamp cannot light a room. `lampPlans3` adds all the flames together for brightness,
   softens the shadow side, and lets the nearest flame decide the light side.
3. **The plan cannot see walls.** A person under an awning is in shade only if you say `shade`.
4. **Two lights (moon and fire):** each person takes the one that lights them more (`pickPlan`). Nobody gets two light
   sides.
5. **A back-lit figure is drawn darker** and the rim does the work. That is what makes "standing against the fire" read.
6. **A near light's place is in metres from the camera, not from the figure.** The first sheet had every lamp behind the
   camera because of this.
7. **A standing figure with its shadow needs a tall cell.** The first sheet cut every figure at the chest.
8. **Dusk has no rim.** The first table gave it a faint one; the research says a rim needs a source.
9. **A grade cannot make a colour arc.** The colour script refuses an act that differs only by a filter. Change the hour,
   the place, the weather, the light or the costume.
10. **Our limestone is orange-brown.** A Jerusalem street at noon and a lamp-lit room are the SAME colour family (hue 30
    to 40). Cutting from one to the other is not a colour change. Put water, sky, night or green between them.
11. **Keep framing people inside about 1.7 m either side of the middle** in a hero set: the tall frame is narrow, and
    two of the three example shots first had a person half off screen.

## 7. Honest limits

1. **The lamp's light side to shadow side step is held at 45 %.** The research says 61 to 72 %. Deeper than 45 % the
   storybook faces turn muddy. Distance dimming carries the rest. The self-test prints this as its one warning.
2. **The 3D sets do not go dark away from a lamp.** Their walls are painted evenly bright (approved in T18). So a lamp-lit
   room still looks like a well-lit room with correctly lit people in it. Real falloff on walls is not built.
3. **The form shading is the rig's existing two-tone overlay,** now driven by the plan. It is not a new painted shadow
   per body part (Pro Look's shading stays a separate, pending switch).
4. **Floor shadows in 2D are a simple standing shape,** not the figure's real outline. A raised arm or a staff casts
   nothing.
5. **No shadow from one person onto another,** and none from the set onto a person, except `shade`.
6. **No coloured bounce onto skin by design.** Coloured light goes on clothes, the set, the air and the rim.
7. **Lens blur is gentle** (0.9 px far, 1.6 px near in the example) because the toon look takes little blur. It is per
   layer: a 3D set is one layer, so only 2D layers and people can be blurred apart.
8. **The colour check reads hue families, not meaning.** It cannot tell that the gold is on the right thing.
9. **`qa_hue.py` samples one frame a second.** An act under 3 s can be missed (the script check refuses those).
10. **Night looks keep the sets' own night colours.** The research's night rules (set saturation 0.7 x day, hue 200 to
    260 degrees) are not checked in pictures yet.
11. **Research tests 13 to 19** (value masses, focal contrast, phone floor, bloom and halo guard measured in pictures) are
    not built as scripts. `qa_values.py` and `qa_frames.py` cover part of them.

## 8. For the owner to decide

**Use the light plan on new videos, yes or no.** The pictures to judge by: `LightShots` (upper room, street at noon,
lake shore at night; before and after) and `LightTest` pages 0 to 4. What changes: people get the light side, the shadow
side, the rim and the brightness of the place they are in, instead of the same private light everywhere. Until the yes,
nothing uses it.
