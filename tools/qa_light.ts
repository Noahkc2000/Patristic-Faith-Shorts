/* LIGHT AND COLOUR SELF-TEST (Ultra T21). Checks the light planner and the colour script against the numbers in
   docs/research/ULTRA_2026-12/21_LIGHT_COLOUR_RESEARCH.md (sections 4, 5, 7, 9 and 17).
   Run:  npx tsx tools/qa_light.ts                     (all parts)
         npx tsx tools/qa_light.ts --say               (also print what every kind of light does to a figure)
         npx tsx tools/qa_light.ts --script file.json  (check one video's colour script: a ColourScript saved as JSON)
   It prints PASS only when nothing failed. */
import {readFileSync} from 'fs';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {LIGHT_TYPES, lightPlan, figureLight, rimPhi, skinShift, levelFilter, luxAt, pickPlan, floorPx, SHADE_LEVEL, describeLight, type LightKind, type LightPlan} from '../src/engine/light/LightPlan';
import {lightPlan3, lampPlans3, at3, toCam3, charKey3, camBasis3, type V3} from '../src/engine/light/LightPlan3';
import {ACT_KITS, act, checkColourScript, actsDiffer, scriptJson, type ColourScript, type ActKit} from '../src/engine/light/ColourScript';
import {dofBlurPx, type DofOpts} from '../src/engine/camera/Lens';
import {shadowLength} from '../src/engine/nature/SunMoon';
import {checkShapedShadow, drawnHeight, outlineTop, shadowOutline, sameLight, shadowInMap, lieHead, shapedMapSize, SHADOW_BODY, SHADOW_HEAD, KNEEL_DOWN, SIT_DOWN} from '../src/engine/light/ShapedShadow';
import {depthAir, checkDepthAir, airMix, personAir, hazeMatrix, AIR_MIN, AIR_MAX, PEOPLE_MAX} from '../src/engine/light/DepthAir';
import {lampRoom3, lampFall, lampPower, LAMP_I, LAMP_DECAY, LAMP_FLICKER, LAMP_SHADE} from '../src/engine/light/LampRoom3';
import {Lit} from '../src/engine/light/LightKit';
import {RoomDimContext} from '../src/engine/light/LitContext';
import {roomLux, levelAt, roomHit, shadeAt, shadeGrid, checkRoomShade, tintMul, throughOpening, ROOM_FLOOR, GLOW_R, SHADE_WARMTH, type RoomShadeSpec} from '../src/engine/light/RoomShade';

let n = 0, fails = 0, warns = 0;
const ok = (c: boolean, msg: string) => { n++; if (!c) { fails++; console.log('  FAIL  ' + msg); } };
const warn = (c: boolean, msg: string) => { n++; if (!c) { warns++; console.log('  WARN  ' + msg); } };
const say = process.argv.includes('--say'), DEG = 180 / Math.PI;
const VIEW = {f: 1883, horizon: 900, cx: 540, camH: 1.6, heading: 0};
const far = (kind: LightKind, az: number, height: number) => lightPlan({view: VIEW, from: {az, height, kind}});
const AT = {X: 0, Z: 7};

const si = process.argv.indexOf('--script');
if (si > 0) {
  const s = JSON.parse(readFileSync(process.argv[si + 1], 'utf8')) as ColourScript, r = checkColourScript(s);
  console.log(`colour script "${s.video}" (${s.dur} s, ${s.acts.length} acts)`);
  r.fails.forEach((f) => console.log('  FAIL  ' + f)); r.warns.forEach((f) => console.log('  WARN  ' + f)); r.notes.forEach((f) => console.log('  ' + f));
  console.log(r.ok ? `PASS (${r.warns.length} warning(s))` : `FAIL (${r.fails.length})`); process.exit(r.ok ? 0 : 1);
}

