/* Numeric self-test of TrueMotion.ts at its edges (review of stage 3, 2026-12-25). Run:  npx tsx src/engine/physics/qa_truemotion.ts
   No NaN, no jump on the first or last frame, gravity as it is. Exit code 1 on any FAIL. */
import {bodyMoveAt, dropAt, DROP_MATS, heavyAt, jetAt, kneelFramesFor, physicsTime, tossAt, type DropMat} from './TrueMotion';

let fails = 0, n = 0;
const ok = (name: string, pass: boolean, info = '') => { n++; if (!pass) fails++; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${info ? `  (${info})` : ''}`); };
const T = Array.from({length: 361}, (_, i) => (i - 30) / 30);              // from one second before to eleven after
const fine = (o: object): boolean => Object.values(o).every((v) => (typeof v === 'number' ? Number.isFinite(v) : Array.isArray(v) ? v.flat(3).every((q) => Number.isFinite(q)) : true));
const step = (f: (t: number) => number) => Math.max(...T.slice(1).map((t, i) => Math.abs(f(t) - f(T[i]))));

for (const mat of Object.keys(DROP_MATS) as DropMat[]) for (const h of [0, 4, 400, 2000]) {
  const o = {from: [0, 0] as [number, number], floorY: h, mat, spin: 300, rot0: 20, vx: 80, half: 60, rest: 0};
  ok(`drop ${mat} from ${h}: numbers, never through the floor`, T.every((t) => { const d = dropAt(t, o); return fine(d) && d.y <= h + 1e-6; }));
}
ok('drop: nothing moves before it is let go', [-1, -0.1, 0].every((t) => { const d = dropAt(t, {from: [5, 7], floorY: 400, vx: 90, vy: -50, spin: 200, rot0: 12}); return d.x === 5 && d.y === 7 && d.rot === 12; }));
ok('drop: 1 m takes 13.5 frames', Math.abs(dropAt(0, {from: [0, 0], floorY: 400}).hits[0] * 30 - 13.5) < 0.1 && Math.abs(physicsTime(400) - 13.5) < 0.1);
for (const [name, o] of [['a throw', {from: [0, 0], to: [500, 100]}], ['the same place, no arc', {from: [0, 0], to: [0, 0], apex: 0}], ['a negative arc', {from: [0, 0], to: [300, 0], apex: -50}]] as [string, Parameters<typeof tossAt>[1]][])
  ok(`toss, ${name}: numbers, starts and lands on its places`, T.every((t) => fine(tossAt(t, o))) && Math.hypot(tossAt(0, o).x - o.from[0], tossAt(0, o).y - o.from[1]) < 1e-6 && Math.hypot(tossAt(20, o).x - o.to[0], tossAt(20, o).y - o.to[1]) < 1e-6);
for (const how of ['roll', 'drag'] as const) for (const dist of [0, 5, -5, 460, -2000]) for (const mass of [1, 60, 1000]) {
  const o = {dist, mass, how, people: 2, radius: 100}, end = heavyAt(60, o), far = Math.max(...T.map((t) => Math.abs(heavyAt(t, o).x)));
  ok(`heavy ${how} ${dist} units, ${mass} kg: numbers, arrives, no jump`, T.every((t) => fine(heavyAt(t, o))) && Math.abs(end.x - dist) < 0.05 && far <= Math.abs(dist) * 1.05 + 1e-6 && step((t) => heavyAt(t, o).x) < 45, `rest ${end.x.toFixed(1)}`);
}
for (const kind of ['up', 'down'] as const) for (const age of [undefined, 5, 95]) for (const startled of [false, true]) {
  const o = {travel: 168, kind, age, startled};
  ok(`body ${kind}${startled ? ' startled' : ''}, age ${age ?? '-'}: starts at 0, ends at its place`, T.every((t) => fine(bodyMoveAt(t, o))) && bodyMoveAt(0, o).dy === 0 && Math.abs(bodyMoveAt(10, o).dy - 168) < 1e-6);
}
ok('jet: numbers at no speed, straight down, and to a place above', [0, 300].every((speed) => [0, 90].every((angle) => [700, -100].every((toY) => fine(jetAt({from: [0, 0], speed, angle, toY}))))));
ok('kneel frames by age', [undefined, 5, 30, 60, 80].map((a) => kneelFramesFor(a)).join() === '24,18,24,31,40');
console.log(fails ? `\n${fails} FAIL of ${n}` : `\nALL PASS: ${n} cases`);
process.exit(fails ? 1 : 0);
