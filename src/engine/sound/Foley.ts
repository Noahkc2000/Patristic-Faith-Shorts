/* AUTOMATIC FOLEY (Ultra T30, 2026-12-20, opt-in): the sound of every visible action, read from the SAME data the picture
   is drawn from. Nothing here is typed in by hand as a time: a footstep is heard when the planned foot lands, a jar is
   heard when the physics bake says it hit, a hand is heard when the touch plan says it closed on the thing.

     const steps  = stepsFromRoute(route);                  // a person's planned walk  -> people[].steps
     const hoofs  = hoofsFromQuad(quadRoute);               // an animal's planned walk -> animals[].steps
     const hands  = actionsFromTouch(giveJar, {t0, thing: 'clay'});     // grasp, load, set-down, release
     const hits   = actionsFromBake(jarDropBake, {t0});     // every hit and break of a baked physics scene
     const water  = actionsFromPour(src, {t0, t1, into: 'water'});
     const cloth  = clothFromMotion((t) => [x(t), y(t)], t0, t1);       // a robe is heard when the body starts, stops or turns
     const scene: SoundSceneInput = {..., people: [{id, at, steps}], actions: foleyActions([hands, hits, water, cloth], {hookEnd})};

   `foleyActions` applies the channel's rules: nothing before the end of the hook sentence, the same sound never twice
   inside 0.12 s, at most `perSec` action sounds a second (the loudest are kept), no slot from the deny list (deep
   thuds and sub hits are never used on the Christian channel), and the level of an impact follows how hard it really
   hit. planSound() then does what it always does: distance, pan, the place's reverb, ducking under the voice.

   Pure functions of their inputs (no Math.random, no clock). Self-test: npx tsx tools/qa_foley.ts */
import {routeAt, type Route} from '../motion/Locomotion';
import {quadAt, type QuadRoute, type LegId} from '../animals/Quad';
import type {Touch} from '../contact/Touch';
import type {Bake, Mat} from '../physics/Bake';
import type {P2, Surface, SoundSceneInput} from './planSound';

export type FoleyAction = NonNullable<SoundSceneInput['actions']>[number] & {/** what made it, in plain words (for the report) */ why?: string};
const SAMPLE = 60;      // times a second the picture's own data is read

/* ------------------------------------------------ 1. feet ------------------------------------------------ */
/** Heel-strike times (seconds, on the route's own clock) of a planned walk: the moment each foot goes from the air to
 *  its footprint. A foot that only shifts weight (never leaves the ground) makes no sound. */
export function stepsFromRoute(route: Route, o: {from?: number; to?: number} = {}): number[] {
  const a = o.from ?? route.t0, b = o.to ?? route.tEnd + 0.5, out: number[] = [];
  let pl = routeAt(route, a).l.planted, pr = routeAt(route, a).r.planted;
  for (let i = 1; i <= Math.ceil((b - a) * SAMPLE); i++) {
    const t = a + i / SAMPLE, f = routeAt(route, t);
    if (f.l.planted && !pl) out.push(+t.toFixed(3));
    if (f.r.planted && !pr) out.push(+t.toFixed(3));
    pl = f.l.planted; pr = f.r.planted;
  }
  return out;
}
/** The ground a planned walker is on at time t, for the step sound: stairs are stone; rough ground is dirt. */
export function surfaceOnRoute(route: Route, t: number, base: Surface = 'dirt'): Surface {
  const f = routeAt(route, t), kind = route.ground.feel?.(f.x, f.dir).kind ?? 'flat';
  return kind === 'stairsUp' || kind === 'stairsDown' ? 'stone' : kind === 'rough' ? 'dirt' : base;
}
/** Hoof-fall times of a planned four-legged walk (all four feet; a walk is four beats, a trot two pairs). */
export function hoofsFromQuad(route: QuadRoute, o: {from?: number; to?: number} = {}): number[] {
  const a = o.from ?? route.t0, b = o.to ?? route.tEnd + 0.5, out: number[] = [];
  const legs: LegId[] = ['LH', 'LF', 'RH', 'RF'];
  let prev = legs.map((l) => quadAt(route, a).feet[l].planted);
  for (let i = 1; i <= Math.ceil((b - a) * SAMPLE); i++) {
    const t = a + i / SAMPLE, f = quadAt(route, t);
    legs.forEach((l, k) => { const p = f.feet[l].planted; if (p && !prev[k]) out.push(+t.toFixed(3)); prev[k] = p; });
  }
  return out.sort((x, y) => x - y);
}