// ───────────────────────────── 1. SHADING BY KIND OF LIGHT ─────────────────────────────
console.log('1. shading by kind of light (research 4.3)');
{ // pure side light: the shadow-side multiplier is 1 - formDepth
  const m = (k: LightKind) => 1 - figureLight(far(k, 90, 35), AT).rig.formDepth;
  ok(m('sun') >= 0.45 - 0.08 && m('sun') <= 0.53 + 0.08, `sun: the shadow side is drawn at ${m('sun').toFixed(2)} of the lit side (research 0.45 to 0.53, allowed +- 0.08)`);
  ok(m('lowSun') >= 0.45 - 0.08 && m('lowSun') <= 0.62 + 0.08, `low sun: shadow side ${m('lowSun').toFixed(2)} (research 0.45 to 0.62)`);
  ok(m('overcast') >= 0.84, `overcast: no side shadow, got ${m('overcast').toFixed(2)} (research: 0.90 or more; 0.84 allowed for the top-to-bottom turn)`);
  ok(m('dusk') >= 0.82, `dusk: no side shadow, got ${m('dusk').toFixed(2)}`);
  const moon = figureLight(far('moon', 90, 40), AT); ok((1 - moon.rig.formDepth) >= 0.62 - 0.08 && (1 - moon.rig.formDepth) <= 0.73 + 0.08, `moon: shadow side ${(1 - moon.rig.formDepth).toFixed(2)} (research, as drawn, 0.62 to 0.73)`);
  ok(moon.level < 0.8 && moon.level >= 0.42, `moon: the whole figure is dimmed (${moon.level.toFixed(2)}) but not under the phone floor`);
  // a lamp: the shadow side of someone 2 m away, against a fully lit surface
  const lp = lightPlan({view: VIEW, near: {kind: 'lamp', at: [2, 1.2, 7]}}), l = figureLight(lp, AT), dark = (1 - l.rig.formDepth) * l.level;
  ok(dark >= 0.28 - 0.08 && dark <= 0.39 + 0.08, `lamp at 2 m: the shadow side is ${dark.toFixed(2)} of full light (research 0.28 to 0.39)`);
  warn(1 - l.rig.formDepth <= 0.47, `lamp: the light side to shadow side step on ONE figure is held at ${(1 - l.rig.formDepth).toFixed(2)} (research 0.28 to 0.39). Held back on purpose: deeper than this the storybook faces turn muddy; the dimming by distance carries the rest`);
  for (const k of Object.keys(LIGHT_TYPES) as LightKind[]) { const T = LIGHT_TYPES[k];
    ok(T.depth > 0 && T.depth <= 0.45 && T.floor >= 0.36 && T.contact >= 0.3, `${k}: depth, phone floor and contact shadow are in range`);
    ok(/^#[0-9A-Fa-f]{6}$/.test(T.colour) && /^#[0-9A-Fa-f]{6}$/.test(T.shade), `${k}: colours are six-figure codes`); }
  if (say) for (const k of Object.keys(LIGHT_TYPES) as LightKind[]) console.log(`     ${k}: ${LIGHT_TYPES[k].note}`);
}

// ───────────────────────────── 2. THE RIM GATE ─────────────────────────────
console.log('2. the rim gate (research 7.2)');
{ let rims = 0, total = 0;
  for (const k of ['sun', 'lowSun', 'overcast', 'dusk', 'moon'] as LightKind[]) for (let az = 0; az < 360; az += 15) for (const h of [5, 20, 45, 70]) {
    const p = far(k, az, h), l = figureLight(p, AT), phi = rimPhi(l.dir); total++;
    if (l.rig.rim) rims++;
    ok(!(l.rig.rim && (k === 'overcast' || k === 'dusk')), `${k}: a rim was drawn under a sky with no source (az ${az}, ${h} deg up)`);
    ok(!(l.rig.rim && phi < 100), `${k} az ${az}, ${h} deg up: a rim was drawn with the light only ${phi.toFixed(0)} deg round (100 is the least)`);
    ok(!l.rig.rim || (l.rig.rimWidth >= 1.5 && l.rig.rimWidth <= 4), `${k}: rim width ${l.rig.rimWidth} px is outside 1.5 to 4`);
    ok(l.rig.rim || l.rig.rimWidth === 0, `${k}: no rim but a rim width of ${l.rig.rimWidth}`);
  }
  ok(rims > 0 && rims < total * 0.5, `a rim is the exception, not the rule: drawn in ${rims} of ${total} cases`);
  ok(figureLight(far('sun', 0, 30), AT).rig.rim && !figureLight(far('sun', 180, 30), AT).rig.rim, 'sun ahead of the camera gives a rim; sun behind the camera gives none');
  ok(figureLight(far('sun', 0, 30), AT, {close: true}).rig.rimWidth > figureLight(far('sun', 0, 30), AT).rig.rimWidth, 'a close-up draws the rim a little wider');
}

// ───────────────────────────── 3. CAST SHADOWS ─────────────────────────────
console.log('3. cast shadows (research 6)');
{ for (const h of [8, 15, 25, 35, 50, 65]) for (let az = 0; az < 360; az += 30) {
    const p = far('sun', az, h), l = figureLight(p, AT); if (!l.cast) { ok(false, `sun ${h} deg up, az ${az}: no cast shadow`); continue; }
    const want = Math.min(6, shadowLength(h)); ok(Math.abs(l.cast.lengthK - want) <= want * 0.1, `sun ${h} deg up: shadow ${l.cast.lengthK.toFixed(2)} x height, should be ${want.toFixed(2)}`);
    // direction: the tip lies on the far side from the light (on the floor)
    const tipDX = l.cast.x1 - l.cast.x0; if (Math.abs(l.dir[0]) > 0.25 && !l.cast.cut) ok(Math.sign(tipDX) === -Math.sign(l.dir[0]), `sun az ${az}, ${h} deg: the shadow falls toward the light (dx ${tipDX.toFixed(0)}, light at ${l.dir[0].toFixed(2)})`);
    if (l.dir[2] > 0.3 && !l.cast.cut) ok(l.cast.y1 > l.cast.y0, `sun ahead (az ${az}): the shadow should come toward the camera`);
    if (l.dir[2] < -0.3) ok(l.cast.y1 < l.cast.y0, `sun behind the camera (az ${az}): the shadow should run away from the camera`);
    ok(l.cast.blur1 >= l.cast.blur0, `sun ${h} deg: the shadow is softer at its tip (${l.cast.blur1.toFixed(1)}) than at the feet (${l.cast.blur0.toFixed(1)})`);
    ok(l.cast.opacity > 0.15 && l.cast.opacity <= 0.6, `sun ${h} deg: shadow darkness ${l.cast.opacity.toFixed(2)}`);
  }
  ok(!figureLight(far('overcast', 90, 40), AT).cast && !figureLight(far('dusk', 90, 40), AT).cast, 'overcast and dusk draw no cast shadow');
  ok(figureLight(far('sun', 90, 40), AT, {cast: false}).cast === null, 'cast: false gives no shadow (a 3D floor draws its own)');
  // a flame: every shadow runs AWAY from it, and people further off have longer, softer, fainter shadows
  const lp = lightPlan({view: VIEW, near: {kind: 'lamp', at: [0, 1.05, 7]}}); let last = 0, lastO = 9;
  for (const d of [0.6, 1.2, 2, 3]) for (const sgn of [-1, 1]) { const l = figureLight(lp, {X: sgn * d, Z: 7});
    ok(!!l.cast && Math.sign(l.cast.x1 - l.cast.x0) === sgn, `lamp: the shadow of someone ${d} m to the ${sgn < 0 ? 'left' : 'right'} runs away from the flame`);
    if (sgn > 0 && l.cast) { ok(l.cast.lengthK >= last, `lamp: shadows grow with distance (${d} m: ${l.cast.lengthK.toFixed(2)})`); ok(l.cast.opacity <= lastO + 1e-9, `lamp: shadows fade with distance (${d} m)`); last = l.cast.lengthK; lastO = l.cast.opacity; } }
  ok(figureLight(far('lowSun', 90, 4), AT).cast!.lengthK <= 6, 'a very low sun: the shadow is capped at 6 x the height');
}

// ───────────────────────────── 4. FLAMES: HOW FAST THE LIGHT FALLS ─────────────────────────────
console.log('4. flames (research 5)');
{ const lp = lightPlan({view: VIEW, near: {kind: 'lamp', at: [0, 1.2, 7]}}); let prev = 2;
  for (let d = 0.3; d <= 5; d += 0.1) { const l = figureLight(lp, {X: d, Z: 7}).level; ok(l <= prev + 1e-9, `lamp: brightness must fall with distance (at ${d.toFixed(1)} m it rose)`); prev = l; }
  const at = (d: number) => figureLight(lp, {X: d, Z: 7}).level;
  ok(at(2) / at(1) <= 0.8 && at(2) / at(1) >= 0.66, `lamp: at twice the distance the figure is ${(at(2) / at(1)).toFixed(2)} x as bright (half-stops rule 0.73, at most 0.80)`);
  ok(Math.abs(at(1) - 0.73) < 0.06 && Math.abs(at(2) - 0.53) < 0.06 && Math.abs(at(3) - 0.45) < 0.06, `lamp: 1 m ${at(1).toFixed(2)}, 2 m ${at(2).toFixed(2)}, 3 m ${at(3).toFixed(2)} (research 0.73, 0.53, 0.45)`);
  ok(at(0.4) > 0.93, 'lamp: within arm\'s reach the figure is fully lit');
  ok(at(8) >= LIGHT_TYPES.lamp.floor - 1e-9, 'lamp: never under the phone floor, however far');
  ok(Math.abs(luxAt(1, 2) - 0.25) < 1e-9, 'one candle at 2 m gives 0.25 lux (full-moon light)');
  const torch = lightPlan({view: VIEW, near: {kind: 'torch', at: [0, 1.9, 7]}}), fire = lightPlan({view: VIEW, near: {kind: 'fire', at: [0, 0.3, 7]}});
  ok(figureLight(torch, {X: 3, Z: 7}).level > at(3) + 0.2 && figureLight(fire, {X: 3, Z: 7}).level >= figureLight(torch, {X: 3, Z: 7}).level - 0.02, 'a torch reaches further than a lamp, a fire at least as far as a torch');
  ok(figureLight(fire, {X: 1.2, Z: 7}).side === 'below' || figureLight(fire, {X: 0.2, Z: 7.9}).side === 'below', 'a fire on the ground lights the people standing over it from below');
  // more lamps: never darker, softer shadow side
  const cam = {pos: [0, 1.5, 0] as V3, target: [0, 1.5, -5] as V3}, one = lampPlans3({cam, lamps: [{kind: 'lamp', at: [1.5, 1.3, -6]}]}), six = lampPlans3({cam, lamps: [[1.5, 1.3, -6], [-1.5, 1.3, -6], [2.5, 1.5, -4], [-2.5, 1.5, -4], [0, 1.5, -8], [1, 1.5, -8]].map((a) => ({kind: 'lamp' as const, at: a as V3}))});
  const who = at3(cam, [0, 0, -6]), l1 = figureLight(pickPlan(one, who), who), l6 = figureLight(pickPlan(six, who), who);
  ok(l6.level > l1.level, `six lamps light a figure more than one (${l6.level.toFixed(2)} against ${l1.level.toFixed(2)})`);
  ok(l6.rig.formDepth < l1.rig.formDepth, 'with lamps all round, the shadow side is softer');
  const L = at3(cam, [-1, 0, -6]), R = at3(cam, [1, 0, -6]);
  ok(figureLight(pickPlan(six, L), L).dir[0] < 0 && figureLight(pickPlan(six, R), R).dir[0] > 0, 'in a room of lamps each person is lit from the side of the lamp nearest to them');
}

// ───────────────────────────── 5. SKIN IS SAFE ─────────────────────────────
console.log('5. skin keeps its colour (research 8)');
{ const SKINS = ['#D8A47A', '#CC9668', '#C58A58', '#DCAC80', '#BF8A5E', '#B87A4E', '#A86C42', '#9A6038', '#D0A078', '#D6A880', '#8A5A3A'];
  const levels = new Set<number>();
  for (const k of ['sun', 'lowSun', 'overcast', 'dusk', 'moon'] as LightKind[]) for (const az of [0, 90, 180]) levels.add(figureLight(far(k, az, 30), AT).level);
  for (const k of ['lamp', 'candle', 'torch', 'fire', 'window'] as LightKind[]) for (const d of [0.3, 0.7, 1.2, 2, 3, 4]) levels.add(figureLight(lightPlan({view: VIEW, near: {kind: k, at: [0, 1.2, 7]}}), {X: d, Z: 7}).level);
  levels.add(SHADE_LEVEL); let worstH = 0, worstS = 0;
  for (const lv of levels) for (const depth of [0, 0.2, 0.45]) for (const sk of SKINS) { const r = skinShift(sk, lv * (1 - depth)); worstH = Math.max(worstH, r.hue); worstS = Math.max(worstS, r.sat);
    ok(r.hue <= 5 && r.sat <= 0.1, `skin ${sk} at brightness ${(lv * (1 - depth)).toFixed(2)}: hue moved ${r.hue.toFixed(1)} deg, saturation ${(r.sat * 100).toFixed(0)} points (5 deg and 10 points are the most)`); }
  console.log(`     worst case over ${levels.size} brightness levels x 3 shadow depths x ${SKINS.length} skins: hue ${worstH.toFixed(1)} deg, saturation ${(worstS * 100).toFixed(1)} points`);
  ok(levelFilter(1) === undefined && /^brightness\(0\.\d+\)$/.test(levelFilter(0.6) ?? ''), 'figures are dimmed by brightness only (no colour filter)');
  ok(levelFilter(0.05) === 'brightness(0.300)', 'the dimming filter never goes under 0.3');
}

// ───────────────────────────── 6. ONE LIGHT FOR EVERYONE ─────────────────────────────
console.log('6. one light for everyone in the shot (research 17, test 1)');
{ for (const az of [45, 135, 250, 320]) { const p = far('sun', az, 35), angs = [-3, -1, 0, 2, 4].map((X) => figureLight(p, {X, Z: 5 + Math.abs(X)}).rig.light.angle);
    ok(Math.max(...angs) - Math.min(...angs) < 1e-6, `sun az ${az}: five people in one shot all have the same light direction`); }
  ok(figureLight(far('sun', 90, 30), AT).side === 'right' && figureLight(far('sun', 270, 30), AT).side === 'left' && figureLight(far('sun', 0, 30), AT).side === 'back' && figureLight(far('sun', 180, 30), AT).side === 'front' && figureLight(far('sun', 90, 88), AT).side === 'top', 'the light side follows the compass: east = right, west = left, ahead = back light, behind the camera = front light, overhead = top');
  const a = figureLight(far('sun', 60, 40), AT).rig.light.angle; ok(a > 0 && a < 90, `a sun on the right and above gives a screen angle between 0 and 90 (${a.toFixed(0)})`);
  const lp = lightPlan({view: VIEW, near: {kind: 'lamp', at: [0, 1.2, 7]}}); ok(figureLight(lp, {X: -2, Z: 7}).side === 'right' && figureLight(lp, {X: 2, Z: 7}).side === 'left', 'round a flame, the person on its left is lit from the right and the person on its right from the left');
  // shade
  const sun = far('sun', 90, 50), inSun = figureLight(sun, AT), inShade = figureLight(sun, AT, {shade: true});
  ok(inShade.level < inSun.level && inShade.level >= LIGHT_TYPES.sun.floor && !inShade.cast && !inShade.rig.rim && inShade.rig.formDepth < 0.2, `in a wall's shade: darker (${inShade.level.toFixed(2)}), no cast shadow, no rim, almost no side shading`);
  // back light darkens the face we see
  ok(figureLight(far('sun', 0, 25), AT).level < figureLight(far('sun', 180, 25), AT).level, 'a back-lit figure is drawn darker than a front-lit one');
  ok(describeLight(far('sun', 90, 40)).length > 20, 'the plan can be read in plain words');
}

// ───────────────────────────── 7. THE 3D SETS ─────────────────────────────
console.log('7. the same plan inside a 3D set (LightPlan3.ts)');
{ const cam = {pos: [1, 1.5, 6] as V3, target: [1, 1.5, 0] as V3}, b = camBasis3(cam);
  ok(Math.abs(b.f[2] + 1) < 1e-9 && Math.abs(b.r[0] - 1) < 1e-9 && Math.abs(b.u[1] - 1) < 1e-9, 'a camera looking down -z has +x on its right and +y up');
  const c = toCam3(cam, [3, 0, 1]); ok(Math.abs(c[0] - 2) < 1e-9 && Math.abs(c[1] + 1.5) < 1e-9 && Math.abs(c[2] - 5) < 1e-9, 'a floor spot 2 m to the right and 5 m ahead comes out as [2, -1.5, 5]');
  const p = lightPlan3({cam, key: [0.8, 0.5, 0.1], kind: 'sun'}), l = figureLight(p, at3(cam, [1, 0, 0]), {cast: false});
  ok(l.side === 'right' && l.cast === null, 'a set whose key light comes from +x lights the figure from the right; no 2D shadow (the floor draws it)');
  const turned = {pos: [6, 1.5, 0] as V3, target: [0, 1.5, 0] as V3}; ok(figureLight(lightPlan3({cam: turned, key: [0.8, 0.5, 0.1], kind: 'sun'}), at3(turned, [0, 0, 0]), {cast: false}).side === 'front', 'the same light seen by a camera standing on the light\'s side is front light');
  const lamp = lightPlan3({cam, lamp: {kind: 'lamp', at: [3, 1.2, 0]}}), k = charKey3(lamp, [1, 0, 0], cam);
  ok(k[0] > 0.5 && k[1] > 0, `for a flame, a person's shadow direction points at the flame (${k.map((x) => x.toFixed(2)).join(', ')})`);
  ok(charKey3(lamp, [5, 0, 0], cam)[0] < -0.5, 'and a person on the other side of the flame gets the opposite direction');
  ok(Math.abs(Math.hypot(...k) - 1) < 1e-6 && k[1] / Math.hypot(k[0], k[2]) >= 0.35, 'the direction is never flatter than about 20 degrees (the floor shadow stays a shadow)');
  ok(figureLight(lamp, at3(cam, [1, 0, 0])).dist! > 1.9 && figureLight(lamp, at3(cam, [1, 0, 0])).dist! < 2.3, 'distance to the flame is measured in the set\'s own metres');
  const px = floorPx(VIEW, 0, 7); ok(Math.abs(px.x - 540) < 1e-9 && px.y > 900, 'a floor spot straight ahead is on the centre line below the horizon');
}

// ───────────────────────────── 8. LENS ─────────────────────────────
console.log('8. lens blur (research 12, camera/Lens.ts)');
{ const lens: DofOpts = {mm: 50, fStop: 2.8, focus: 4};
  ok(dofBlurPx(4, lens) <= 0.5, `the plane in focus is sharp (${dofBlurPx(4, lens).toFixed(2)} px)`);
  let prev = 0; for (const d of [5, 7, 10, 20, 60]) { const b = dofBlurPx(d, lens); ok(b >= prev - 1e-9 && b <= 8, `behind the focus the blur grows and stays under the cap (${d} m: ${b.toFixed(1)} px)`); prev = b; }
  ok(dofBlurPx(1.5, lens) > dofBlurPx(3, lens), 'in front of the focus, nearer is softer');
  ok(dofBlurPx(20, {mm: 24, fStop: 8, focus: 4}) < dofBlurPx(20, lens), 'a wide lens stopped down keeps the background sharper than a 50 mm at f/2.8');
  ok(dofBlurPx(20, {mm: 24, fStop: 8, focus: 6}) <= 1.5, 'a wide shot (24 mm, f/8) has every layer at 1.5 px or less');
}

// ───────────────────────────── 9. COLOUR SCRIPT ─────────────────────────────
console.log('9. the colour script (research 9 to 11)');
{ for (const k of Object.keys(ACT_KITS) as ActKit[]) { const a = ACT_KITS[k];
    ok(a.dominant.share <= 0.6 && a.dominant.share >= 0.34 && a.second.share >= 0.15 && a.second.share <= 0.35 && a.dominant.family !== a.second.family, `kit ${k}: leading family at most 60 %, second 15 to 35 %, two different families`);
    ok(a.dominant.share + a.second.share <= 0.92, `kit ${k}: room is left for an accent and neutrals`);
    ok(a.light in LIGHT_TYPES, `kit ${k}: its light "${a.light}" exists`); }
  const good: ColourScript = {video: 'good', dur: 48, acts: [act('road', 0, 11, 'noonDust', {change: 'first'}), act('house', 11, 27, 'lampGrief', {change: 'place'}), act('room', 27, 40, 'nightFire', {change: 'light'}), act('door', 40, 48, 'dawnHope', {change: 'hour'})]};
  const g = checkColourScript(good); ok(g.ok, 'a four-act script that moves from noon to lamp to night to dawn passes: ' + g.fails.join(' | '));
  const has = (s: ColourScript, word: string) => checkColourScript(s).fails.some((f) => f.includes(word));
  ok(has({...good, acts: good.acts.map((a, i) => (i === 1 ? {...a, change: 'grade' as const} : a))}, 'filter cannot make an arc'), 'an act that changes only by a grade is refused');
  ok(has({video: 'warm', dur: 40, acts: [act('a', 0, 14, 'lampHush', {change: 'first'}), act('b', 14, 28, 'goldenGlory', {change: 'place'}), act('c', 28, 40, 'lampHush', {change: 'place'})]}, 'warm'), 'a video that is warm from end to end is refused');
  ok(has({video: 'same', dur: 40, acts: [act('a', 0, 14, 'nightFear', {change: 'first'}), act('b', 14, 28, 'nightFear', {change: 'place'}), act('c', 28, 40, 'dawnHope', {change: 'hour'})]}, 'looks like the act before'), 'two neighbouring acts that look alike are refused');
  ok(has({...good, acts: good.acts.slice(0, 1).map((a) => ({...a, to: 48}))}, 'acts'), 'a one-act video is refused');
  ok(has({...good, acts: good.acts.map((a, i) => (i === 2 ? {...a, from: 29} : a))}, 'no gaps'), 'a gap between acts is refused');
  ok(has({...good, acts: good.acts.map((a, i) => (i === 0 ? {...a, accent: {family: 'red' as const, share: 0.2, what: 'cloaks'}} : a))}, 'accent'), 'an accent above 10 % is refused');
  ok(has({...good, acts: good.acts.map((a, i) => (i === 0 ? {...a, dominant: {family: 'yellow-olive' as const, share: 0.8}} : a))}, '60 %'), 'a leading family above 60 % is refused');
  ok(actsDiffer(good.acts[0], good.acts[1]) && !actsDiffer(good.acts[0], {...good.acts[0], warm: good.acts[0].warm + 10, value: good.acts[0].value + 5}), 'two acts differ by family, 25 points of warm share or 12 of brightness; less is not a change');
  const j = scriptJson(good); ok(j.acts.length === 4 && j.acts[1].dominant === 'orange-brown' && j.acts[3].to === 48, 'the script is saved in the form tools/qa_hue.py --script reads');
}

// ───────────────────────────── 10. SHAPED SHADOWS (top-tier worlds, opt-in) ─────────────────────────────
console.log('10. shaped shadows (light/ShapedShadow.ts)');
{ const cam = {pos: [0, 1.6, 7] as V3, target: [0, 1.4, 0] as V3, fov: 40}, e = (deg: number, az = 30): V3 => [Math.sin(az / DEG) * Math.cos(deg / DEG), Math.sin(deg / DEG), Math.cos(az / DEG) * Math.cos(deg / DEG)];
  const good = checkShapedShadow({cam, pos: [0, 0, 0], key: e(35)}); ok(good.ok && good.inMap === 1, `a person in the middle of the yard under a 35 degree sun: a ${good.length.toFixed(1)} m shadow, whole and in the picture (${good.warns.join(' | ')})`);
  ok(Math.abs(good.length - drawnHeight(1.75) * outlineTop('stand') / Math.tan(35 / DEG)) < 1e-6, 'its length is the drawn height over the tangent of the sun\'s height');
  const low = checkShapedShadow({cam, pos: [0, 0, 0], key: e(2)}); ok(!low.ok && low.warns.some((w) => w.includes('outside the shadow map')) && low.warns.some((w) => /\d+\.\d m long/.test(w)), `planted fault: a 2 degree sun throws ${low.length.toFixed(0)} m, past the map, and is reported with the numbers`);
  const five = checkShapedShadow({cam, pos: [0, 0, 0], key: e(5)}); ok(five.inMap === 1 && !five.ok && five.warns.some((w) => w.includes('one dot')), `a 5 degree sun (${five.length.toFixed(0)} m) still fits the map, but its dots are ${five.dotCm.toFixed(1)} cm long: reported`);
  ok(checkShapedShadow({cam, pos: [0, 0, 0], key: e(2), wallAt: 2}).inMap === 1, 'the same low sun with a wall 2 m behind the person: the floor part stays inside the map');
  ok(!checkShapedShadow({cam, pos: [13.5, 0, -10], key: e(35, -60)}).ok, 'planted fault: a person at the edge of the map loses the shadow');
  const off = checkShapedShadow({cam, pos: [1.2, 0, 0], key: e(20, -90)}); ok(!off.ok && off.warns.some((w) => w.includes('inside the picture')), `planted fault: a shadow that runs off the side of the picture is reported (${(off.inPicture * 100).toFixed(0)} % seen)`);
  ok(Math.abs(outlineTop('stand') - 1) < 0.02 && outlineTop('sit') < outlineTop('stand') && outlineTop('kneel') < outlineTop('sit') && outlineTop('lie') < 0.4, `standing ${outlineTop('stand').toFixed(2)}, seated ${outlineTop('sit').toFixed(2)}, kneeling ${outlineTop('kneel').toFixed(2)}, lying ${outlineTop('lie').toFixed(2)} of the drawn height, in that order`);
  ok(Math.abs(outlineTop('kneel') - (1 - 104 / 760)) < 1e-9 && Math.abs(outlineTop('sit') - (1 - 84 / 760)) < 1e-9 && KNEEL_DOWN > SIT_DOWN, 'the kneeling and seated shapes come down by the rig\'s own numbers (104 and 84 of 760 units), not by a guess');
  for (const k of ['stand', 'kneel', 'sit'] as const) {
    const b = SHADOW_BODY[k], h = SHADOW_HEAD[k], neck = b[b.length - 2];
    ok(b[0][0] === 0 && b[b.length - 1][0] === 0 && b.slice(1).every((q, i) => q[1] >= b[i][1]) && b.every((q) => q[0] >= 0 && q[0] < 0.25), `${k}: the half outline starts and ends on the middle line, rises all the way and is never wider than a quarter of the height`);
    ok(neck[0] < h.rx && neck[0] < Math.max(...b.map((q) => q[0])) * 0.7 && neck[1] > h.cy - h.ry && neck[1] < h.cy, `${k}: a head on a body: the neck (${neck[0]}) is narrower than the head (${h.rx}) and the shoulders, and it meets the head inside the head's lower half`);
    const o = shadowOutline(k); ok(o.every((q, i) => Math.abs(q[0] + o[o.length - 1 - i][0]) < 1e-9 && Math.abs(q[1] - o[o.length - 1 - i][1]) < 1e-9), `${k}: the whole outline is the same on both sides`);
  }
  ok(shadowInMap([0, 0, 0], e(35)) && shadowInMap([9, 0, -6], e(35)) && !shadowInMap([0.8, 0, -22], e(49)) && shadowInMap([0.8, 0, -22], e(49), {extent: 40, dist: 96, shadowFar: 232}), 'a person 22 m from the middle of the plan is outside the shadow map (and keeps the old oval) unless the set widens it');
  ok(!shadowInMap([0, 0, 0], e(35), {extent: 14, dist: 25, shadowFar: 20}), 'a person the light cannot reach in depth is outside the map too');
  ok(shapedMapSize() === 2048 && shapedMapSize(14) === 2048 && shapedMapSize(15) === 2048 && shapedMapSize(30) === 4096 && (2 * 14) / shapedMapSize(14) < 0.015 && (2 * 30) / shapedMapSize(30) < 0.015,
    'a set of the usual size keeps its own shadow map (2048 dots, so its own shadows do not change); a bigger set gets 4096; one dot stays under 1.5 cm up to 30 m');
  ok(checkShapedShadow({cam, pos: [0, 0, 0], key: e(35)}).dotCm < 2.5 && checkShapedShadow({cam, pos: [0, 0, 0], key: e(35), reach: {extent: 30}}).dotCm < 2.7, 'under a 35 degree sun one dot of the shadow is under 2.7 cm long on the ground, in a usual set and in a 30 m one');
  // a lying figure: the body is as long as it is DRAWN (the rig turns the drawn figure in the picture)
  {
    const feet: [number, number, number] = [1.55, 0, 1.1], H = drawnHeight(), len = (h: [number, number]) => Math.hypot(h[0] - feet[0], h[1] - feet[2]);
    const level = {pos: [1.55, 1.6, 12] as [number, number, number], target: [1.55, 1.2, 0] as [number, number, number]}, high = {pos: [0.2, 5.2, 7.0] as [number, number, number], target: [0.3, 0.4, -0.6] as [number, number, number]};
    const a1 = lieHead(level, feet), a2 = lieHead(high, feet), a3 = lieHead(level, feet, {side: 'right'}), a4 = lieHead({pos: [1.55, -2, 12], target: [1.55, 1, 0]}, feet);
    ok(Math.abs(len(a1) / H - 1) < 0.06 && a1[0] < feet[0] && Math.abs(a1[1] - feet[2]) < 0.05, `a level camera: a lying body is its true length (${len(a1).toFixed(2)} m of ${H.toFixed(2)}), head to the viewer's left`);
    ok(len(a2) / H > 0.8 && len(a2) / H < 0.92 && a2[0] < feet[0], `a high camera (looking down 32 degrees): the drawn body is shorter on the floor, ${(len(a2) / H * 100).toFixed(0)} % of true`);
    ok(a3[0] > feet[0] && Math.abs(len(a3) - len(a1)) < 0.02, 'side right: the head is on the other side, the same length');
    ok(Math.abs(len(a4) - H) < 1e-6, 'a camera under the floor: no floor to measure on, so the true length is used');
    ok(Math.abs(len(lieHead(level, feet, {height: 1.45})) / drawnHeight(1.45) - 1) < 0.06 && Math.abs(len(lieHead(level, feet, {drawn: 1.2})) / 1.2 - 1) < 0.06, 'a child and a given drawn height are followed');
  }
  ok(sameLight(undefined, [1, 2, 3]) && sameLight([2, 4, 6], [1, 2, 3]) && !sameLight([0.5, 0.36, 0.8], [-0.55, 0.6, 0.45]), 'a person with no light of their own, or the key light\'s own direction, gets a shaped shadow; a person lit by a flame from another side keeps the soft oval');
  ok(Math.abs(drawnHeight(1.75) - 1.899) < 0.002 && drawnHeight(1.2) < 1.2, `the figure is drawn ${drawnHeight(1.75).toFixed(2)} m tall for a height of 1.75, and a small height counts twice (1.2 gives ${drawnHeight(1.2).toFixed(2)} m)`);
}

// ───────────────────────────── 11. DEEPER AIR (top-tier worlds, opt-in) ─────────────────────────────
console.log('11. deeper air (light/DepthAir.ts)');
{ const cam = {pos: [0, 1.6, 2.3] as V3, target: [0, 1.4, -8] as V3}, PLAIN = {near: 12, far: 35};
  // a SHORT set: the fog is moved for this shot
  for (const amt of [1, 0.85]) for (const st of [0, 0.5, 1]) { const a = depthAir({cam, subject: [0, 0, -1], deepest: [0, 1.5, -16], haze: '#46527A', strength: st, amt, own: PLAIN});
    ok(!a.kept && checkDepthAir(a, a.subjectAt, a.deepestAt).length === 0, `short set, strength ${st}, fog strength ${amt}: the fog is moved: clear at the main person, ${(airMix(a, a.deepestAt) * 100).toFixed(0)} % haze at the deepest wall`);
    ok(Math.abs(airMix(a, a.deepestAt) - a.wallMix) < 1e-6 && a.wallMix >= AIR_MIN - 1e-9 && a.wallMix <= AIR_MAX + 1e-9 && a.base === 0, `short set, strength ${st}, fog strength ${amt}: the far wall gets exactly the share asked for`);
    ok(personAir(a, a.subjectAt) === 0 && personAir(a, a.subjectAt - 1) === 0 && personAir(a, 999) <= PEOPLE_MAX + 1e-9 && personAir(a, a.deepestAt) > 0.2, `short set, strength ${st}, fog strength ${amt}: nobody at or in front of the main person is touched; nobody gets more than 35 %`); }
  const weak = depthAir({cam, subject: 3.2, deepest: 15, haze: '#D8C4A2', amt: 0.35, own: {near: 14, far: 60}});
  ok(!weak.kept && weak.wallMix >= AIR_MIN && weak.wallMix < 0.36, `a painted room whose fog is weak (strength 0.35): the far wall still gets ${(weak.wallMix * 100).toFixed(0)} % (the most that fog can give)`);
  // a DEEP set: the set's own fog is kept, only the people change
  const deep = depthAir({cam, subject: 4, deepest: 30, haze: '#7C86A8', own: PLAIN});
  ok(deep.kept && deep.near === 12 && deep.far === 35 && deep.fog[1] === 12 && deep.fog[2] === 35 && deep.over.fogNear === 12 && deep.over.fogFar === 35 && deep.notes.some((x) => x.includes('stays as it is')), `a deep plain set (30 m): its own fog already puts ${(deep.wallMix * 100).toFixed(0)} % on the far wall, so not one number of it is changed`);
  ok(checkDepthAir(deep, deep.subjectAt, deep.deepestAt).length === 0, 'a kept fog is not told off for being thicker than 55 %: it is the set\'s own design');
  ok(personAir(deep, 4) === 0 && personAir(deep, 9) === 0 && Math.abs(personAir(deep, 19) - airMix(deep, 19)) < 1e-9 && personAir(deep, 19) > 0.15 && personAir(deep, 29) === PEOPLE_MAX, `in it, a person 19 m away takes ${(personAir(deep, 19) * 100).toFixed(0)} % of the haze (the share of the wall beside them) and a person at 29 m the cap of 35 %; a person in front of the fog takes none`);
  const hour = depthAir({cam, subject: 15, deepest: 56, haze: '#E8D2A8', amt: 0.9, own: {near: 8, far: 46}});
  ok(hour.kept && hour.base > 0.05 && personAir(hour, 15) === 0 && personAir(hour, 16) < 0.04 && personAir(hour, 16) > 0, `a main person who stands IN the hour's fog (${(hour.base * 100).toFixed(0)} % on the walls there) is still untouched, and someone a metre behind takes only ${(personAir(hour, 16) * 100).toFixed(1)} %: no step between two people who stand together`);
  for (let z = 4; z < 60; z += 0.5) if (personAir(deep, z + 0.5) < personAir(deep, z) - 1e-9 || personAir(hour, z + 0.5) < personAir(hour, z) - 1e-9) { ok(false, `the people's haze must never get less with distance (it does at ${z} m)`); break; }
  ok(true, 'the people\'s haze only grows with distance');
  // no `own` given = the distances are always worked out (a caller who wants that says so by leaving it out)
  ok(!depthAir({cam, subject: 4, deepest: 30, haze: '#7C86A8'}).kept, 'with no fog of its own named, the distances are worked out');
  const old = checkDepthAir(PLAIN, 3.3, 18.3); ok(old.length === 1 && old[0].includes('deepest wall'), `planted fault: the default fog (12 to 35 m) in an 18 m lane is refused (${old[0]})`);
  ok(checkDepthAir({near: 0, far: 9}, 3.3, 18.3).length === 2, 'planted fault: fog over the main person and a drowned far wall are both refused');
  ok(depthAir({cam, subject: 3, deepest: 4.5, haze: '#46527A'}).notes.some((x) => x.includes('small room')), 'a small room is told to leave the air off');
  ok(Object.keys(depthAir({cam, subject: 3, deepest: 20, haze: '#46527A'}).over).sort().join() === 'fogFar,fogNear', 'a painted hour keeps its own colours and mist: only its two fog distances can move');
  ok(hazeMatrix('#FF0000', 0.25).split(' ').length === 20 && hazeMatrix('#FF0000', 0.25).startsWith('0.7500 0 0 0 0.2500'), 'the people\'s haze is a plain mix toward the haze colour, and their see-through parts stay as they are');
}

console.log('12. a lamp that lights the room (light/LampRoom3.tsx)');
{
  const cam = {pos: [0.65, 2.4, 6.4] as V3, target: [0.15, 0.9, -2.0] as V3, fov: 40}, flame: V3 = [-1.2, 1.22, -2.2], flame2: V3 = [2.25, 1.22, -2.2];
  ok(lampFall(1) === 1 && Math.abs(lampFall(2) - 1 / 2 ** LAMP_DECAY) < 1e-9 && lampFall(3) < lampFall(2) && lampFall(8) > 0, 'the light is whole at one metre and only falls with distance');
  ok(lampFall(2) > 0.25, `the fall is gentler than true inverse-square (${Math.round(lampFall(2) * 100)} % left at 2 m, not 25 %): a phone must still read the far wall`);
  ok(lampFall(0.01) === lampFall(0.2), 'a wall touching the flame is not blown out without end (the fall stops growing inside 20 cm)');
  ok(lampPower({at: flame}) === LAMP_I && Math.abs(lampPower({at: flame}, 2) - LAMP_I / Math.SQRT2) < 1e-9, 'two lamps in a room are each turned down, so the room does not double in brightness');
  ok(lampPower({at: flame, kind: 'torch'}) > lampPower({at: flame}) && lampPower({at: flame, n: 4}) === LAMP_I * 2, 'a torch is stronger than a lamp, and four flames together give twice one');
  ok(LAMP_FLICKER <= 0.03 && LAMP_SHADE > 0.3 && LAMP_SHADE < 0.8, 'the flicker is small and the flame\'s shadow is never black');
  const plain = lampRoom3({cam, t: 2, lamps: [{at: flame}]}), painted = lampRoom3({cam, t: 2, lamps: [{at: flame}], painted: true});
  ok(plain.light.keyI === 0 && plain.light.shadows === false, 'plain walls: the old big light is switched off and throws no shadow');
  ok((plain.light as any).flameShadows === true, 'and the stage is told that a flame throws the shadows now (so `shapeShadows` gives people a body for it, and only then)');
  ok(painted.light.keyI === LAMP_I && painted.light.shadows === false, 'painted walls: the old light stays as the ruler that material measures by');
  const kd = plain.light.keyDir!, fwd = camBasis3(cam).f;
  ok(Math.abs(kd[1]) < 1e-9 && kd[0] * fwd[0] + kd[2] * fwd[2] > 0, 'that light is sent level and away from the camera, onto faces the camera does not see');
  ok((plain.light.fillI ?? 0) > 0.5 && (plain.light.fillI ?? 0) < 1.6, 'a low glow is left in the corners (less than a daylight set)');
  const near: V3 = [-0.5, 0, -2.0], far: V3 = [1.3, 0, -1.9], k = plain.keyAt(near);
  ok(k[0] < 0 && Math.hypot(k[0], k[1], k[2]) > 0.99, 'a person\'s light side is toward the flame');
  const two = lampRoom3({cam, t: 2, lamps: [{at: flame}, {at: flame2}]});
  ok(two.plans.length === 2 && two.keyAt(near)[0] < 0 && two.keyAt(far)[0] > 0, 'with two lamps each person takes the flame that lights him most');
  ok(two.flames.length === 2 && React.Children.count((two.lights as any).props.children) === 2, 'one light is made for each flame');
  const kids = (two.lights as any).props.children as any[];
  ok(kids[0].props.shadow === true && kids[1].props.shadow === false, 'only the first flame throws shadows unless a lamp asks for it');
  ok(lampRoom3({cam, t: 2, lamps: [{at: flame}], power: 5}).lights !== undefined && (lampRoom3({cam, t: 2, lamps: [{at: flame}], power: 5}).lights as any).props.children[0].props.power === 5, 'the strength can be set for a shot');
}

console.log('13. a room that goes dark away from its lamps (light/RoomShade.tsx)');
{
  const cam = {pos: [0.4, 1.6, 6.0] as V3, target: [0, 1.2, -2.0] as V3, fov: 40}, box = {min: [-3, 0, -3.9] as V3, max: [3, 3.2, 3.7] as V3};
  const lamp: V3 = [-1.2, 1.5, -3.6], spec: RoomShadeSpec = {cam, flames: [{at: lamp}], box};
  // the same rule as a person: stand someone at several distances from one lamp and compare the two brightnesses
  for (const d of [0.4, 1, 2, 3, 4, 6]) {
    const pos: V3 = [lamp[0] + d, 0, lamp[2] + 0.2], plan = lightPlan3({cam, lamp: {kind: 'lamp', at: lamp}}), chest: V3 = [pos[0], 1.75 * 0.72, pos[2]];
    const person = figureLight(plan, at3(cam, pos), {cast: false}).level, wall = levelAt(roomLux([{at: lamp}], chest));
    ok(Math.abs(person - wall) < 0.07, `at ${d} m a wall keeps ${Math.round(wall * 100)} % and a person ${Math.round(person * 100)} %: the same rule`);
  }
  ok(levelAt(4) === 1 && levelAt(1e-6) === ROOM_FLOOR && levelAt(0) === ROOM_FLOOR, 'full brightness at 4 lux (half a metre from a lamp), never under the floor');
  ok(levelAt(roomLux([{at: lamp}, {at: [lamp[0] + 2, lamp[1], lamp[2]]}], [lamp[0] + 1, 1.2, lamp[2]])) > levelAt(roomLux([{at: lamp}], [lamp[0] + 1, 1.2, lamp[2]])), 'two lamps add up');
  ok(roomLux([{at: lamp, kind: 'torch'}], [lamp[0] + 3, 1.5, lamp[2]]) > 3 * roomLux([{at: lamp}], [lamp[0] + 3, 1.5, lamp[2]]), 'a torch reaches much farther than a lamp');
  // where a view ray ends
  const fwd = camBasis3(cam).f, hit = roomHit(spec, fwd)!;
  ok(Math.abs(hit[2] - box.min[2]) < 1e-6 && hit[1] > 0 && hit[1] < 3.2, 'from outside the open front, the ray through the middle of the frame ends on the back wall');
  const down = roomHit(spec, [fwd[0], -0.6, fwd[2]])!; ok(Math.abs(down[1]) < 1e-6 && down[2] > box.min[2], 'a ray that looks down ends on the floor');
  const up = roomHit(spec, [fwd[0], 0.5, fwd[2]])!; ok(Math.abs(up[1] - 3.2) < 1e-6, 'a ray that looks up ends on the ceiling');
  const inside = roomHit({...spec, cam: {...cam, pos: [0, 1.5, 1]}}, [1, 0, 0])!; ok(Math.abs(inside[0] - 3) < 1e-6, 'from inside the room a ray to the right ends on the right wall');
  const nobox = roomHit({cam, flames: [{at: lamp}]}, fwd)!; ok(nobox !== null && nobox[2] < lamp[2], 'with no box given, a wall facing the camera is assumed one metre behind the farthest flame');
  ok(roomHit({cam, flames: [{at: lamp}]}, [fwd[0], -0.6, fwd[2]])![1] < 1e-6, 'with no box given, the floor is still the floor');
  // the picture
  const near = shadeAt(spec, 0.33, 0.47), corner = shadeAt(spec, 0.98, 0.98);
  ok(near > 0.9 && corner < 0.6 && corner >= ROOM_FLOOR, `beside the flame the set keeps ${Math.round(near * 100)} %, in the near corner ${Math.round(corner * 100)} %`);
  ok(shadeAt({...spec, flames: []}, 0.5, 0.5) === 1 && shadeAt({...spec, amount: 0}, 0.98, 0.98) === 1, 'no flame or amount 0 = nothing is darkened');
  ok(Math.abs(shadeAt({...spec, amount: 0.5}, 0.98, 0.98) - (1 - (1 - corner) / 2)) < 1e-9, 'amount 0.5 = half the fall');
  ok(shadeAt({...spec, floor: 0.6}, 0.98, 0.98) >= 0.6, 'the floor of the fall can be raised for a shot that must stay readable');
  const g = shadeGrid(spec, 27, 48); ok(g.length === 27 * 48 && Math.max(...g) <= Math.round((1 - ROOM_FLOOR) * 255) && Math.min(...g) < 26, 'the darkness for the whole frame: never darker than the floor, clear beside the flame');
  // rows run from the bottom: the top of the picture (the ceiling, far from a lamp at 1.5 m) and the bottom differ from the lamp's row
  let smooth = true; for (let j = 0; j < 48; j++) for (let i = 1; i < 27; i++) if (Math.abs(g[j * 27 + i] - g[j * 27 + i - 1]) > 40) smooth = false;
  ok(smooth, 'no step between neighbouring cells (a box has no hidden edges for the light to jump at)');
  const c = checkRoomShade(spec); ok(c.warns.length === 0 && c.max > 0.9 && c.mean > 0.5, `this view passes: the brightest part keeps ${Math.round(c.max * 100)} %, the average ${Math.round(c.mean * 100)} %`);
  ok(checkRoomShade({...spec, flames: [{at: [40, 1.5, 40]}]}).warns.some((w) => w.includes('near a flame')), 'planted fault: a lamp placed far outside the room is reported');
  ok(checkRoomShade({...spec, flames: []}).warns.some((w) => w.includes('no flame')), 'planted fault: no flame is reported');
  // a lamp on a stand in the middle of the room, 2.4 m in front of the back wall: the wall behind it is dim, the flame is not
  const mid: V3 = [0.1, 1.25, -1.5], st: RoomShadeSpec = {cam, flames: [{at: mid}], box}, b3 = camBasis3(cam), dm: V3 = [mid[0] - cam.pos[0], mid[1] - cam.pos[1], mid[2] - cam.pos[2]];
  const zc = dm[0] * b3.f[0] + dm[1] * b3.f[1] + dm[2] * b3.f[2], th = Math.tan((cam.fov * Math.PI) / 360);
  const uF = ((dm[0] * b3.r[0] + dm[1] * b3.r[1] + dm[2] * b3.r[2]) / zc / (th * 9 / 16) + 1) / 2, vF = (1 - (dm[0] * b3.u[0] + dm[1] * b3.u[1] + dm[2] * b3.u[2]) / zc / th) / 2;
  const wallBehind = levelAt(roomLux([{at: mid}], roomHit(st, dm)!));
  ok(wallBehind < 0.6 && shadeAt(st, uF, vF) === 1, `a lamp standing out in the room keeps its flame bright (the wall behind it is at ${Math.round(wallBehind * 100)} %)`);
  const off = (GLOW_R * 1.3) / zc / th / 2; ok(shadeAt(st, uF, vF - off) < 0.75 && shadeAt(st, uF + off * 16 / 9, vF) < 0.75, 'and that glow ends a hand above and beside the flame: it is the lamp, not a disc on the wall');
  ok(shadeAt({...st, cam: {...cam, pos: [0.1, 1.25, -3.6], target: [0.1, 1.25, 6]}}, 0.5, 0.5) === 1, 'the flame is found from the other side of the room too');
  ok(shadeAt({...st, cam: {...cam, pos: [0.1, 1.25, -1.0], target: [0.1, 1.25, 6]}}, 0.5, 0.5) < 0.6, 'a flame BEHIND the camera gives no glow in the picture');
  const behindWall: RoomShadeSpec = {cam, flames: [{at: [0, 1.5, -9]}], box}; ok(shadeAt(behindWall, 0.5, 0.45) < 0.6, 'a flame beyond the wall the view ends on gives no glow through that wall');
  // a doorway in the back wall (0.5 m thick), far from the lamp: what is seen THROUGH it is left as it was painted; its own sides and threshold are part of the room
  const far: RoomShadeSpec = {cam, flames: [{at: [-2.8, 1.5, 2.5]}], box}, doorway = {min: [-0.5, 0, box.min[2] - 0.5] as V3, max: [0.5, 2.0, box.min[2]] as V3};
  const hitMid = roomHit(far, camBasis3(cam).f)!; ok(hitMid[0] > -0.5 && hitMid[0] < 0.5 && hitMid[1] < 2.0, 'the middle of this view ends inside the doorway');
  ok(shadeAt(far, 0.5, 0.5) < 0.6 && shadeAt({...far, open: [doorway]}, 0.5, 0.5) === 1, 'with the doorway named, the night seen through it is not darkened by the room\'s lamp');
  ok(shadeAt({...far, open: [doorway]}, 0.95, 0.5) === shadeAt(far, 0.95, 0.5), 'and the wall beside the doorway is shaded as before');
  const eye: V3 = [0, 1.2, 2], zw = box.min[2], to = (x: number, y: number, z: number): V3 => [x - eye[0], y - eye[1], z - eye[2]];
  ok(throughOpening(eye, to(0, 1.2, zw - 3), doorway, box) === 1, 'a ray straight through the middle of the doorway sees the outside');
  ok(throughOpening(eye, to(0.8, 1.2, zw), doorway, box) === 0, 'a ray to the wall beside the doorway does not');
  // from far to the left, a ray that enters the doorway near its right-hand side ends on that side (the reveal): it is part of the room
  const side: V3 = [-2.6, 1.2, 0]; ok(throughOpening(side, [0.45 - side[0], 0, zw - side[2]], doorway, box) === 0, 'a slanting ray that goes into the doorway and ends on its far side (the reveal) takes the wall\'s shade');
  ok(throughOpening(side, [-0.3 - side[0], 0, zw - side[2]], doorway, box) > 0, 'while a slanting ray with room to pass comes out the far side of the wall');
  ok(throughOpening(eye, to(0, 0.02, zw - 0.2), doorway, box) === 0, 'a ray that looks down onto the threshold between the jambs takes the wall\'s shade');
  ok(throughOpening(eye, to(0, 1.2, 9), doorway, box) === 0 && throughOpening([0, 1.2, zw - 3], [0, 0, 1], doorway, box) === 0, 'a ray that looks away from the doorway, or INTO the room from outside, is not counted');
  const e1 = throughOpening(eye, to(0.46, 1.2, zw - 0.25), doorway, box), e2 = throughOpening(eye, to(0.46, 1.2, zw - 0.25), {...doorway, soft: 0.02}, box);
  ok(e1 > 0 && e1 < 1 && e2 > e1, `the edge of an opening is soft (a rough rock mouth never gets a ruled line): ${Math.round(e1 * 100)} % a hand inside the edge, and a built doorway can ask for a crisper one (${Math.round(e2 * 100)} %)`);
  ok(throughOpening(eye, to(0, 1.2, zw - 3), {min: [-0.5, 0, zw - 0.1], max: [0.5, 2, zw + 0.3]}) === 1, 'with no room box given, the opening\'s thin side is taken as the way through');
  // the colour of the darkness: warm, never grey, and nothing where the room is fully lit
  const m1 = tintMul(1), m0 = tintMul(0.5, 0), mw = tintMul(0.5), mc = tintMul(0.5, -1);
  ok(m1[0] === 1 && m1[1] === 1 && m1[2] === 1, 'where the room keeps all of its brightness no colour is changed');
  ok(m0[0] === 0.5 && m0[1] === 0.5 && m0[2] === 0.5, 'warmth 0 is a plain darkening');
  ok(mw[0] > mw[1] && mw[1] > mw[2] && mw[0] - mw[2] < 0.12 && Math.abs(mw[1] - 0.5) < 0.01, `the default darkness is warm: at half brightness red keeps ${Math.round(mw[0] * 100)} %, green ${Math.round(mw[1] * 100)} %, blue ${Math.round(mw[2] * 100)} %`);
  ok(mc[2] > mc[0], 'a warmth under 0 turns the darkness toward blue');
  let mono = true; for (let L = 0.36; L < 1; L += 0.02) for (let k = 0; k < 3; k++) if (tintMul(L + 0.02)[k] < tintMul(L)[k]) mono = false;
  ok(mono && SHADE_WARMTH > 0 && SHADE_WARMTH <= 1, 'every channel only grows with the light (no band can appear)');
  // a wall of cream plaster in the dark stays a warm brown: its red stays well above its blue, more than under a plain black
  const cream = [245, 217, 160], dk = tintMul(0.5).map((v, i) => v * cream[i]);
  ok(dk[0] / dk[2] > (cream[0] / cream[2]) * 1.05, `cream plaster at half brightness is ${dk.map((v) => Math.round(v)).join(', ')}: warmer than the same wall under plain black (${cream.map((v) => Math.round(v / 2)).join(', ')})`);
  // the people of a place with its room shade on take the place's own strength by themselves (RoomDimContext)
  {
    const planL = lightPlan3({cam, lamp: {kind: 'lamp', at: lamp}}), where = at3(cam, [lamp[0] + 3, 0, lamp[2] + 0.2]), kid = React.createElement('g', {id: 'kid'});
    const lit = (dim?: number) => React.createElement(Lit, {plan: planL, at: where, shadow: false, ...(dim == null ? {} : {dim})}, kid);
    const html = (el: React.ReactElement) => renderToStaticMarkup(React.createElement('svg', null, el));
    const inRoom = (v: number, el: React.ReactElement) => React.createElement(RoomDimContext.Provider, {value: v}, el);
    const plain = html(lit()), full = html(lit(1)), half = html(lit(0.5));
    ok(plain === full && plain !== half && plain.includes('kid'), 'with no room shade round it a <Lit> dims a person all the way, as it always has');
    ok(html(inRoom(0.5, lit())) === half, 'inside a place whose room shade runs at 50 %, a <Lit> that says nothing dims its person 50 % of the way: the same as the walls');
    ok(html(inRoom(0.5, lit(1))) === full, 'and a <Lit> that says its own `dim` keeps it');
  }
}

console.log(`\n${fails ? 'FAIL' : 'PASS'}  ${n} checks, ${fails} failed, ${warns} warning(s)`);
process.exit(fails ? 1 : 0);
