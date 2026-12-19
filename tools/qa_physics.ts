/* PHYSICS THAT OBEYS THE WORLD (Ultra T16) - the number checks behind the sheet `PhysicsTest`.
     npx tsx tools/qa_physics.ts            every check; exit 1 on a FAIL
   It measures the SAME baked files and set-ups the sheet draws:
     jar      falls at 9.8 m/s2, hits at the speed its drop gives, breaks into 7-21 pieces that add up to the jar,
              nothing sinks into the floor, energy never rises by itself, everything lies still at the end
     table    still until the hands heave, leaves the hands at the planned angle, goes over in 18-32 frames, things reach
              the floor at different times, coins spread and stop, energy never rises after the hands let go
     stone    rocks before it rolls, rolls WITHOUT slipping at walking-stick speed, does not coast, rests in its seat
     pour     lands a moment late, narrows as it falls, never drawn below the surface, the level only rises
     net      does not stretch, never inside the hull, moves only while a hand is closed, the boat leans a little and nods
   plus: the bakes are repeatable and not stale (bake_physics --check), and the hands of the three physics touches
   stay on their things. */
import {execSync} from 'child_process';
import {readFileSync} from 'fs';
import {Bake, BakedBody, bakeAt, bakeEvents, shapeArea, worldPts} from '../src/engine/physics/Bake';
import {FLIP, JAR_DROP, LANE_STEP, ROLL, STONE, jarParts, stoneTrackY} from '../src/engine/physics/scenes';
import {polyArea, polyCentroid, shapePts} from '../src/engine/physics/Bake';
import {flipTable, haulOverSide, rollStoneBaked, netHauled, NET, STONE_T} from '../src/engine/physics/PhysTouch';
import {auditTouch} from '../src/engine/contact/Touch';
import {pourStream, pourHit, basinSurface} from '../src/engine/physics/Fluids';
import {NET_PLAN, POUR_BASIN, POUR_STOP, pourFill, pourOpts, pourSrc} from '../src/engine/physics/demos';
import {netAt} from '../src/engine/physics/Net';
import {floatAt, floatPeriods, lakeWaves} from '../src/engine/physics/Float';

const load = (n: string) => JSON.parse(readFileSync(`src/engine/physics/baked/${n}.json`, 'utf8')) as Bake;
let fails = 0, warns = 0, n = 0;
const line = (lvl: 'ok' | 'WARN' | 'FAIL', what: string, got: string) => { n++; if (lvl === 'FAIL') fails++; if (lvl === 'WARN') warns++; console.log(`  ${lvl.padEnd(4)} ${what.padEnd(66)} ${got}`); };
const check = (what: string, pass: boolean, got: string, warnOnly = false) => line(pass ? 'ok' : warnOnly ? 'WARN' : 'FAIL', what, got);
const G = 9.8;
const lowest = (b: BakedBody, s: {x: number; y: number; a: number}) => Math.max(...worldPts(b.shapes, s).flat().map((p) => p[1]));
/** a body's centre of mass and its turning inertia per kg about it (m2), from its shapes (the same density everywhere) */
const massProps = (b: BakedBody) => {
  let A = 0, cx = 0, cy = 0; const parts = b.shapes.map((q) => { const pts = shapePts(q, 24), a = shapeArea(q), c = polyCentroid(pts); A += a; cx += c[0] * a; cy += c[1] * a; return {pts, a, c}; });
  cx /= A; cy /= A;
  let I = 0; for (const p of parts) { const r2 = p.pts.reduce((s, q) => s + (q[0] - p.c[0]) ** 2 + (q[1] - p.c[1]) ** 2, 0) / p.pts.length; I += p.a * (r2 * (p.pts.length === 4 ? 1 / 3 : 0.5) + (p.c[0] - cx) ** 2 + (p.c[1] - cy) ** 2); }
  return {c: [cx, cy] as [number, number], k2: I / A / 160000};
};
const comAt = (bk: Bake, b: BakedBody, c: [number, number], f: number) => { const s = bakeAt(bk, b.id, f / bk.fps), a = (s.a * Math.PI) / 180; return {x: s.x + c[0] * Math.cos(a) - c[1] * Math.sin(a), y: s.y + c[0] * Math.sin(a) + c[1] * Math.cos(a), a: s.a, live: s.live}; };
/** mechanical energy of the moving bodies at frame f (J): 0.5 m v^2 + 0.5 I w^2 + m g h, all about the centre of mass */
const energy = (bk: Bake, f: number, ids: string[]) => ids.reduce((E, id) => {
  // speed from the picture before and the picture after (a speed read from this picture and the next is half a frame
  // late, and on a falling thing that alone looks like energy from nowhere)
  const b = bk.bodies.find((q) => q.id === id)!, mp = massProps(b), o = comAt(bk, b, mp.c, f - 1), p = comAt(bk, b, mp.c, f), q = comAt(bk, b, mp.c, f + 1); if (!p.live || !q.live || !o.live) return E;
  const vx = ((q.x - o.x) * bk.fps) / 800, vy = ((q.y - o.y) * bk.fps) / 800, w = (((q.a - o.a) * bk.fps) / 2 * Math.PI) / 180;
  return E + 0.5 * b.mass * (vx * vx + vy * vy) + 0.5 * b.mass * mp.k2 * w * w + b.mass * G * (-p.y / 400);
}, 0);
/** the energy may never RISE by itself. It is read from 30 pictures a second, and the one picture that straddles a hard
 *  landing reads low (its speed is an average of before and after), so the series is smoothed over three frames first. */
