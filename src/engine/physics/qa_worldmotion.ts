/* Self-test of WorldMotion.ts (stage 6, 2026-12-26):  npx tsx src/engine/physics/qa_worldmotion.ts
   Numbers only: it proves the functions keep the laws they claim (period from length, a gap of zero at the touch, litres
   in = level up, tongues that travel up). It cannot tell whether the drawing LOOKS like fire or water: look at the clips. */
import {fillAt, firePeriod, fireTongues, lampFlameAt, pourAt, setDownAt, setDownTime, smokeAt, swingAt, swingPeriod} from './WorldMotion';

let fails = 0, checks = 0;
const ok = (cond: boolean, what: string) => { checks++; if (!cond) { fails++; console.log(`  FAIL  ${what}`); } };
const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= tol;

/* 1. swing: the period comes from the length (25 cm 1.00 s, 50 cm 1.42 s, 1 m 2.01 s, 2 m 2.84 s) and never changes */
for (const [L, T] of [[100, 1.003], [200, 1.419], [400, 2.006], [800, 2.837]] as const) ok(near(swingPeriod(L), T, 0.01), `swing: ${L} units long should take ${T} s, got ${swingPeriod(L).toFixed(3)}`);
{
  const o = {length: 200, from: 30, swings: 6};
  const zero: number[] = [];
  for (let i = 1; i < 2400; i++) { const a = swingAt((i - 1) / 240, o).angle, b = swingAt(i / 240, o).angle; if (a > 0 && b <= 0) zero.push(i / 240); }
  ok(zero.length >= 5, `swing: it should cross the middle many times in 10 s (${zero.length})`);
  const gaps = zero.slice(1).map((z, i) => z - zero[i]);
  ok(gaps.every((g) => near(g, swingPeriod(200), 0.02)), `swing: every swing takes the same time (${gaps.map((g) => g.toFixed(2)).join(' ')})`);
  ok(swingAt(0, o).angle === 30 && swingAt(-1, o).angle === 30, 'swing: held at the start angle until it is let go');
  let last = 31, shrinking = true;
  for (let n = 0; n < 8; n++) { const a = swingAt(n * swingPeriod(200), o).amp; if (a >= last) shrinking = false; last = a; }
  ok(shrinking, 'swing: each swing is narrower than the one before');
  ok(near(swingAt(6 * swingPeriod(200), o).amp, 3, 0.05), 'swing: after `swings` swings it is a tenth as wide');
  ok(swingAt(60, o).still && Math.abs(swingAt(60, o).angle) < 0.4, 'swing: it comes to rest hanging straight down');
  const p = swingAt(0.3, o); ok(near(Math.hypot(p.x, p.y), 200, 0.01), 'swing: the cord keeps its length');
  ok(near(swingAt(60, {...o, rest: 8}).angle, 8, 0.4), 'swing: `rest` is where it hangs at the end');
}

/* 2. set down */
{
  ok(setDownTime(0.3, 60) < setDownTime(14, 60), 'set down: a full water jar takes longer than a cup');
  ok(setDownTime(4, 40) < setDownTime(4, 240), 'set down: a longer way takes longer');
  for (const mass of [0.3, 4, 14]) {
    const o = {from: [0, -80] as [number, number], to: [0, 0] as [number, number], mass, round: true};
    const T = setDownAt(0, o).tTouch;
    let mono = true, prev = 1e9, vEnd = 0, vMid = 0;
    for (let i = 0; i <= 60; i++) { const g = setDownAt((T * i) / 60, o).gap; if (g > prev + 1e-6) mono = false; if (i === 30) vMid = prev - g; if (i === 59) vEnd = prev - g; prev = g; }
    ok(mono, `set down (${mass} kg): the gap only ever closes`);
    ok(vEnd < vMid * 0.6, `set down (${mass} kg): it is slower at the end than in the middle (${vEnd.toFixed(2)} vs ${vMid.toFixed(2)} units a step)`);
    ok(setDownAt(T, o).gap === 0 && setDownAt(T + 0.5, o).gap === 0 && setDownAt(T, o).touched, `set down (${mass} kg): the gap is exactly zero from the touch on`);
    ok(setDownAt(T, o).shadow === 1 && setDownAt(T, o).shadowW === 1, `set down (${mass} kg): the shadow is tight and dark at the touch`);
    ok(setDownAt(0, o).shadow < 0.4 && setDownAt(0, o).shadowW > 1.3, `set down (${mass} kg): the shadow is wide and faint while it is in the air`);
    ok(setDownAt(T, o).thud === 1 && setDownAt(T + 0.2, o).thud === 0, `set down (${mass} kg): one thud, at the touch`);
    ok(Math.abs(setDownAt(T + 0.08, o).rock) > 0.05 && setDownAt(T + 5, o).rock === 0 && setDownAt(T + 5, o).still, `set down (${mass} kg): a round pot rocks and then is still`);
    ok(setDownAt(T - 0.05, o).rock === 0, `set down (${mass} kg): no rocking before it lands`);
  }
  const flat = {from: [-40, -60] as [number, number], to: [0, 0] as [number, number], mass: 2};
  ok(setDownAt(5, flat).rock === 0 && setDownAt(5, flat).x === 0 && setDownAt(5, flat).y === 0, 'set down: a flat thing does not rock and ends exactly on its place');
  ok(Math.abs(setDownAt(0.9 * setDownAt(0, {...flat, round: true}).tTouch, {...flat, round: true}).rock) === 0, 'set down: nothing rocks in the air');
}

