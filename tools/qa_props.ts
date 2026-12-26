/* Self-test of the period prop kit (Ultra T19).   npx tsx tools/qa_props.ts   [--card <id>] [--list] [--place <place> --seed <n>]
   No rendering. It checks:
     1. the cards: forty or more, unique, each with a source, a size basis, parts, a period trap, and a drawing
     2. the sizes against the ranges in the research (docs/research/ULTRA_2026-12/19_PROPS_RESEARCH.md, section A)
     3. the drawings: each one draws without a broken number
     4. the hands: every carried thing gets a hand plan inside the arm's reach, with a grip the hand can close on
     5. the scatter rule: the same every time, in the room, at the edges, grouped, few, nothing overlapping, never a neat row */
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {PROP_CARDS as BASE_CARDS, PROP_CARDS_WORLD, PROP_BY_ID, propSize, cardText, PROP_GROUPS} from '../src/props/kit/PropCards';
/** every card: the kit's own list and the pieces stage 6 added beside it (2026-12-26) */
const PROP_CARDS = [...BASE_CARDS, ...PROP_CARDS_WORLD];
import {ART} from '../src/props/kit/PropArt';
import {heldKit, scatterRoom, footprint, SCATTER_RECIPES, PlaceKit, Room} from '../src/props/kit/PropKit';
import {rigArm, RIG} from '../src/engine/hands/TwoHands';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : undefined; };
if (arg('--card')) { console.log(cardText(arg('--card')!)); process.exit(0); }
if (process.argv.includes('--list')) {
  for (const g of PROP_GROUPS) console.log(`${g.name}: ${PROP_CARDS.filter((c) => c.group === g.id).map((c) => c.id).join(', ')}`);
  process.exit(0);
}

let fails = 0, warns = 0, checks = 0;
const out: string[] = [];
const ok = (cond: boolean, what: string, warn = false) => { checks++; if (cond) return; if (warn) { warns++; out.push(`  WARN  ${what}`); } else { fails++; out.push(`  FAIL  ${what}`); } };

/* ---- 1. the cards */
ok(PROP_CARDS.length >= 40, `the kit has ${PROP_CARDS.length} objects; forty or more are needed`);
ok(new Set(PROP_CARDS.map((c) => c.id)).size === PROP_CARDS.length, 'two cards share an id');
for (const c of PROP_CARDS) {
  ok(!!ART[c.id], `${c.id}: the card has no drawing`);
  ok(c.ref.length > 2 && c.basis.length > 8, `${c.id}: no source or no size basis`);
  ok(c.parts.length >= 2, `${c.id}: fewer than two named parts`);
  ok(c.traps.length >= 1, `${c.id}: no period trap written down`);
  ok(c.mat.length > 3 && c.where.length > 3 && c.held.how.length > 8, `${c.id}: material, place or "how it is held" is missing`);
  ok(c.size.w > 0 && c.size.h > 0 && c.size.w < 400 && c.size.h < 400, `${c.id}: size ${c.size.w} x ${c.size.h} cm is not believable`);
}
for (const id of Object.keys(ART)) ok(!!PROP_BY_ID[id], `drawing "${id}" has no card`);
/* things that must never be in a first-century kit */
for (const bad of ['quill', 'candle', 'chair', 'fork', 'book', 'codex', 'stirrup', 'windowGlass', 'scutum', 'loricaSegmentata', 'starOfDavid'])
  ok(!PROP_BY_ID[bad], `"${bad}" is in the kit: it does not belong in Galilee or Judea about AD 30`);