const neverRises = (bk: Bake, ids: string[], f0: number, tol: number) => {
  const raw: number[] = []; for (let f = f0; f < bk.frames - 1; f++) raw.push(energy(bk, f, ids));
  const E = raw.map((_, i) => [raw[Math.max(0, i - 1)], raw[i], raw[Math.min(raw.length - 1, i + 1)]].sort((a, b) => a - b)[1]);
  let worst = 0, at = 0, low = E[0]; E.forEach((e, i) => { if (e - low > worst) { worst = e - low; at = f0 + i; } low = Math.min(low, e); });
  return {worst, at, ok: worst <= tol, start: E[0]};
};

console.log('\n0. the bakes are repeatable and match the scenes');
{ let out = ''; try { out = execSync('npx tsx tools/bake_physics.ts --check', {encoding: 'utf8'}); } catch (e: any) { out = (e.stdout ?? '') + (e.stderr ?? ''); }
  check('re-baked twice, compared with the saved files', /RESULT: PASS/.test(out), (out.trim().split('\n').pop() ?? '').slice(0, 60)); }

console.log('\n1. a jar falls and shatters');
{ const bk = load('jarDrop'), br = bakeEvents(bk, 99, {kind: 'break'})[0], tr = bk.tracks.jar;
  const ys = tr.y.map((v) => v / 10), acc: number[] = []; for (let i = 2; i < Math.floor(br.f) - 1; i++) acc.push(((ys[i + 1] - 2 * ys[i] + ys[i - 1]) * bk.fps * bk.fps) / 400);
  const a = acc.reduce((s, v) => s + v, 0) / acc.length;
  check('falls at 9.8 m/s2 (+-8 %)', Math.abs(a - G) / G < 0.08, `${a.toFixed(2)} m/s2 over ${acc.length} frames`);
  const fb = Math.floor(br.f), vy = ((ys[fb] - ys[fb - 1]) * bk.fps) / 400, want = Math.sqrt(2 * G * ((ys[fb] + ys[fb - 1]) / 2 - JAR_DROP.y0) / 400);
  check('centre speed just before the hit = what the drop gives (+-8 %)', Math.abs(vy - want) / want < 0.08, `${vy.toFixed(2)} m/s, expected ${want.toFixed(2)}`);
  check('it breaks on contact, about 13.5 frames after it is let go', br.f > 11 && br.f < 16, `frame ${br.f.toFixed(2)}, closing speed ${br.v.toFixed(2)} m/s`);
  const sh = bk.bodies.filter((b) => b.tag === 'sherd'), body = sh.filter((b) => !b.id.endsWith('handle'));
  check('7 to 21 pieces (a 1 m drop does not make powder)', sh.length >= 7 && sh.length <= 21, `${sh.length} pieces`);
  const jarA = jarParts().reduce((s, p) => s + Math.abs(polyArea(p)), 0), shA = body.reduce((s, b) => s + b.shapes.reduce((q, x) => q + shapeArea(x), 0), 0);
  check('the pieces add up to the jar (93-100 %, the rest is grit)', shA / jarA > 0.93 && shA / jarA <= 1.001, `${((100 * shA) / jarA).toFixed(1)} %`);
  check('every piece has ONE outline to draw (no seams)', body.every((b) => (b.outline?.length ?? 0) >= 3), `${body.filter((b) => b.outline).length} of ${body.length}`);
  const big = Math.max(...body.map((b) => b.shapes.reduce((q, x) => q + shapeArea(x), 0))) / jarA;
  check('one large piece survives (15-45 % of the jar)', big > 0.15 && big < 0.45, `${(100 * big).toFixed(0)} %`);
  let sunk = 0, worstSink = 0; for (let f = Math.ceil(br.f) + 1; f < bk.frames; f++) for (const b of sh) { const s = bakeAt(bk, b.id, f / bk.fps); if (!s.live) continue; const d = lowest(b, s) - (b.lane ?? 0) * LANE_STEP; if (d > worstSink) worstSink = d; if (d > 2) sunk++; }
  check('nothing sinks into the floor (2 units = 5 mm)', sunk === 0, `deepest ${worstSink.toFixed(2)} units`);
  const e = neverRises(bk, sh.map((b) => b.id), Math.ceil(br.f) + 2, 0.12);
  check('after the break the energy never rises by itself', e.ok, `largest rise ${e.worst.toFixed(3)} J at frame ${e.at}`);
  const last = sh.map((b) => bakeAt(bk, b.id, bk.frames / bk.fps)), still = last.every((s) => Math.hypot(s.vx, s.vy) < 2 && Math.abs(s.w) < 3);
  check('every piece lies still at the end', still, `${last.filter((s) => s.rest).length} of ${sh.length} at rest`);
  const spread = Math.max(...last.map((s) => Math.abs(s.x - br.x))) / 400;
  check('scatter 0.3 to 0.9 m from where it hit', spread > 0.3 && spread < 0.9, `${spread.toFixed(2)} m`);
  const tLast = Math.max(...sh.map((b) => bk.tracks[b.id].from + bk.tracks[b.id].x.length)) / bk.fps - br.f / bk.fps;
  check('pieces go on moving for 0.4 to 2 s after the break', tLast > 0.4 && tLast < 2, `${tLast.toFixed(2)} s`); }

