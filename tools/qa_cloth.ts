/* qa_cloth.ts (Ultra T12) — the numbers check for cloth, hair and beards that behave (src/engine/secondary/Garments.ts).
   Run:  npx tsx tools/qa_cloth.ts
   It asks the simulation the questions a viewer's eye asks: does the cloth arrive late, does it settle, does the hem stay
   above the floor, does heavy cloth move less than light cloth, is a frame the same whatever order frames are rendered in. */
import {skirtSim, strandSim, clearGarmentCache, settleReport, type ClothDrive, type ClothTrack, type GarmentFabric} from '../src/engine/secondary/Garments';
import {makeWind, gustOnly, WIND_PRESETS} from '../src/engine/secondary/WindField';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, detail = '') => { if (cond) pass++; else fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? '  (' + detail + ')' : ''}`); };
const ramp = (t: number, s: number, d: number) => { const u = (t - s) / d; return u <= 0 ? 0 : u >= 1 ? d / 2 + (t - s - d) : d * (u * u * u - (u * u * u * u) / 2); };
const S = 0.56, V = 0.9 * 400 * S;                       // a robed walk: 0.9 m/s at figure scale 0.56
const walk: ClothTrack = (t) => ({x: 200 + V * (ramp(t, 0.5, 0.4) - ramp(t, 3.0, 0.45)), y: 1700, s: S});
const still: ClothTrack = () => ({x: 500, y: 1700, s: S});
const hemOf = (d: ClothDrive, short = false) => (t: number) => { const o = skirtSim(d, t, {short}); const R = o.rows.length - 1; return ((o.rows[R].l[0] - o.rest[R].l[0]) + (o.rows[R].r[0] - o.rest[R].r[0])) / 2; };
const peak = (f: (t: number) => number, a: number, b: number) => { let m = 0; for (let t = a; t <= b; t += 1 / 30) { const v = f(t); if (Math.abs(v) > Math.abs(m)) m = v; } return m; };
const mean = (f: (t: number) => number, a: number, b: number) => { let s = 0, n = 0; for (let t = a; t <= b; t += 1 / 30) { s += f(t); n++; } return s / n; };
const FAB: GarmentFabric[] = ['linen', 'wool', 'heavyWool', 'sackcloth'];

// 1. at rest
{ const o = skirtSim({key: 'rest', track: still}, 0); let m = 0; o.rows.forEach((q, i) => { m = Math.max(m, Math.abs(q.l[0] - o.rest[i].l[0]), Math.abs(q.l[1] - o.rest[i].l[1]), Math.abs(q.r[0] - o.rest[i].r[0])); });
  ok('a still figure: the skirt is the drawn skirt', m < 0.6, `worst ${m.toFixed(2)} units`); }
{ const o = skirtSim({key: 'rest10', track: still}, 10); let m = 0; o.rows.forEach((q, i) => { m = Math.max(m, Math.abs(q.l[0] - o.rest[i].l[0]), Math.abs(q.l[1] - o.rest[i].l[1])); });
  ok('still for 10 s: it has not drifted', m < 0.6, `worst ${m.toFixed(2)}`); }

// 2. walk: late, small trail, overshoot, settle
const res: Record<string, {start: number; steady: number; stop: number; settle: number}> = {};
for (const f of FAB) {
  const hem = hemOf({key: 'walk' + f, track: walk, fabric: f});
  const st = settleReport(hem, 3.0, 8, 30, 1.2);
  res[f] = {start: peak(hem, 0.5, 1.4), steady: mean(hem, 2.0, 2.9), stop: peak(hem, 3.0, 4.2), settle: st.settledAfter};
}
const w = res.wool;
ok('walk start: the hem is left behind (it trails, opposite to travel)', w.start < -3 && w.start > -70, `wool peak ${w.start.toFixed(1)} units`);
ok('steady walk: only a small trail (under 3 degrees)', Math.abs(Math.atan2(w.steady, 430)) * 57.3 < 3, `${(Math.atan2(w.steady, 430) * 57.3).toFixed(2)} deg`);
ok('walk stop: the hem swings on past the body', w.stop > 2, `wool overshoot ${w.stop.toFixed(1)} units`);
ok('after the stop it settles within 2.6 s', w.settle < 2.6, `wool ${w.settle.toFixed(2)} s`);
ok('fabrics in order at the stop: linen > wool > heavy wool > sackcloth', res.linen.stop > res.wool.stop && res.wool.stop > res.heavyWool.stop && res.heavyWool.stop > res.sackcloth.stop,
  FAB.map((f) => `${f} ${res[f].stop.toFixed(1)}`).join(', '));
ok('heavier cloth settles sooner', res.sackcloth.settle <= res.linen.settle, `linen ${res.linen.settle.toFixed(2)} s, sackcloth ${res.sackcloth.settle.toFixed(2)} s`);

// 3. a gust
const GUST = gustOnly(makeWind({...WIND_PRESETS.squall, dir: 0, seed: 7}), 1.0, 2.5);
const g: Record<string, number> = {};
for (const f of FAB) g[f] = peak(hemOf({key: 'gust' + f, track: still, wind: GUST, fabric: f}), 1.0, 3.2);
ok('a gust from the left carries the hem to the right', g.linen > 15, `linen ${g.linen.toFixed(1)} units`);
ok('fabrics in order in the gust', g.linen > g.wool && g.wool > g.heavyWool && g.heavyWool > g.sackcloth, FAB.map((f) => `${f} ${g[f].toFixed(1)}`).join(', '));
{ const hem = hemOf({key: 'gustwool', track: still, wind: GUST}); const st = settleReport(hem, 3.2, 9, 30, 1.5); ok('after the gust the robe comes back to rest', st.settledAfter < 2.6, `${st.settledAfter.toFixed(2)} s after the gust ends`); }
{ const dry = peak(hemOf({key: 'dry', track: still, wind: GUST}), 1, 3.2), wet = peak(hemOf({key: 'wet', track: still, wind: GUST, wet: 1}), 1, 3.2);
  ok('soaked cloth moves much less', Math.abs(wet) < Math.abs(dry) * 0.6, `dry ${dry.toFixed(1)}, wet ${wet.toFixed(1)}`); }
{ const n = peak(hemOf({key: 'nh', track: still, wind: GUST}), 1, 3.2), h = peak(hemOf({key: 'hh', track: still, wind: GUST, holy: true}), 1, 3.2);
  ok('holy figures: calmer cloth', Math.abs(h) < Math.abs(n), `normal ${n.toFixed(1)}, holy ${h.toFixed(1)}`); }
{ const l = hemOf({key: 'fl', track: still, wind: GUST, flip: true}); ok('a flipped figure: the hem still goes downwind on screen', peak(l, 1, 3.2) < -5, `${peak(l, 1, 3.2).toFixed(1)} in the figure's own mirrored frame`); }