/* ---- 2. sizes against the research (cm; [longest side from, to]; a few are [height from, to] as marked) */
const RANGE: Record<string, {h?: [number, number]; w?: [number, number]; long?: [number, number]}> = {
  storageJar: {h: [45, 70]}, waterJar: {h: [30, 40]}, amphora: {h: [93, 107]}, cookingPot: {h: [15, 22]}, jug: {h: [15, 25]}, juglet: {h: [8, 12]}, bowl: {w: [12, 18]},
  lamp: {w: [8, 10]}, stoneMug: {h: [5, 15]}, stoneJar: {h: [65, 80]}, perfumeFlask: {h: [4.6, 14.3]}, wineskin: {long: [50, 70]}, scrollJar: {h: [50, 62]},
  handMill: {w: [35, 45]}, scroll: {h: [22, 25]}, waxTablet: {w: [15, 18]}, inkwell: {h: [4.6, 5.5]}, lowTable: {h: [25, 40], w: [45, 60]}, mirror: {h: [17, 17.4]},
  gladius: {h: [60, 70]}, spear: {h: [180, 210]}, ovalShield: {h: [110, 125]}, vineStick: {h: [90, 110]}, shofar: {long: [20, 76]}, trumpet: {long: [45, 60]},
  ossuary: {w: [41, 75], h: [23, 37]}, lampstandBronze: {h: [127, 130]}, staff: {h: [140, 170]}, loom: {h: [150, 200]}, lantern: {h: [19, 20]}, sickle: {long: [18, 32]},
};
for (const [id, r] of Object.entries(RANGE)) {
  const c = PROP_BY_ID[id];
  if (!c) { ok(false, `${id}: a size range is given in the research but the kit has no such card`); continue; }
  const long = Math.max(c.size.w, c.size.h);
  if (r.h) ok(c.size.h >= r.h[0] && c.size.h <= r.h[1], `${id}: ${c.size.h} cm tall; the research says ${r.h[0]}-${r.h[1]}`);
  if (r.w) ok(c.size.w >= r.w[0] && c.size.w <= r.w[1], `${id}: ${c.size.w} cm wide; the research says ${r.w[0]}-${r.w[1]}`);
  if (r.long) ok(long >= r.long[0] && long <= r.long[1], `${id}: ${long} cm long; the research says ${r.long[0]}-${r.long[1]}`);
}
/* the four quick checks from the research, against a 170 cm person: knee 48, mid-thigh 70, waist 100 */
ok(PROP_BY_ID.storageJar.size.h <= 62 && PROP_BY_ID.storageJar.size.h >= 42, 'a storage jar should come to about the knee');
ok(PROP_BY_ID.stoneJar.size.h >= 62 && PROP_BY_ID.stoneJar.size.h <= 82, 'a big stone jar should come to about mid-thigh');
ok(PROP_BY_ID.amphora.size.h >= 90 && PROP_BY_ID.amphora.size.h <= 110, 'an amphora should come to about the waist');
ok(PROP_BY_ID.spear.size.h >= 185, 'a spear should be a head taller than its soldier');
ok(PROP_BY_ID.coins.size.w <= 12, 'coins: the little pile is wider than three coins side by side');

/* ---- 3. the drawings */
for (const c of PROP_CARDS) {
  const art = ART[c.id];
  if (!art) continue;
  const {W, H} = propSize(c.id);
  for (const o of [{t: 0}, {t: 1.37, lit: true, seed: 5}, {t: 0.4, held: true}]) {
    let svg = '';
    try { svg = renderToStaticMarkup(React.createElement('svg', null, art(W, H, o))); } catch (e) { ok(false, `${c.id}: the drawing crashes (${(e as Error).message})`); continue; }
    ok(!/NaN|undefined|Infinity/.test(svg), `${c.id}: the drawing has a broken number in it`);
    ok((svg.match(/<(path|ellipse|circle|rect)/g) ?? []).length >= 2 || o.held === true, `${c.id}: the drawing is nearly empty`);
  }
}

/* ---- 4. the hands */
const HAND = 74;   // the rig's hand length, units (18.5 cm)
let carried = 0;
for (const c of PROP_CARDS) {
  const h = c.held;
  if (h.plan === 'none') { ok(heldKit(c.id) === null, `${c.id}: marked "never carried" but a hand plan came back`); continue; }
  carried++;
  const k = heldKit(c.id);
  ok(!!k, `${c.id}: no hand plan`);
  if (!k) continue;
  const past = k.notes.filter((n) => /past what this arm reaches|too close to the shoulder/.test(n));
  ok(past.length === 0, `${c.id}: ${past[0] ?? ''}`);
  const sq = k.notes.filter((n) => /off square/.test(n));
  ok(sq.length === 0, `${c.id}: ${sq[0] ?? ''}`, true);
  ok(!!(k.hold || k.between), `${c.id}: the plan has a hand but nothing in it`);
  if (h.plan === 'one' || h.plan === 'shaft') {
    ok(!!h.grip && !!h.at, `${c.id}: a one-hand hold needs its grip point and its place written on the card`);
    if (h.shape === 'shaft' || h.shape === 'rope' || h.shape === 'handle' || h.shape === 'pen') ok((h.d ?? 14) <= 36, `${c.id}: the gripped part is ${h.d} units thick; a hand closes on 36 at most`);
  }
  // a long thing held upright must not go through the ground; a small thing must be held clear of the body
  if ((h.plan === 'shaft' || h.plan === 'one') && h.grip && h.at && !(h.tilt)) { const {H} = propSize(c.id), low = h.at[1] + h.grip[1] * H; ok(low <= 6, `${c.id}: held like this its lower end is ${Math.round(low)} units under the ground`); }
  if ((h.plan === 'one' || h.plan === 'palm') && h.at && c.small && !['handle', 'rope', 'sheet'].includes(h.shape) && (h.grip?.[1] ?? 0) < 0.9 && !h.tilt)
    ok(Math.abs(h.at[0]) >= 150, `${c.id}: a small thing held at x ${h.at[0]} is in front of the body, where a mantle or a beard hides it; hold it out at 150 or more`);
  if (h.plan === 'palm') { const {W} = propSize(c.id); ok(W <= HAND * 1.35, `${c.id}: ${W} units wide is too big to rest on one palm (a hand is ${HAND} long)`); }
  if (h.plan === 'two') ok(Math.max(c.size.w, c.size.h) >= 20 || c.id === 'helmet', `${c.id}: small enough for one hand but planned for two`, true);
  // the elbow must stay outside the torso and below the shoulder
  for (const sd of ['l', 'r'] as const) {
    const H = k.plan.hands[sd], s = sd === 'l' ? -1 : 1, E = rigArm(H, s).E;
    ok(E[0] * s >= RIG.shX - 32, `${c.id}: the ${sd} elbow folds in over the body (x ${Math.round(E[0])})`);
    ok(E[1] >= RIG.shY - 6, `${c.id}: the ${sd} elbow is above the shoulder`);
  }
}
ok(carried >= 40, `only ${carried} objects have a held version; forty or more are wanted`);