console.log('\n2. a table is turned over');
{ const bk = load('tableFlip'), T = (t: number) => bakeAt(bk, 'table', t);
  check('the table is still until the hands heave', Math.abs(T(FLIP.t0 - 0.03).a) < 0.6 && Math.abs(T(FLIP.t0 - 0.03).x) < 3, `${T(FLIP.t0 - 0.03).a.toFixed(2)} deg, x ${T(FLIP.t0 - 0.03).x.toFixed(1)}`);
  const rel = T(FLIP.t0 + FLIP.heave);
  check('it leaves the hands at the planned angle (+-4 deg)', Math.abs(rel.a - FLIP.deg) < 4, `${rel.a.toFixed(1)} deg, turning ${rel.w.toFixed(0)} deg/s`);
  check('past its balance point it goes by itself (still turning the same way)', rel.w > 60, `${rel.w.toFixed(0)} deg/s at release`);
  let fDown = -1; for (let f = Math.round(FLIP.t0 * 30); f < bk.frames; f++) if (T(f / 30).a > 80) { fDown = f; break; }
  const frames = fDown - Math.round(FLIP.t0 * 30);
  check('heave to over: 18 to 32 frames', frames >= 18 && frames <= 32, `${frames} frames`);
  const end = T(bk.frames / 30);
  check('it ends on its side or its top, at rest', (Math.abs(end.a - 90) < 12 || Math.abs(end.a - 180) < 12) && end.rest, `${end.a.toFixed(1)} deg`);
  const coins = bk.bodies.filter((b) => b.tag === 'coin'), small = [...coins, ...bk.bodies.filter((b) => b.tag === 'box' || b.tag === 'cup')];
  const firstFloor = small.map((b) => { const e = bk.events.find((q) => (q.a === b.id || q.b === b.id) && (q.a.startsWith('floor') || q.b.startsWith('floor') || q.a === 'ground' || q.b === 'ground')); return e ? e.f : -1; }).filter((f) => f >= 0);
  const spreadF = Math.max(...firstFloor) - Math.min(...firstFloor);
  check('things reach the floor at different times (over 6 frames or more)', firstFloor.length >= small.length * 0.7 && spreadF >= 6, `${firstFloor.length} of ${small.length} landings, over ${spreadF.toFixed(0)} frames`);
  const endC = coins.map((b) => bakeAt(bk, b.id, bk.frames / 30));
  check('every coin lies still at the end', endC.every((s) => Math.hypot(s.vx, s.vy) < 2), `${endC.filter((s) => s.rest).length} of ${coins.length} at rest`);
  const far = Math.max(...endC.map((s) => s.x)) / 400, moved = endC.filter((s, i) => Math.abs(s.x - bakeAt(bk, coins[i].id, 0).x) > 120).length;
  check('coins spread over the floor, none past 3 m', far < 3 && moved >= coins.length * 0.7, `farthest ${far.toFixed(2)} m, ${moved} of ${coins.length} moved over 0.3 m`);
  let sunk = 0, worst = 0; for (let f = 0; f < bk.frames; f++) for (const b of small) { const s = bakeAt(bk, b.id, f / 30), d = lowest(b, s) - (b.lane ?? 0) * LANE_STEP; if (d > worst) worst = d; if (d > 2) sunk++; }
  check('nothing sinks into the floor', sunk === 0, `deepest ${worst.toFixed(2)} units`);
  const ids = ['table', ...small.map((b) => b.id)], e = neverRises(bk, ids, Math.ceil((FLIP.t0 + FLIP.heave) * 30) + 1, 0.9);
  check('after the hands let go the energy never rises by itself', e.ok, `largest rise ${e.worst.toFixed(3)} J at frame ${e.at} (of ${e.start.toFixed(0)} J)`);
  const r = auditTouch(flipTable);
  check('the hand stays on the table edge while it holds (gap under 1.5 units)', r.worstGap < 1.5 && r.held >= 8, `worst ${r.worstGap.toFixed(2)} units over ${r.held} frames`); }