/* 3. pour */
{
  const o = {lip: [0, 0] as [number, number], toY: 200, t0: 1, t1: 2.5, speed: 220, angle: 30, seed: 3};
  const a = pourAt(0.9, o); ok(a.pts.length === 0 && a.drops.length === 0 && a.gone, 'pour: nothing before it starts');
  const fall = pourAt(1.5, o).fallT;
  ok(fall > 0.2 && fall < 0.36, `pour: half a metre under a tipped jug takes about a quarter of a second (${fall.toFixed(3)})`);
  const head = pourAt(1 + fall * 0.5, o);
  ok(head.pts.length > 0 && Math.max(...head.pts.map((p) => p[1])) < 200 - 20 && !head.landing, 'pour: the head is on its way down and has not landed');
  ok(head.drops.length >= 1 && head.drops.every((d) => d.y > Math.max(...head.pts.map((p) => p[1])) - 1), 'pour: a few drops lead the head');
  const mid = pourAt(1.8, o);
  ok(mid.landing && mid.running && near(mid.pts[0][0], 0, 0.01) && near(mid.pts[0][1], 0, 0.01), 'pour: in the middle it runs from the lip and it is landing');
  ok(mid.w[mid.w.length - 1] < mid.w[0], `pour: it is thinner lower down (${mid.w[0].toFixed(1)} to ${mid.w[mid.w.length - 1].toFixed(1)})`);
  ok(mid.pts.every((p, i) => i === 0 || p[1] > mid.pts[i - 1][1]), 'pour: it only ever goes down');
  const tail = pourAt(2.5 + fall * 0.5, o);
  ok(tail.pts.length > 0 && tail.pts[0][1] > 20 && !tail.running && tail.landing, 'pour: after it stops the top of the stream has left the lip and the rest still lands');
  ok(tail.drops.length >= 1, 'pour: drops follow the tail');
  ok(pourAt(2.5 + fall + 0.01, o).gone && pourAt(2.5 + fall + 0.01, o).pts.length === 0, 'pour: one fall-time after it stops nothing is left');
  ok(near(pourAt(1.8, o).tLand, 1 + fall, 1e-9) && near(pourAt(1.8, o).tDry, 2.5 + fall, 1e-9), 'pour: the landing times are the start and stop plus the fall');
  const long = pourAt(3, {...o, toY: 900, t1: 9});
  ok(long.drops.length >= 3 && long.pts[long.pts.length - 1][1] < 880, `pour: a long thin fall breaks into beads before it lands (${long.drops.length} beads)`);
  ok(JSON.stringify(pourAt(1.37, o)) === JSON.stringify(pourAt(1.37, o)), 'pour: the same picture every time');
  ok(pourAt(1.6, {...o, dir: -1}).landX < 0 && pourAt(1.6, o).landX > 0, 'pour: `dir` turns it round');
}