/* ------------------------------------------------ 2. hands on things ------------------------------------------------ */
/** What a hand sounds like on a thing, by what the thing is made of. `null` = silent (skin on skin, bread). */
export const HAND_SLOT: Record<string, string | null> = {
  clay: 'pottery.clink', wood: 'wood.knock', stone: 'stone.scrape', rope: 'rope.creak', metal: 'metal.armour', scroll: 'paper.scroll', cloth: 'cloth.move', net: 'rope.creak',
  door: 'door.wood', water: 'water.slap', person: 'cloth.move', bread: null, skin: null,
};
/** Sounds of a planned touch (src/engine/contact/Touch.ts): the moment a hand closes on the thing (quiet), the moment the
 *  weight moves over ("load": a creak or a knock), sustained work (a rope, a stone: one sound every `workEvery` s), and
 *  the set-down or release. Times are scene seconds (`t0` = when the touch starts in the scene). */
export function actionsFromTouch(touch: Touch, o: {t0?: number; thing?: keyof typeof HAND_SLOT; at?: P2; workEvery?: number; id?: string} = {}): FoleyAction[] {
  const t0 = o.t0 ?? 0, thing = o.thing ?? 'wood', slot = HAND_SLOT[thing] ?? null, id = o.id ?? touch.id, out: FoleyAction[] = [];
  let held = new Map<string, boolean>(), phase = touch.at(0).phase, lastWork = -9;
  const N = Math.ceil(touch.dur * SAMPLE);
  for (let i = 0; i <= N; i++) {
    const t = i / SAMPLE, s = touch.at(t);
    for (const m of s.marks) {
      const k = `${m.who}.${m.side}.${m.name}`, was = held.get(k) ?? false;
      if (m.held && !was && slot) out.push({t: +(t0 + t).toFixed(3), slot: thing === 'person' ? 'cloth.move' : slot, at: o.at, db: -6, id: `${id}:grasp`, why: `${m.who}'s hand closes on the ${thing}`});
      if (!m.held && was && slot && s.phase !== 'before') out.push({t: +(t0 + t).toFixed(3), slot: 'cloth.move', at: o.at, db: -8, id: `${id}:release`, why: `${m.who}'s hand lets go`});
      held.set(k, m.held);
    }
    if (s.phase !== phase) {
      if (s.phase === 'load' && slot) out.push({t: +(t0 + t).toFixed(3), slot, at: o.at, db: -2, id: `${id}:load`, why: `the weight of the ${thing} moves over`});
      if (s.phase === 'after' && phase === 'release' && slot && (thing === 'clay' || thing === 'wood' || thing === 'stone' || thing === 'metal')) out.push({t: +(t0 + t).toFixed(3), slot, at: o.at, db: -4, id: `${id}:setdown`, why: `the ${thing} is set down`});
      phase = s.phase;
    }
    if (s.phase === 'work' && slot && o.workEvery && t - lastWork >= o.workEvery) { out.push({t: +(t0 + t).toFixed(3), slot, at: o.at, db: -3, id: `${id}:work`, why: `working the ${thing}`}); lastWork = t; }
  }
  return out;
}

/* ------------------------------------------------ 3. things that hit and break ------------------------------------------------ */
const HIT_SLOT: Record<Mat, string | null> = {clay: 'pottery.clink', wood: 'wood.knock', stone: 'stone.scrape', metal: 'metal.armour', bread: null, cloth: 'cloth.move', ground: null, hand: null};
/** Sounds of a baked physics scene: one for every real contact faster than `minV` (metres a second: the bake's own unit),
 *  louder the harder it hit, and a break sound on the frame a thing broke. A small metal thing (a coin) has its own sound. The sound is the SMALLER thing's material (a jar on the ground
 *  sounds like clay, not like ground). Contacts closer than `minGap` seconds on the same pair are one sound (a rattle). */