console.log('\n3. the stone is rolled away');
{ const bk = load('stoneRoll'), S = (t: number) => bakeAt(bk, 'stone', t), x0 = S(0.5).x;
  let rock = 0; for (let t = 0.9; t < ROLL.go; t += 1 / 30) rock = Math.max(rock, S(t).x - x0);
  check('it rocks in its seat before it rolls (1 to 5 cm)', rock > 4 && rock < 20, `${(rock / 4).toFixed(1)} cm`);
  // rolling without slipping, measured over half-second stretches (the saved angles are rounded to a tenth of a degree)
  let slip = 0, sp = 0, k = 0; for (let t = ROLL.go + 0.8; t < STONE_T.stop - 0.8; t += 0.1) { const a = S(t), b = S(t + 0.5), path = Math.hypot(b.x - a.x, b.y - a.y), roll = ((b.a - a.a) * Math.PI) / 180 * STONE.r; slip = Math.max(slip, Math.abs(path - roll) / Math.max(10, path)); sp += (b.x - a.x) / 0.5 / 400; k++; }
  check('it ROLLS: rim speed = travel speed (slip under 6 %)', slip < 0.06, `worst slip ${(100 * slip).toFixed(1)} %`);
  check('rolling speed 0.1 to 0.3 m/s (two or three people pushing)', sp / k > 0.1 && sp / k < 0.3, `${(sp / k).toFixed(2)} m/s`);
  let peak = -1e9; for (let t = STONE_T.stop; t < bk.frames / 30; t += 1 / 30) peak = Math.max(peak, S(t).x);
  const coast = (peak - S(STONE_T.stop).x) / 400;
  check('it does not coast: under 12 cm after the push ends', coast < 0.12, `${(100 * coast).toFixed(1)} cm`);
  const end = S(bk.frames / 30);
  check('it rests in the open seat, clear of the doorway', end.rest && end.x - x0 > 380 && end.x - x0 < 470, `moved ${((end.x - x0) / 400).toFixed(2)} m`);
  let off = 0; for (let t = 0; t < bk.frames / 30; t += 1 / 30) { const s = S(t); off = Math.max(off, Math.abs(s.y - (stoneTrackY(s.x) - STONE.r))); }
  check('it stays on its track (within 5 units: the seats are low ramps)', off < 5, `${off.toFixed(2)} units`);
  let back = 0; for (let t = STONE_T.stop; t < bk.frames / 30 - 0.04; t += 1 / 30) back = Math.max(back, peak - S(t + 0.03).x);
  check('it settles back into the seat (1 to 12 cm), it does not stop dead', back > 4 && back < 48, `${(back / 4).toFixed(1)} cm`);
  const r = auditTouch(rollStoneBaked);
  check('the hands stay on the stone while they hold', r.worstGap < 1.5 && r.held > 100, `worst ${r.worstGap.toFixed(2)} units over ${r.held} frames`); }