/* 4. fill */
{
  // a stone jar 17 cm inside radius: 0.8 l/s lifts the level 0.88 cm a second
  const o = {t0: 0, t1: 10, flow: 0.8, radius: 17};
  ok(near(fillAt(1, o).rate, 0.881, 0.005), `fill: 0.8 litres a second in a jar 34 cm across is ${fillAt(1, o).rate.toFixed(3)} cm a second`);
  ok(near(fillAt(5, o).litres, 4, 1e-9) && near(fillAt(5, o).level, 5 * fillAt(1, o).rate, 1e-9), 'fill: litres in = level up');
  ok(fillAt(50, o).level === fillAt(10, o).level && !fillAt(50, o).rising, 'fill: the level stops when the pour stops');
  ok(fillAt(0.2, {...o, delay: 0.3}).level === 0 && fillAt(0.5, {...o, delay: 0.3}).level > 0, 'fill: the level starts when the stream arrives');
  const b = fillAt(9, {...o, level0: 60, brim: 64}); ok(b.level === 64 && b.full && !b.rising, 'fill: it stops at the brim (John 2:7)');
  ok(fillAt(3, {...o, radius: 4}).level > fillAt(3, o).level * 10, 'fill: a cup fills far faster than a jar under the same stream');
}

/* 5. fire */
{
  ok(near(firePeriod(40), 0.211, 0.01) && near(firePeriod(560), 0.789, 0.01), `fire: a torch puffs about 5 times a second, a furnace mouth a little over once (${firePeriod(40).toFixed(2)} s, ${firePeriod(560).toFixed(2)} s)`);
  const o = {w: 240, h: 300, n: 4, seed: 5, hold: 1};
  // the tip of each tongue's broken-off piece only ever goes UP during its life, and a new one is born lower
  let up = 0, down = 0, born = 0;
  for (let i = 0; i < 4; i++) {
    let prev: number | null = null;
    for (let fr = 0; fr < 240; fr++) { const l = fireTongues(fr / 30, o).tongues[i].lick; if (l && prev !== null) { if (l.y > prev + 1e-6) up++; else if (l.y < prev - 1e-6) { down++; } } if (l && prev === null) born++; prev = l ? l.y : null; }
  }
  ok(up > 100 && down === 0, `fire: every broken-off piece travels up (${up} steps up, ${down} down)`);
  ok(born >= 8, `fire: new pieces keep breaking off (${born} in 8 s)`);
  const F = fireTongues(1.234, o);
  ok(F.tongues.length === 4 && F.tongues.every((g) => g.h >= 300 * 0.5 * 0.82 * 0.4 * 0.99 && g.h <= 300 * 1.2), 'fire: no tongue ever shrinks to nothing or shoots past the fire\'s height');
  const xs0 = fireTongues(0.1, o).tongues.map((g) => g.x), xs1 = fireTongues(3.7, o).tongues.map((g) => g.x);
  ok(xs0.every((x, i) => x === xs1[i]), 'fire: the foot of every tongue stays where it is');
  const P = fireTongues(0, o).tongues.map((_, i) => { let c = 0, prev = fireTongues(0, o).tongues[i].u; for (let fr = 1; fr < 600; fr++) { const u = fireTongues(fr / 30, o).tongues[i].u; if (u < prev) c++; prev = u; } return c; });
  ok(new Set(P).size >= 3, `fire: neighbours do not beat together (${P.join(', ')} births in 20 s)`);
  // "on threes": the drawing changes only every third frame
  let changes = 0; for (let fr = 1; fr < 90; fr++) if (JSON.stringify(fireTongues(fr / 30, {...o, hold: 3})) !== JSON.stringify(fireTongues((fr - 1) / 30, {...o, hold: 3}))) changes++;
  ok(changes >= 28 && changes <= 30, `fire: with hold 3 there is a new drawing every third frame (${changes} changes in 89 steps)`);
  ok(JSON.stringify(fireTongues(2.2, o)) === JSON.stringify(fireTongues(2.2, o)), 'fire: the same picture every time');
  // a lamp flame: nearly still
  let lo = 9, hi = 0, lean = 0; for (let fr = 0; fr < 300; fr++) { const L = lampFlameAt(fr / 30, {seed: 2}); lo = Math.min(lo, L.h); hi = Math.max(hi, L.h); lean = Math.max(lean, Math.abs(L.lean)); }
  ok(hi - lo < 0.08 && lean < 4, `lamp flame: in still air it changes height by under 8 % and leans under 4 degrees (${((hi - lo) * 100).toFixed(1)} %, ${lean.toFixed(1)} deg)`);
  let lean2 = 0; for (let fr = 0; fr < 300; fr++) lean2 = Math.max(lean2, Math.abs(lampFlameAt(fr / 30, {seed: 2, draft: 1}).lean));
  ok(lean2 > 10, `lamp flame: a draught bends it (${lean2.toFixed(1)} deg)`);
}