// 4. floor, no numbers gone wrong
{ let worst = -1e9, bad = 0;
  for (const [key, track, wind] of [['fw', walk, undefined], ['fg', still, GUST], ['fs', still, makeWind({...WIND_PRESETS.rushing, seed: 2})]] as const)
    for (let t = 0; t < 7; t += 1 / 30) { const o = skirtSim({key, track, wind, fabric: 'linen'}, t); for (const q of o.rows) for (const p of [q.l, q.r]) { if (!Number.isFinite(p[0] + p[1])) bad++; worst = Math.max(worst, p[1]); } }
  ok('the hem never goes through the floor', worst <= 8.01, `lowest hem point y ${worst.toFixed(2)} (floor line 8)`); ok('no broken numbers', bad === 0); }

// 5. any order of frames gives the same picture
{ const d = (): ClothDrive => ({key: 'det', track: walk, wind: GUST});
  clearGarmentCache(); const a = JSON.stringify(skirtSim(d(), 3.4).rows);
  clearGarmentCache(); skirtSim(d(), 6.0); skirtSim(d(), 1.0); const b = JSON.stringify(skirtSim(d(), 3.4).rows);
  ok('frames rendered out of order give the same cloth', a === b); }

// 6. a cut (the figure jumps across the screen in one frame) does not throw the cloth
{ const cut: ClothTrack = (t) => ({x: t < 2 ? 200 : 900, y: 1700, s: S}); const p = peak(hemOf({key: 'cut', track: cut}), 1.9, 3);
  ok('a jump cut does not fling the robe', Math.abs(p) < 1.5, `${p.toFixed(2)} units`); }