console.log('\n4. water poured into a basin');
{ let late = 0, lateN = 0, neck = 0, below = 0, prev = 0, drops = 0, falls = 0, t0 = -1, tFill = -1, inside = true;
  for (let f = 0; f <= 210; f++) {
    const t = f / 30, st = pourStream(pourSrc, t, pourOpts), fill = pourFill(t), S = basinSurface(POUR_BASIN, fill);
    if (t0 < 0 && pourSrc(t).flow > 0.5) t0 = t;
    if (tFill < 0 && fill > 0.002) tFill = t;
    if (fill < prev - 1e-9) falls++; prev = fill;
    if (S.y + S.ry > POUR_BASIN.rimY + POUR_BASIN.ry + 0.01 || S.rx > POUR_BASIN.rx) inside = false;
    for (const run of st.runs) for (const p of run) if (p.y > S.y + 0.5) below++;
    if (t > 2.4 && t < 4.4 && st.runs.length) { const run = st.runs[0], a = run[0], b = run[run.length - 1]; late += b.age; lateN++; neck += b.w / a.w; }
    drops = Math.max(drops, st.drops.length);
  }
  check('the water lands a moment after it leaves the lip (0.15-0.35 s)', late / lateN > 0.15 && late / lateN < 0.35, `${(late / lateN).toFixed(2)} s`);
  check('the stream narrows as it falls (0.35-0.6 of its width at the lip)', neck / lateN > 0.35 && neck / lateN < 0.6, `${(neck / lateN).toFixed(2)}`);
  check('the stream is never drawn below the surface', below === 0, `${below} points`);
  check('the level only rises, and starts after the first water lands', falls === 0 && tFill > t0 + 0.1, `flow from ${t0.toFixed(2)} s, level from ${tFill.toFixed(2)} s`);
  check('the basin ends well filled but not over the rim', pourFill(7) > 0.6 && pourFill(7) <= 1, `${(100 * pourFill(7)).toFixed(0)} % full`);
  check('the surface is always seen inside the mouth', inside, inside ? 'yes' : 'no');
  check('after the pour: last drops, not a stream', drops >= 1 && pourStream(pourSrc, POUR_STOP + 1.4, pourOpts).runs.length === 0, `${drops} drops at most in one frame`);
  const h = pourHit(pourSrc, 3, pourOpts)!;
  check('it arrives at 2 to 3.5 m/s', h.v / 400 > 2 && h.v / 400 < 3.5, `${(h.v / 400).toFixed(2)} m/s`); }