/* 6. smoke */
{
  const S = smokeAt(6, {rise: 320, wind: 60, w0: 40, seed: 2});
  ok(S.length >= 12, `smoke: there are always puffs in the air (${S.length})`);
  const byAge = [...S].sort((a, b) => a.age - b.age);
  ok(byAge.every((p, i) => i === 0 || p.y <= byAge[i - 1].y + 1e-6), 'smoke: an older puff is higher');
  ok(byAge[byAge.length - 1].r > byAge[0].r * 1.6, 'smoke: it widens as it rises');
  ok(byAge[byAge.length - 1].o < 0.12, 'smoke: it has thinned away at the top');
  const young = byAge.filter((p) => p.age < 0.6), old = byAge.filter((p) => p.age > 2.4);
  const sp = (a: {y: number; age: number}[]) => Math.abs(a[a.length - 1].y - a[0].y) / Math.max(1e-6, a[a.length - 1].age - a[0].age);
  ok(young.length > 1 && old.length > 1 && sp(old) < sp(young) * 0.5, `smoke: it rises fast at first and slows (${sp(young).toFixed(0)} then ${sp(old).toFixed(0)} units a second)`);
  const mean = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length;
  ok(mean(old.map((p) => p.x)) > mean(young.map((p) => p.x)) + 40, 'smoke: it goes with the wind');
  ok(JSON.stringify(smokeAt(3.3, {seed: 4})) === JSON.stringify(smokeAt(3.3, {seed: 4})), 'smoke: the same picture every time');
}

/* the checker's cases (2026-12-26): bad input gives a number, never NaN, never an endless loop */
{
  const fine = (v: unknown): boolean => (typeof v === 'number' ? Number.isFinite(v) : v && typeof v === 'object' ? Object.values(v).every(fine) : true);
  const T = [-5, 0, 1, 1e9, NaN, Infinity, -Infinity];
  const all = (f: (t: number) => unknown) => T.every((t) => fine(f(t)));
  ok(all((t) => swingAt(t, {length: 0, from: -20})) && all((t) => swingAt(t, {length: -100, from: -20})) && all((t) => swingAt(t, {length: NaN, from: -20, swings: 0})), 'bad input: a cord of length 0, below 0 or no number');
  ok(all((t) => setDownAt(t, {from: [0, -100], to: [0, 0], mass: -3})) && all((t) => setDownAt(t, {from: [0, 0], to: [0, 0], mass: 0, round: true})), 'bad input: a weight below 0, no way to go');
  ok(all((t) => pourAt(t, {lip: [0, 0], toY: -50, t0: 0, t1: 2, speed: 0})) && all((t) => pourAt(t, {lip: [0, 0], toY: 300, t0: 2, t1: 1})), 'bad input: a pour that lands above its lip, one that stops before it starts');
  ok(all((t) => fillAt(t, {t0: 0, t1: 4, flow: 0.5, radius: 0})), 'bad input: a vessel of radius 0');
  ok(all((t) => fireTongues(t, {w: 0, h: 0, n: Infinity})) && all((t) => lampFlameAt(t)), 'bad input: a fire of size 0 with endless tongues');
  ok(all((t) => smokeAt(t)) && all((t) => smokeAt(t, {rate: 0, life: Infinity})), 'bad input: smoke at an endless time ends');
}

console.log(fails === 0 ? `WORLD MOTION: PASS - ${checks} checks, 0 failed` : `WORLD MOTION: FAIL - ${fails} of ${checks} checks failed`);
process.exit(fails === 0 ? 0 : 1);