export function actionsFromBake(bake: Bake, o: {t0?: number; minV?: number; minGap?: number; at?: P2; id?: string; refV?: number} = {}): FoleyAction[] {
  const t0 = o.t0 ?? 0, minV = o.minV ?? 0.8, gap = o.minGap ?? 0.14, refV = o.refV ?? 4, id = o.id ?? bake.name;
  const mat = new Map(bake.bodies.map((b) => [b.id, b.mat] as const)), mass = new Map(bake.bodies.map((b) => [b.id, b.mass] as const));
  const out: FoleyAction[] = [], last = new Map<string, number>();
  for (const e of [...bake.events].sort((a, b) => a.f - b.f)) {
    const t = e.f / bake.fps;
    if (e.kind === 'break') { out.push({t: +(t0 + t).toFixed(3), slot: 'pottery.break', at: o.at, db: 0, id: `${id}:break`, why: `${e.a} breaks`}); continue; }
    if (e.v < minV) continue;
    const ma = mat.get(e.a), mb = mat.get(e.b);
    const small = (mass.get(e.a) ?? 1e9) <= (mass.get(e.b) ?? 1e9) ? ma : mb, other = small === ma ? mb : ma;
    const sid = small === ma ? e.a : e.b;
    const slot = small === 'metal' && (mass.get(sid) ?? 1) < 0.2 ? 'metal.coin' : (small && HIT_SLOT[small]) ?? (other && HIT_SLOT[other]) ?? null;
    if (!slot) continue;
    const key = [e.a, e.b].sort().join('|'), prev = last.get(key) ?? -9;
    if (t - prev < gap) continue;
    last.set(key, t);
    // 6 dB quieter for every halving of the hit speed, never above the reference level, never under -18
    const db = Math.max(-18, Math.min(0, 20 * Math.log10(Math.max(0.05, e.v) / refV)));
    out.push({t: +(t0 + t).toFixed(3), slot, at: o.at, db: +db.toFixed(1), id: `${id}:hit`, why: `${e.a} on ${e.b} at ${e.v.toFixed(1)} m/s`});
  }
  return out;
}

/* ------------------------------------------------ 4. water, doors, cloth ------------------------------------------------ */
/** A pour: the stream is heard from the moment it LANDS (a quarter of a second after it leaves the lip), once every
 *  `every` seconds while it flows, quieter as it thins. `flow(t)` is 0..1 (the same number the picture's stream uses). */
export function actionsFromPour(flow: (t: number) => number, o: {t0?: number; from: number; to: number; into?: 'water' | 'clay' | 'ground'; at?: P2; every?: number; fallS?: number; id?: string}): FoleyAction[] {
  const every = o.every ?? 0.55, fall = o.fallS ?? 0.25, out: FoleyAction[] = [];
  let next = -1;
  for (let i = 0; i <= Math.ceil((o.to - o.from) * SAMPLE); i++) {
    const t = o.from + i / SAMPLE, f = flow(t);
    if (f > 0.08 && (next < 0 || t >= next)) {
      out.push({t: +((o.t0 ?? 0) + t + fall).toFixed(3), slot: 'water.pour', at: o.at, db: +(-6 + 6 * Math.min(1, f)).toFixed(1), id: `${o.id ?? 'pour'}:stream`, why: `water landing in ${o.into ?? 'water'} (flow ${f.toFixed(2)})`});
      next = t + every;
    }
    if (f <= 0.08) next = -1;
  }
  return out;
}
/** A wooden door: a creak while it swings, a knock when it stops against its frame or the wall. `open(t)` is 0..1. */
export function actionsFromDoor(open: (t: number) => number, o: {t0?: number; from: number; to: number; at?: P2; id?: string}): FoleyAction[] {
  const out: FoleyAction[] = [], id = o.id ?? 'door';
  let moving = false, prev = open(o.from);
  for (let i = 1; i <= Math.ceil((o.to - o.from) * SAMPLE); i++) {
    const t = o.from + i / SAMPLE, v = open(t), sp = Math.abs(v - prev) * SAMPLE;
    if (sp > 0.05 && !moving) { out.push({t: +((o.t0 ?? 0) + t).toFixed(3), slot: 'door.wood', at: o.at, db: -3, id: `${id}:creak`, why: 'the door starts to swing'}); moving = true; }
    if (sp <= 0.01 && moving) { out.push({t: +((o.t0 ?? 0) + t).toFixed(3), slot: 'wood.knock', at: o.at, db: -6, id: `${id}:stop`, why: 'the door stops'}); moving = false; }
    prev = v;
  }
  return out;
}
/** Cloth: a robe is heard when the body's speed CHANGES (a start, a stop, a turn), not while it moves evenly.
 *  `pos(t)` is the body's place in rig units (400 = 1 m). One sound for each change bigger than `minDv` (units/s). */
export function clothFromMotion(pos: (t: number) => P2, from: number, to: number, o: {t0?: number; minDv?: number; minGap?: number; at?: P2; id?: string} = {}): FoleyAction[] {
  const minDv = o.minDv ?? 140, gap = o.minGap ?? 0.5, out: FoleyAction[] = [], h = 0.1;
  const vel = (t: number): P2 => { const a = pos(t - h), b = pos(t + h); return [(b[0] - a[0]) / (2 * h), (b[1] - a[1]) / (2 * h)]; };
  let last = -9;
  for (let i = 0; i <= Math.ceil((to - from) * 30); i++) {
    const t = from + i / 30, v0 = vel(t - 0.15), v1 = vel(t + 0.15), dv = Math.hypot(v1[0] - v0[0], v1[1] - v0[1]);
    if (dv >= minDv && t - last >= gap) {
      out.push({t: +((o.t0 ?? 0) + t).toFixed(3), slot: 'cloth.move', at: o.at, db: +Math.max(-9, Math.min(0, 20 * Math.log10(dv / 500))).toFixed(1), id: `${o.id ?? 'cloth'}:move`, why: `the body's speed changes by ${Math.round(dv)} units a second`});
      last = t;
    }
  }
  return out;
}