console.log('\n5. a net hauled over the side');
{ let stretch = 0, inHull = 0, fast = 0, hMin = 99, hMax = -99, wet = false, moveOpen = 0, prevPts: [number, number][] | null = null, nodMax = 0, lastLow = 0;
  const heels: number[] = [];
  for (let f = 0; f <= 8.9 * 60; f++) {
    const t = f / 60, s = netAt(NET_PLAN, t);
    let L = 0; for (let i = 1; i < s.pts.length; i++) L += Math.hypot(s.pts[i][0] - s.pts[i - 1][0], s.pts[i][1] - s.pts[i - 1][1]);
    const D = Math.hypot(NET.anchor[0] - s.rail[0], NET.anchor[1] - s.rail[1]); stretch = Math.max(stretch, L / D - 1.08, D / L - 1);
    for (const p of s.pts.slice(1, -1)) if (p[1] > s.rail[1] && p[1] < NET.water + 110 && p[0] < s.rail[0] + 8) inHull++;
    if (prevPts) for (let i = 0; i < s.pts.length; i++) fast = Math.max(fast, Math.hypot(s.pts[i][0] - prevPts[i][0], s.pts[i][1] - prevPts[i][1]) * 60);
    prevPts = s.pts; hMin = Math.min(hMin, s.heel); hMax = Math.max(hMax, s.heel); heels.push(s.heel);
    if (s.pts.some((p) => p[1] > NET.water + 40)) wet = true;
    const th = haulOverSide.at(t).things as any, rate = (netHauled(t + 1 / 120) - netHauled(t)) * 120;
    if (!th.heldR && !th.heldL && Math.abs(rate) > 0.5) moveOpen++;
  }
  for (let i = 150; i < 380; i++) { if (heels[i] < heels[i - 1] && heels[i] < heels[i + 1]) lastLow = heels[i]; if (heels[i] > heels[i - 1] && heels[i] > heels[i + 1] && lastLow) nodMax = Math.max(nodMax, heels[i] - lastLow); }
  check('the hanging net does not stretch (length within 2 %)', stretch < 0.02, `${(100 * Math.max(0, stretch)).toFixed(2)} % over`);
  check('it never passes through the hull side', inHull === 0, `${inHull} points`);
  check('it reaches down into the water', wet, wet ? 'yes' : 'no');
  check('no point of it ever jumps (under 8 m/s)', fast / 400 < 8, `fastest ${(fast / 400).toFixed(1)} m/s`);
  check('the net moves ONLY while a closed hand moves', moveOpen === 0, `${moveOpen} frames`);
  check('the boat leans to the load: 2 to 6 deg at work', hMax > 2 && hMax < 6, `${hMin.toFixed(1)} to ${hMax.toFixed(1)} deg`);
  check('and nods with every pull (0.3 to 2.5 deg)', nodMax > 0.3 && nodMax < 2.5, `${nodMax.toFixed(2)} deg`);
  check('it comes back upright when the work stops', Math.abs(netAt(NET_PLAN, 8.9).heel - 1.0) < 0.8, `${netAt(NET_PLAN, 8.9).heel.toFixed(2)} deg at the end`);
  const r = auditTouch(haulOverSide);
  check('the hands stay on the net while they hold', r.worstGap < 1.5 && r.held > 100, `worst ${r.worstGap.toFixed(2)} units over ${r.held} frames`); }