// 7. a turn
{ const sm = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
  const turn: ClothTrack = (t) => ({x: 500, y: 1700, s: S, yaw: 80 * sm((t - 1) / 0.45)});
  const hem = hemOf({key: 'turn', track: turn}); const p = peak(hem, 1, 2), st = settleReport(hem, 1.45, 6, 30, 1.2);
  ok('a turn swings the skirt and it settles', Math.abs(p) > 2 && st.settledAfter < 2.6, `peak ${p.toFixed(1)} units, settled ${st.settledAfter.toFixed(2)} s after`); }

// 8. short tunic
{ const p = peak(hemOf({key: 'short', track: still, wind: GUST}, true), 1, 3.2); ok('a short tunic moves too, and less far than a long robe', Math.abs(p) > 3 && Math.abs(p) < Math.abs(g.wool), `${p.toFixed(1)} units`); }

// 9. strands: beard, lock, mantle end, veil tail
{ const sm = (u: number) => { const x = Math.max(0, Math.min(1, u)); return x * x * (3 - 2 * x); };
  const nod: ClothTrack = (t) => ({x: 500, y: 1700, s: S, head: {rot: 12 * sm((t - 1) / 0.2)}});
  const d: ClothDrive = {key: 'beard', track: nod};
  const sw = (t: number) => strandSim(d, t, {id: 'beard', parent: 'head', root: [0, -452], len: 190, om: 16, damp: 5.5, drag: 0.45, cap: 9}).swing;
  const p = peak(sw, 1, 1.6), st = settleReport(sw, 1.2, 5, 30, 0.5);
  ok('a long beard lags a head tilt, inside its limit', Math.abs(p) > 0.8 && Math.abs(p) <= 9.01, `peak ${p.toFixed(1)} deg`);
  ok('the beard settles within 1.5 s', st.settledAfter < 1.5, `${st.settledAfter.toFixed(2)} s`);
  ok('the beard is at rest at the start', Math.abs(sw(0)) < 0.2, `${sw(0).toFixed(2)} deg`);
  const tail = (t: number) => strandSim({key: 'tail', track: still, wind: GUST}, t, {id: 'tail1', parent: 'body', root: [82, -436], len: 214, n: 4, om: 2.4, damp: 2.4, drag: 1.25, cap: 80, fabric: 'veil'});
  const tp = peak((t) => tail(t).swing, 1, 3.2);
  ok('a veil streams out in the gust', tp > 12, `${tp.toFixed(1)} deg`);
  ok('and hangs straight again afterwards', Math.abs(tail(7).swing) < 3, `${tail(7).swing.toFixed(1)} deg at 7 s`);
  let stretch = 0; for (let t = 0; t < 5; t += 0.1) { const P = tail(t).pts; let L = 0; for (let i = 1; i < P.length; i++) L += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); stretch = Math.max(stretch, Math.abs(L / 214 - 1)); }
  ok('cloth does not stretch', stretch < 0.04, `${(stretch * 100).toFixed(1)} %`);
  const kn: ClothTrack = (t) => ({x: 500, y: 1700, s: S, drop: 104 * sm((t - 1) / 0.4)});
  const bk = (t: number) => strandSim({key: 'kneelb', track: kn}, t, {id: 'beard', parent: 'head', root: [0, -452], len: 190, om: 16, damp: 5.5, drag: 0.45, cap: 9});
  let bad = 0; for (let t = 0; t < 4; t += 1 / 30) { const o = bk(t); if (!Number.isFinite(o.swing + o.bend)) bad++; }
  ok('a kneel: the beard stays whole', bad === 0); }

// 10. cost
{ clearGarmentCache(); const t0 = Date.now(); skirtSim({key: 'cost', track: walk, wind: GUST}, 20); const ms = Date.now() - t0; ok('a 20-second shot is simulated in under half a second', ms < 500, `${ms} ms`); }

console.log(`\n${fail ? 'FAIL' : 'ALL PASS'}: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
