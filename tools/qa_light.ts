/* LIGHT AND COLOUR SELF-TEST (Ultra T21). Checks the light planner and the colour script against the numbers in
   docs/research/ULTRA_2026-12/21_LIGHT_COLOUR_RESEARCH.md (sections 4, 5, 7, 9 and 17).
   Run:  npx tsx tools/qa_light.ts                     (all parts)
         npx tsx tools/qa_light.ts --say               (also print what every kind of light does to a figure)
         npx tsx tools/qa_light.ts --script file.json  (check one video's colour script: a ColourScript saved as JSON)
   It prints PASS only when nothing failed. */
import {readFileSync} from 'fs';
import {LIGHT_TYPES, lightPlan, figureLight, rimPhi, skinShift, levelFilter, luxAt, pickPlan, floorPx, SHADE_LEVEL, describeLight, type LightKind, type LightPlan} from '../src/engine/light/LightPlan';
import {lightPlan3, lampPlans3, at3, toCam3, charKey3, camBasis3, type V3} from '../src/engine/light/LightPlan3';
import {ACT_KITS, act, checkColourScript, actsDiffer, scriptJson, type ColourScript, type ActKit} from '../src/engine/light/ColourScript';
import {dofBlurPx, type DofOpts} from '../src/engine/camera/Lens';
import {shadowLength} from '../src/engine/nature/SunMoon';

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

console.log(`\n${fails ? 'FAIL' : 'PASS'}  ${n} checks, ${fails} failed, ${warns} warning(s)`);
process.exit(fails ? 1 : 0);