/* ---- 5. the scatter rule */
const ROOMS: Room[] = [
  {x0: -2, x1: 2, z0: -2.2, z1: 1.4, door: {wall: 'right', from: 2.6, to: 3.5}},
  {x0: -3, x1: 3.4, z0: -4, z1: 1},
  {x0: -1.6, x1: 1.6, z0: -1.5, z1: 1.2},
];
const one = arg('--place') as PlaceKit | undefined;
const perPlace: string[] = [];
for (const place of Object.keys(SCATTER_RECIPES) as PlaceKit[]) {
  const R = SCATTER_RECIPES[place];
  const layouts = new Set<string>();
  let nMin = 1e9, nMax = 0;
  for (let ri = 0; ri < ROOMS.length; ri++) for (let seed = 1; seed <= 12; seed++) {
    const room = ROOMS[ri], a = scatterRoom(place, seed, room), b = scatterRoom(place, seed, room), tag = `${place} seed ${seed} room ${ri}`;
    ok(JSON.stringify(a) === JSON.stringify(b), `${tag}: two runs differ (it must be the same every time)`);
    layouts.add(JSON.stringify(a.map((i) => [i.id, Math.round(i.x * 4), Math.round(i.z * 4)])));
    nMin = Math.min(nMin, a.length); nMax = Math.max(nMax, a.length);
    if (ri === 0) ok(a.length >= R.total[0] && a.length <= R.total[1], `${tag}: ${a.length} things; this place holds ${R.total[0]}-${R.total[1]}`);
    ok(a.length >= 3, `${tag}: only ${a.length} things were placed`);
    const wx = room.x1 - room.x0, wz = room.z1 - room.z0;
    const keep = room.keep ?? {x0: room.x0 + wx * 0.22, x1: room.x1 - wx * 0.22, z0: room.z0 + wz * 0.26, z1: room.z1 - wz * 0.14};
    const floor = a.filter((i) => i.on === 'floor');
    // things on pegs and in niches hang side by side: two on one wall never cover each other
    const hung = a.filter((i) => i.on === 'peg' || i.on === 'niche');
    for (let m = 0; m < hung.length; m++) for (let n = m + 1; n < hung.length; n++) { const p = hung[m], q = hung[n]; if (p.wall !== q.wall) continue;
      const along = (i: typeof p) => (i.wall === 'back' ? i.x : i.z), wp = propSize(p.id).W / 400, wq = propSize(q.id).W / 400, hp = propSize(p.id).H / 400, hq = propSize(q.id).H / 400;
      const overX = Math.min(along(p) + wp / 2, along(q) + wq / 2) - Math.max(along(p) - wp / 2, along(q) - wq / 2), overY = Math.min(p.y + hp, q.y + hq) - Math.max(p.y, q.y);
      ok(!(overX > Math.min(wp, wq) * 0.3 && overY > 0.02), `${tag}: ${p.id} and ${q.id} hang on top of each other on the ${p.wall} wall`); }
    for (const i of a) {
      ok(!!PROP_BY_ID[i.id], `${tag}: "${i.id}" is not in the kit`);
      ok(i.x >= room.x0 - 0.01 && i.x <= room.x1 + 0.01 && i.z >= room.z0 - 0.01 && i.z <= room.z1 + 0.01, `${tag}: ${i.id} is outside the room (${i.x}, ${i.z})`);
      if (i.on === 'peg' || i.on === 'niche') ok(i.y >= 0.7 && i.y <= 1.6, `${tag}: ${i.id} hangs at ${i.y} m (a peg or niche is between 0.7 and 1.6)`);
      if (i.on === 'floor' && !i.centre) ok(!(i.x > keep.x0 && i.x < keep.x1 && i.z > keep.z0 && i.z < keep.z1), `${tag}: ${i.id} stands in the part of the floor kept clear for the people`);
      if (i.lit) ok(['lamp', 'lampstandVillage', 'lampstandBronze', 'lantern', 'torch', 'menorah'].includes(i.id), `${tag}: ${i.id} is marked as burning`);
      if (i.lit && i.id === 'torch') ok(i.on === 'peg', `${tag}: a burning torch is left ${i.on === 'floor' ? 'on the floor' : i.on}; it belongs in a wall bracket`);
      if (room.door && i.on === 'floor' && i.wall === room.door.wall) { const along = i.z - room.z0; ok(!(along > room.door.from + 0.05 && along < room.door.to - 0.05), `${tag}: ${i.id} blocks the door`, true); }
    }
    for (let x = 0; x < floor.length; x++) for (let y = 0; y < x; y++) {
      const A = floor[x], B = floor[y], d = Math.hypot(A.x - B.x, A.z - B.z), need = (footprint(A.id) + footprint(B.id)) * 0.8;
      ok(d >= need, `${tag}: ${A.id} and ${B.id} stand in each other (${d.toFixed(2)} m apart, they need ${need.toFixed(2)})`, ri !== 0);
    }
    const edge = floor.filter((i) => !i.centre), near = edge.filter((i) => Math.min(i.x - room.x0, room.x1 - i.x, i.z - room.z0) <= 0.85).length;
    ok(edge.length === 0 || near / edge.length >= 0.75, `${tag}: only ${near} of ${edge.length} things on the floor are near a wall`);
    // never a neat row: three of the same thing side by side must not all stand the same way
    const byJob: Record<string, typeof a> = {};
    for (const i of floor) (byJob[`${i.job}|${i.id}|${i.wall}`] ??= []).push(i);
    // (turned over does not count: a shield or a jar looks the same turned over; the SPACING must be uneven or one must lean)
    for (const [key, g] of Object.entries(byJob)) if (g.length >= 3) { const al = g.map((i) => (i.wall === 'left' || i.wall === 'right' ? i.z : i.x)).sort((p, q) => p - q), gaps = al.slice(1).map((v, k) => v - al[k]);
      ok(new Set(g.map((i) => i.lean)).size > 1 || Math.max(...gaps) > Math.min(...gaps) * 1.5 + 0.02, `${tag}: ${g.length} x ${key.split('|')[1]} stand in a neat evenly spaced row`); }
    for (const i of a.filter((x) => x.on === 'top')) ok(a.some((b2) => b2.on === 'floor' && Math.hypot(b2.x - i.x, b2.z - i.z) < 0.6), `${tag}: ${i.id} sits on top of nothing`);
    if (one === place && String(seed) === (arg('--seed') ?? '1') && ri === 0) for (const i of a) console.log(`  ${i.job.padEnd(18)} ${i.id.padEnd(16)} x ${String(i.x).padStart(6)}  z ${String(i.z).padStart(6)}  y ${String(i.y).padStart(5)}  ${i.on.padEnd(5)} ${i.wall.padEnd(5)} lean ${i.lean}${i.lit ? '  lit' : ''}`);
  }
  ok(layouts.size >= 8, `${place}: only ${layouts.size} different layouts from 36 tries (it should vary with the seed and the room)`);
  perPlace.push(`${place.padEnd(13)} ${String(nMin).padStart(2)}-${String(nMax).padEnd(2)} things, ${layouts.size} different layouts of 36`);
}

console.log(`PROP KIT: ${PROP_CARDS.length} objects in ${PROP_GROUPS.length} groups, ${carried} with a held version, ${Object.keys(SCATTER_RECIPES).length} places`);
for (const g of PROP_GROUPS) console.log(`  ${g.name.padEnd(28)} ${PROP_CARDS.filter((c) => c.group === g.id).length}`);
console.log('scatter rule:'); for (const l of perPlace) console.log(`  ${l}`);
const seen = new Set<string>(); for (const l of out) { if (!seen.has(l)) { seen.add(l); if (seen.size <= 60) console.log(l); } }
if (seen.size > 60) console.log(`  ... and ${seen.size - 60} more`);
console.log(`\nRESULT: ${fails ? 'FAIL' : 'PASS'} - ${checks} checks, ${fails} failed, ${warns} warnings`);
process.exit(fails ? 1 : 0);