console.log('\n6. a boat on the lake');
{ const boat = {length: 8.3, beam: 2.3}, P = floatPeriods(boat);
  check('an 8 m boat is quick: heave about 1.1 s, roll 1.5 to 2.2 s', Math.abs(P.heave - 1.1) < 0.15 && P.roll > 1.5 && P.roll < 2.2, `heave ${P.heave.toFixed(2)} s, pitch ${P.pitch.toFixed(2)} s, roll ${P.roll.toFixed(2)} s`);
  const still = floatAt({t: 7.3, boat, wind: 0});
  check('glassy water: it barely moves (under 5 mm, 0.2 deg)', Math.abs(still.heave) < 0.005 && Math.abs(still.pitch) < 0.2 && Math.abs(still.roll) < 0.2, `${(still.heave * 1000).toFixed(1)} mm, ${still.pitch.toFixed(2)} deg`);
  const range = (wind: number) => { let h = 0, p = 0, r = 0, jerk = 0, prev = floatAt({t: 0, boat, wind}); for (let f = 1; f < 1800; f++) { const s = floatAt({t: f / 30, boat, wind}); h = Math.max(h, Math.abs(s.heave)); p = Math.max(p, Math.abs(s.pitch)); r = Math.max(r, Math.abs(s.roll)); jerk = Math.max(jerk, Math.abs(s.pitch - prev.pitch), Math.abs(s.roll - prev.roll)); prev = s; } return {h, p, r, jerk}; };
  const lo = range(0.2), mid = range(0.55), hi = range(0.9);
  check('more wind, more movement (in step with the water it is drawn on)', lo.h < mid.h && mid.h < hi.h && lo.p < mid.p && mid.p < hi.p, `heave ${(lo.h * 100).toFixed(1)} / ${(mid.h * 100).toFixed(1)} / ${(hi.h * 100).toFixed(1)} cm at wind 0.2 / 0.55 / 0.9`);
  check('a working breeze: pitch 0.3 to 2.5 deg, roll 0.4 to 3 deg', mid.p > 0.3 && mid.p < 2.5 && mid.r > 0.4 && mid.r < 3, `pitch ${mid.p.toFixed(2)} deg, roll ${mid.r.toFixed(2)} deg`);
  check('it never moves more than the waves themselves', hi.h <= lakeWaves(0.9).height / 2 + 0.001, `${(hi.h * 100).toFixed(1)} cm of a ${(lakeWaves(0.9).height * 50).toFixed(0)} cm wave`);
  check('never a jump between two frames (under 0.5 deg)', hi.jerk < 0.5, `${hi.jerk.toFixed(2)} deg`);
  const L = (t: number) => floatAt({t, boat, wind: 0, loads: [{at: 2, kg: 160, where: 'stbd'}]}).roll;
  let peak = 0, tp = 0; for (let t = 2; t < 8; t += 1 / 60) if (L(t) > peak) { peak = L(t); tp = t; }
  check('two men at the rail lean it 5 to 8 deg', L(9) > 5 && L(9) < 8, `${L(9).toFixed(1)} deg`);
  check('it swings past once (15 to 50 %) and settles inside 4 s', peak / L(9) > 1.15 && peak / L(9) < 1.5 && Math.abs(L(6) - L(9)) < 0.25 && L(2.03) < 0.3, `peak ${peak.toFixed(1)} deg at +${(tp - 2).toFixed(2)} s`);
  const two = [floatAt({t: 3, boat, wind: 0.6, X: 0}), floatAt({t: 3, boat, wind: 0.6, X: 14})];
  check('two boats apart do not bob together', Math.abs(two[0].heave - two[1].heave) > 0.002, `${(two[0].heave * 100).toFixed(1)} cm and ${(two[1].heave * 100).toFixed(1)} cm at the same moment`); }

console.log(`\nRESULT: ${fails ? 'FAIL' : 'PASS'} - ${n} checks, ${fails} fail, ${warns} warn`);
process.exit(fails ? 1 : 0);