/* ------------------------------------------------ 5. the rules ------------------------------------------------ */
/** slots that are never used on the Christian channel (owner 2026-12-12: no deep thuds, no sub hits on reveals) */
export const FOLEY_DENY = ['impact.thud', 'impact.sub', 'sub.hit', 'riser', 'boom'];
export type FoleyOpts = {
  /** seconds: the end of the hook sentence. Nothing is heard before it but the voice (owner 2026-12-14). */ hookEnd?: number;
  /** the most action sounds in any one second (default 4) */ perSec?: number;
  /** the most action sounds in any one minute of the video (none by default; 12 keeps a calm video calm). The quietest give way. */ perMin?: number;
  /** the video's length in seconds (needed with perMin) */ dur?: number;
  /** the same slot is never heard twice inside this many seconds (default 0.12) */ sameGap?: number;
  deny?: string[];
  /** the one planned exception to the hook rule: an action sound ON frame 0 (id of the action) */ frame0?: string;
};
export type FoleyResult = {actions: FoleyAction[]; dropped: {a: FoleyAction; why: string}[]; report: string[]};
/** Merge every source's sounds and apply the rules. The result goes into `SoundSceneInput.actions`. */
export function foleyActions(sources: FoleyAction[][], o: FoleyOpts = {}): FoleyResult {
  const perSec = o.perSec ?? 4, sameGap = o.sameGap ?? 0.12, deny = o.deny ?? FOLEY_DENY, hookEnd = o.hookEnd ?? 0;
  const all = sources.flat().filter((a) => Number.isFinite(a.t)).sort((a, b) => a.t - b.t), dropped: FoleyResult['dropped'] = [];
  let kept: FoleyAction[] = [];
  const lastOf = new Map<string, number>();
  for (const a of all) {
    if (deny.some((d) => a.slot.startsWith(d))) { dropped.push({a, why: 'a deep hit is never used on this channel'}); continue; }
    if (a.t < hookEnd && a.id !== o.frame0) { dropped.push({a, why: `before the end of the hook sentence (${hookEnd.toFixed(1)} s): only the voice is heard there`}); continue; }
    const prev = lastOf.get(a.slot) ?? -9;
    if (a.t - prev < sameGap) { dropped.push({a, why: `the same sound ${((a.t - prev) * 1000).toFixed(0)} ms after the last one`}); continue; }
    lastOf.set(a.slot, a.t); kept.push(a);
  }
  // no more than `perSec` in any one second: slide a window and drop the quietest
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < kept.length; i++) {
      const win = kept.filter((b) => b.t >= kept[i].t && b.t < kept[i].t + 1);
      if (win.length > perSec) {
        const q = win.reduce((m, b) => ((b.db ?? 0) < (m.db ?? 0) ? b : m), win[0]);
        dropped.push({a: q, why: `more than ${perSec} action sounds in one second: the quietest gives way`});
        kept = kept.filter((b) => b !== q); changed = true; break;
      }
    }
  }
  if (o.perMin && o.dur) {
    const most = Math.max(1, Math.round((o.perMin * o.dur) / 60));
    while (kept.length > most) {
      const q = kept.reduce((m, b) => ((b.db ?? 0) < (m.db ?? 0) ? b : m), kept[0]);
      dropped.push({a: q, why: `over the budget of ${o.perMin} action sounds a minute: the quietest gives way`});
      kept = kept.filter((b) => b !== q);
    }
  }
  const bySlot = new Map<string, number>(); kept.forEach((a) => bySlot.set(a.slot, (bySlot.get(a.slot) ?? 0) + 1));
  const report = [`automatic foley: ${kept.length} sounds kept, ${dropped.length} dropped`, ...[...bySlot].map(([s, n]) => `  ${s} x${n}`), ...dropped.slice(0, 8).map((d) => `  dropped ${d.a.id ?? d.a.slot} at ${d.a.t.toFixed(2)} s: ${d.why}`)];
  return {actions: kept, dropped, report};
}
/** Every picture event with the sound that answers it and how far apart they are (seconds). 0 = in sync. Used by the self-test. */
export const syncError = (events: number[], sounds: number[]) => events.map((e) => Math.min(...sounds.map((s) => Math.abs(s - e)), 9));
