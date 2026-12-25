/* qa_shotlife: the self-test of the life engine (src/engine/life). Run: npx tsx tools/qa_shotlife.ts
   Every line is one promise of the engine, tried on several casts. Prints "ALL PASS: n passed, 0 failed". */
import fs from 'node:fs';
import path from 'node:path';
import {BROKEN_HABITS, cardFor, checkCast, contrastOf, faceHolds, faceMoves, holyGuard, lifeCard, LIFE_PRESETS, ownLife, shotLife, soloLife, varyCard, withMood, HOLY_CARD, type PersonLife, type ShotLifeSpec, type ShotPerson} from '../src/engine/life';
import type {Turn} from '../src/engine/face/Conversation';
import type {Word} from '../src/engine/face/faceMath';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, detail = '') => { if (cond) pass++; else fail++; console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? `  — ${detail}` : ''}`); };
const WORDS = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/cana_words.json'), 'utf8')) as Word[];
const upTo = (t: number) => WORDS.filter((w) => w.start < t);
const FPS = 30;

/* the casts the promises are tried on */
const P = (o: Partial<ShotPerson> & {seed: number}): ShotPerson => o;
const trio = (until: number, s = 0, extra: Partial<ShotLifeSpec> = {}): ShotLifeSpec => ({until, people: {
  jesus: P({seed: 61 + s, holy: true, facing: 1, at: [260, 700]}), peter: P({seed: 11 + s, card: 'labourer', facing: -1, at: [620, 740]}), john: P({seed: 27 + s, card: 'youth', facing: -1, at: [880, 760], mantle: true})},
  narration: {words: upTo(until + 1)}, ...extra});
const big = (until: number, s = 0, extra: Partial<ShotLifeSpec> = {}): ShotLifeSpec => ({until, people: {
  king: P({seed: 1 + s, card: 'king', facing: 1, at: [300, 640]}), servant: P({seed: 2 + s, card: 'servant', facing: -1, at: [760, 800]}), child: P({seed: 3 + s, card: 'child', facing: -1, at: [900, 980]}),
  elder: P({seed: 4 + s, card: 'elder', facing: 1, at: [120, 760]}), mother: P({seed: 5 + s, card: 'mother', facing: -1, at: [600, 720]})}, narration: {words: upTo(until + 1)}, ...extra});
const LINE = upTo(9).filter((w) => w.start > 2.9);
const MOUTH = LINE.flatMap((w) => [{start: w.start, end: (w.start + w.end) / 2, value: 'D'}, {start: (w.start + w.end) / 2, end: w.end, value: 'B'}]) as NonNullable<Turn['cues']>;
const SPECS: [string, ShotLifeSpec][] = [];
for (let s = 0; s < 4; s++) SPECS.push([`trio ${s}`, trio(10, s * 7, {focus: [[0, 'jesus'], [5.2, [500, 1500]]]})], [`five ${s}`, big(10, s * 9, {focus: [[0, 'king'], [4, 'servant']]})],
  [`talk ${s}`, trio(10, s * 5, {narration: undefined, turns: [{who: 'peter', words: LINE, cues: MOUTH}]})]);
const RUNS = SPECS.map(([n, sp]) => ({n, sp, L: shotLife(sp)}));
const ids = (sp: ShotLifeSpec) => Object.keys(sp.people);
const plan = (L: Record<string, PersonLife>) => JSON.stringify(Object.keys(L).map((k) => [L[k].card, L[k].timetable, L[k].stance, L[k].mann?.events, L[k].gestures?.cues, [0.5, 2.2, 6.1].map((t) => { const f = L[k].fl.at(t); return [f.aim, f.turn, f.pitch, f.tilt, f.life]; })]));

/* ---- the plan is a pure function of the seed ---- */
ok('the same spec gives the same plan', RUNS.slice(0, 3).every((r) => plan(shotLife(r.sp)) === plan(r.L)));
ok('another seed gives another plan', plan(RUNS[0].L) !== plan(RUNS[3].L));

/* ---- no twins ---- */
{
  let worst = 99, pairs = 0, where = ''; const said = RUNS.flatMap((r) => r.L.$check.filter((c) => c.startsWith('TOGETHER')).map((c) => `${r.n}: ${c}`));
  RUNS.forEach((r) => { const all = ids(r.sp).flatMap((id) => r.L[id].starts.map((x) => ({...x, id}))).sort((a, b) => a.t - b.t);
    all.forEach((a, i) => { for (let j = i + 1; j < all.length && all[j].t - a.t < 0.4; j++) if (all[j].id !== a.id) { pairs++; const d = (all[j].t - a.t) * FPS; if (d < worst) { worst = d; where = `${r.n} ${a.id}/${all[j].id} at ${a.t.toFixed(2)}`; } } }); });
  ok('two people never start a move within 3 frames of each other', worst >= 3, `closest ${worst.toFixed(1)} frames (${where}), ${pairs} near pairs in ${RUNS.length} shots`);
  ok('nothing was left unsolved', said.length === 0, `${said.length}: ${said.slice(0, 5).join(' | ')}`);
}

/* ---- attention travels: a focus change reaches each person after their own delay ---- */
{
  const at = 4, L = shotLife(big(9, 0, {narration: undefined, focus: [[0, 'king'], [at, [540, 1500]]]}));
  const d = Object.values(L).filter((x) => x.id).map((x) => ({id: x.id, want: x.card.reaction, got: Math.round(((x.timetable.find((e) => /place at 540/.test(e.what))?.t ?? 99) - at) * FPS)})).sort((a, b) => a.want - b.want);
  ok('a focus change reaches everyone after about their own delay', d.every((x) => x.got >= x.want - 1 && x.got <= x.want + 16), d.map((x) => `${x.id} ${x.got} (card ${x.want})`).join(', '));
  ok('and the slowest card turns last', d[d.length - 1].got === Math.max(...d.map((x) => x.got)));
}

/* ---- blinks ---- */
{
  const lines: string[] = []; let good = true, uneven = true;
  (['king', 'plain', 'mother', 'servant', 'child', 'soldier'] as const).forEach((k, i) => {
    const L = soloLife({seed: 40 + i, card: k, until: 60, role: 'waiting'}), ev = L.fl.tracks.blink!.events.filter((e) => e.t >= 0 && e.t < 60 && e.amp > 0.6), n = ev.length, w = L.card.blink;
    const gaps = ev.slice(1).map((e, j) => e.t - ev[j].t), m = gaps.reduce((a, b) => a + b, 0) / gaps.length, sd = Math.sqrt(gaps.reduce((a, b) => a + (b - m) ** 2, 0) / gaps.length);
    if (Math.abs(n - w) > 0.25 * w) good = false;
    if (sd / m < 0.25) uneven = false;
    lines.push(`${k} ${n}/${w}`);
  });
  ok('blinks are within 25 % of the card over 60 s', good, lines.join(', '));
  ok('the gaps between blinks are uneven', uneven);
}

/* ---- the reverence rule ---- */
{
  const L = shotLife(trio(60, 0, {events: [{t: 20, who: 'peter', big: true}], focus: [[0, 'peter'], [30, 'john'], [45, [500, 1500]]]})), J = L.jesus;
  const n = J.fl.tracks.blink!.events.filter((e) => e.t >= 0 && e.t < 60 && e.amp > 0.6).length;
  ok('holy: 8 to 12 blinks a minute', n >= 8 && n <= 12, `${n}`);
  let fast = 0, at = 0;
  for (let i = 1; i < 1800; i++) { const a = J.fl.at((i - 1) / FPS), b = J.fl.at(i / FPS), v = Math.hypot((b.turn - a.turn) * 40, (b.pitch - a.pitch) * 25, b.tilt - a.tilt); if (v > fast) { fast = v; at = i / FPS; } }
  ok('holy: the head never moves faster than about 1 degree a frame', fast <= 1.1, `${fast.toFixed(2)} at ${at.toFixed(1)} s`);
  const away = J.timetable.filter((x) => /looks away/.test(x.what)).map((x) => x.t);
  ok('holy: at most 1 look away in any 10 s', away.every((t, i) => i === 0 || t - away[i - 1] >= 10), `${away.length} in 60 s`);
  ok('holy: no startle, no fidget, no habit', !J.timetable.some((x) => /starts back/.test(x.what)) && !J.mann && !J.card.habit);
  ok('others do start at a big thing', L.peter.timetable.length > 0 && L.john.timetable.some((x) => /starts back/.test(x.what)));
  const mad = shotLife({until: 8, people: {a: {seed: 5, holy: true, card: withMood({...lifeCard('child'), habit: 'scratchHead', restless: 9}, 'afraid')}}}).a.card, g = holyGuard(mad);
  ok('holy: a wild card is clamped, whatever it says', JSON.stringify(mad) === JSON.stringify(g) && mad.blink <= 12 && mad.flow <= 0.15 && mad.restless <= 1 && mad.size <= 0.7 && !mad.habit);
  const T = shotLife({until: 10, people: {lord: {seed: 61, holy: true, at: [300, 700]}, he: {seed: 11, at: [760, 740], facing: -1}}, turns: [{who: 'lord', words: LINE}]}).lord;
  const sents: [number, number][] = []; let st = LINE[0].start; LINE.forEach((w, i) => { if (/[.?!]["']?$/.test(w.word) || i === LINE.length - 1) { sents.push([st, w.end]); st = LINE[i + 1]?.start ?? 0; } });
  ok('holy: at most one gesture a sentence', sents.every(([a, b]) => (T.gestures?.cues ?? []).filter((c) => c.at >= a - 0.01 && c.at <= b).length <= 1), `${T.gestures?.cues.length ?? 0} in ${sents.length} sentences`);
}

/* ---- talking and listening ---- */
{
  let bad = 0, n = 0;
  RUNS.filter((r) => r.n.startsWith('talk')).forEach((r) => { const a = LINE[0].start, b = LINE[LINE.length - 1].end;
    r.L.peter.timetable.forEach((x) => { if (/^nods/.test(x.what) && x.t > a && x.t < b) { n++; if (!/strong word/.test(x.what)) bad++; } }); });
  ok('a person who speaks nods only on their own strong words, never as a listener', bad === 0 && n > 0, `${n} nods while speaking`);
  const T = RUNS.find((r) => r.n === 'talk 0')!.L;
  ok('only the person with the turn has a mouth', !!T.peter.fl.tracks.mouth && !T.john.fl.tracks.mouth && !T.jesus.fl.tracks.mouth);
  ok('narration moves nobody\'s mouth', ['jesus', 'peter', 'john'].every((k) => !RUNS[0].L[k].fl.tracks.mouth));
  ok('a speaker has talking hands, a "busy" one has none', (T.peter.gestures?.cues.length ?? 0) > 0 && !shotLife({until: 10, people: {peter: {seed: 11, hands: 'busy'}}, turns: [{who: 'peter', words: LINE}]}).peter.gestures);
}

/* ---- a mouth opens only for one's own words, whatever a feeling asks ---- */
{
  const feels = ['relief', 'awe', 'surprise', 'grief', 'joy', 'fear', 'disgust'];
  let bad = '', n = 0, spoke = 0;
  const F0 = {bl: [0, 0, -7], br: [0, 0, -7], lid: [0.12, 0, 0], pupil: 15, m: [20, 4, 0, 0]} as Parameters<ReturnType<PersonLife['fl']['at']>['facePost']>[0];
  feels.forEach((f, s) => {
    const sp = trio(10, s * 3, {narration: undefined, turns: [{who: 'peter', words: LINE, cues: MOUTH}], events: [{t: 1.5, who: 'peter', big: true}, {t: 8.8, at: [100, 1500], big: true}]});
    sp.people.john.feel = [[1, f], [6, 'joy']]; sp.people.jesus.feel = [[2, f, 0.8]]; sp.people.peter.feel = [[0.2, f]];
    const L = shotLife(sp), a = LINE[0].start, b = LINE[LINE.length - 1].end;
    for (let i = 0; i < 300; i++) { const t = i / FPS; (['john', 'jesus', 'peter'] as const).forEach((id) => { n++;
      const open = L[id].fl.at(t).facePost(F0).m[2], mine = id === 'peter' && t > a - 0.75 && t < b + 0.5;
      if (mine) spoke = Math.max(spoke, open); else if (open > 0.05) bad = `${id} ${f} at ${t.toFixed(2)}: ${open.toFixed(1)}`; }); }
  });
  ok('nobody opens the mouth outside their own words, whatever they feel', !bad && spoke > 3, bad || `${n} faces checked, the speaker opens ${spoke.toFixed(1)}`);
}

/* ---- a nod waits for the eyes ---- */
{
  const bad = RUNS.flatMap((r) => r.L.$check.filter((c) => c.startsWith('NOD')).map((c) => `${r.n}: ${c}`));
  ok('nobody nods while the eyes are away or down', bad.length === 0, bad.slice(0, 3).join(' | '));
  const L = shotLife({until: 8, people: {a: {seed: 3, card: 'labourer', facing: 1, at: [300, 700]}, b: {seed: 9, card: 'elder', facing: -1, at: [780, 700], look: [[0, 'a'], [3, [690, 1700]], [4.5, 'a']], nod: [1.6, 3.4]}}, narration: {words: upTo(9)}});
  const nods = L.b.timetable.filter((x) => /^nods/.test(x.what)).map((x) => x.t);
  ok('a nod asked for while he looks down comes just after the eyes are back; the engine adds none of its own', nods.length === 2 && Math.abs(nods[0] - 1.6) < 0.3 && nods[1] > 4.6 && nods[1] < 5.6, nods.map((x) => x.toFixed(2)).join(', '));
}

/* ---- the eyes of a holy person ---- */
{
  let side = 0, down = 0, lid = 0; const F0 = {bl: [0, 0, -7], br: [0, 0, -7], lid: [0.12, 0, 0], pupil: 15, m: [20, 4, 0, 0]} as Parameters<ReturnType<PersonLife['fl']['at']>['facePost']>[0];
  for (let s = 0; s < 4; s++) { const L = shotLife(trio(20, s * 7, {focus: [[0, 'peter'], [6, 'john'], [12, [900, 1700]]]})).jesus;
    for (let i = 0; i < 600; i++) { const f = L.fl.at(i / FPS); side = Math.max(side, Math.abs(f.aim[0])); down = Math.max(down, f.aim[1]); lid = Math.max(lid, f.facePost(F0).x?.lidMax ?? 9); } }
  ok('holy: the eyes stay near the middle and open, the head does the looking', side <= 0.25 && down <= 0.15 && lid <= 0.14, `aside ${side.toFixed(2)}, down ${down.toFixed(2)}, lid at most ${lid.toFixed(2)}`);
  const seen = (y?: [number, number]) => shotLife({until: 4, people: {he: {seed: 11, card: 'plain', at: [540, 690]}, near: {seed: 12, facing: -1, at: [900, 1200], ...(y ? {seenAt: y} : {})}}}).he.fl.at(2);
  ok('seenAt: a man nearer the camera is not looked down at', seen([900, 700]).pitch + seen([900, 700]).aim[1] < 0.08 && seen().pitch + seen().aim[1] > 0.2);
}

/* ---- habits that fit and that draw well ---- */
{
  const names = (p: Partial<ShotPerson>) => new Set(Array.from({length: 14}, (_, s) => soloLife({seed: 70 + s, until: 60, role: 'waiting', mantle: true, ...p})).flatMap((L) => (L.mann?.events ?? []).map((e) => e.name)));
  const man = names({age: 40, sex: 'm'}), woman = names({age: 40, sex: 'f'}), child = names({age: 8, sex: 'm'}), broken = Object.keys(BROKEN_HABITS);
  ok('a habit that draws wrongly is never picked, also when the card names it', broken.every((b) => !man.has(b as never) && !woman.has(b as never) && !child.has(b as never)) && !names({card: 'scholar'}).has('touchChin'), [...man].join(', '));
  ok('a woman and a child get no man\'s pose', !['thumbsInBelt', 'handOnHip', 'beardStroke'].some((b) => woman.has(b as never) || child.has(b as never)), `woman: ${[...woman].join(', ')}; child: ${[...child].join(', ')}`);
  const B = shotLife({until: 20, people: {a: {seed: 5, back: true, card: 'youth'}}, turns: [{who: 'a', words: LINE}]}).a;
  ok('from behind: no hand habit and no talking hands, but breath and weight', !B.mann && !B.gestures && !!B.stance);
  const slow = Array.from({length: 10}, (_, s) => soloLife({seed: s, until: 60, role: 'waiting', card: 'plain'})).flatMap((L) => (L.mann?.events ?? []).filter((e) => e.name !== 'lookDownUp' && e.name !== 'shiftWeight').map((e) => e.inS));
  ok('a hand takes its time to arrive (0.75 s or more)', slow.length > 5 && Math.min(...slow) >= 0.75, `${slow.length} habits, quickest ${Math.min(...slow).toFixed(2)} s`);
}

/* ---- the quiet life of a person the author forgot ---- */
{
  const who = Array.from({length: 12}, (_, s) => ownLife({seed: s + 1, age: [7, 30, 70][s % 3], holy: s === 11}));
  let step = 0, turn = 0, eye = 0; who.forEach((L) => { for (let i = 1; i < 1800; i++) { const a = L.head((i - 1) / FPS), b = L.head(i / FPS), e = L.eyes(i / FPS); step = Math.max(step, Math.hypot((b.turn - a.turn) * 40, (b.pitch - a.pitch) * 25, b.tilt - a.tilt)); turn = Math.max(turn, Math.abs(b.turn) * 40, Math.abs(b.tilt)); eye = Math.max(eye, Math.hypot(e[0], e[1])); } });
  ok('own life: the head settles anew without a jerk and never far, the eyes shift a little but enough to be seen', step < 0.7 && turn > 2 && turn < 8.5 && eye > 0.1 && eye < 0.36, `head ${step.toFixed(3)} degrees a frame at most, ${turn.toFixed(1)} degrees in all, eyes ${eye.toFixed(2)}`);
  const blinks = (L: (typeof who)[number]) => { let n = 0, up = false; for (let i = 0; i < 1800; i++) { const b = L.body(i / FPS).blink > 0.5; if (b && !up) n++; up = b; } return n; };
  ok('own life: blinks about the card\'s rate, no two people alike', who.every((L) => Math.abs(blinks(L) - L.card.blink) < 0.45 * L.card.blink + 2) && new Set(who.map((L) => L.stance[1].at.toFixed(1))).size > 9, who.map((L) => `${blinks(L)}/${Math.round(L.card.blink)}`).join(' '));
}

/* ---- open eyes (round 2) ---- */
{
  // the most the rig may cover of an eye (upper lid + lower lid), a blink apart: the caps are the last word in Person.tsx, whatever the face, a habit or the head add
  const F0 = {bl: [0, 0, -7], br: [0, 0, -7], lid: [0.12, 0, 0], pupil: 15, m: [20, 4, 0, 0]} as never;
  const most = (L: PersonLife, t: number) => { const x = L.fl.at(t).facePost(F0).x; return (x?.lidMax ?? 1) + (60 * (x?.lowMax ?? 1) - 1 > 0 ? (60 * (x?.lowMax ?? 1) - 1) / 42 : 0); };
  let over = 0, all = 0, top = 0, who = '', slow = 0, blinks = 0;
  const keys = Object.keys(LIFE_PRESETS) as (keyof typeof LIFE_PRESETS)[];
  for (const k of keys) for (const role of ['listener', 'waiting'] as const) for (const s of [3, 40]) {
    const L = soloLife({seed: s, until: 12, role, card: k as never, age: k === 'elder' ? 71 : 35});
    for (let i = 0; i < 360; i++) { const v = most(L, i / FPS); all++; if (v > 0.15) over++; if (v > top) { top = v; who = `${k} ${role}`; } }
    for (const e of L.fl.tracks.blink?.events ?? []) { blinks++; if (e.amp < 1 || e.close + e.hold + e.open > 7) slow++; }
  }
  ok('open eyes: under 3 % of the frames with a lid over 0.15 outside blinks, with every card', over / all < 0.03, `${keys.length} cards, ${((100 * over) / all).toFixed(1)} %`);
  ok('open eyes: nothing narrows an eye except a blink (a look down: 0.06 at most)', top <= 0.061, `most ${top.toFixed(3)} (${who})`);
  ok('open eyes: an ordinary blink is whole and quick, 7 frames at most', blinks > 0 && slow === 0, `${blinks} blinks`);
  const J = shotLife({until: 12, people: {jesus: {seed: 61, holy: true}}, turns: [{who: 'jesus', words: LINE, cues: MOUTH}]}).jesus, B = (J.fl.tracks.blink?.events ?? []).filter((e) => e.t >= 0 && e.t < 12), len = (e: (typeof B)[number]) => e.close + e.hold + e.open;
  ok('a holy blink is whole, 5 to 8 frames, and never over His own words', B.length > 0 && B.every((e) => e.amp === 1 && len(e) >= 5 && len(e) <= 8 && !LINE.some((w) => e.t < w.end && e.t + len(e) / FPS > w.start)), B.map((e) => `${e.t.toFixed(2)} s, ${len(e)} f`).join('; '));
  let hm = 0; for (let i = 0; i < 360; i++) hm = Math.max(hm, most(J, i / FPS)); ok('holy: the lids never cover more than 0.10', hm <= 0.101, hm.toFixed(3));
}

/* ---- the hand does not pump, and no lines on a holy forehead (round 3) ---- */
{
  let n = 0, two = 0, near = 0, early = 0;
  const sents = (w: Word[]) => { const o: Word[][] = [[]]; w.forEach((x) => { o[o.length - 1].push(x); if (/[.!?]["”’]?$/.test(x.word)) o.push([]); }); return o.filter((x) => x.length); };
  for (let a = 0; a < 5; a++) for (const card of ['youth', 'labourer', 'king', 'mother'] as const) {
    const from = a * 5, words = WORDS.filter((w) => w.start > from && w.start < from + 9).map((w) => ({...w, start: w.start - from + 0.5, end: w.end - from + 0.5}));
    const G = shotLife({until: 11, people: {a: {seed: 5 + a, card}, b: {seed: 90}}, turns: [{who: 'a', words}]}).a.gestures?.cues ?? [];
    n += G.length;
    sents(words).filter((q) => q[q.length - 1].end - q[0].start < 3.5).forEach((q) => { if (G.filter((c) => c.at >= q[0].start - 0.01 && c.at <= q[q.length - 1].end).length > 1) two++; });
    G.forEach((c, i) => { if (G.slice(i + 1).some((d) => d.kind === c.kind && d.at - c.at < 2.5)) near++; const w = words.find((x) => Math.abs(x.start - c.at) < 0.02); if (w && c.apex + (c.hold ?? 0) < Math.min(w.end, c.at + 2)) early++; });
  }
  ok('one gesture in a sentence under 3.5 s, the same one never twice within 2.5 s, held past its word', n > 0 && !two && !near && !early, `${n} gestures; ${two} pumped, ${near} repeated, ${early} dropped early`);
  const J = shotLife({until: 10, people: {jesus: {seed: 61, holy: true, feel: [[2, 'surprise'], [5, 'compassion']]}}}).jesus; let line = 0;
  for (let i = 0; i < 300; i++) { const x = J.fl.at(i / FPS).facePost({bl: [0, 0, -7], br: [0, 0, -7], lid: [0.12, 0, 0], pupil: 15, m: [20, 4, 0, 0]} as never).x; line = Math.max(line, x?.foreheadH ?? 0, x?.foreheadC ?? 0, x?.glabella ?? 0); }
  ok('holy: no line is ever drawn on the forehead', line === 0, line.toFixed(2));
  let teeth = 0, smile = 0;                                                  // the reviewer, 2026-12-25: a typed joy gave a toothy grin
  for (const feel of ['joy', 'radiantJoy', 'fear', 'contempt']) { const H = shotLife({until: 6, people: {jesus: {seed: 61, holy: true, feel: [[1, feel, 1]]}}, turns: [{who: 'jesus', words: LINE, cues: MOUTH}]}).jesus;
    for (let i = 0; i < 180; i++) { const f = H.fl.at(i / FPS).facePost({bl: [0, 0, -7], br: [0, 0, -7], lid: [0.12, 0, 0], pupil: 15, m: [20, 4, 0, 0]} as never); teeth = Math.max(teeth, f.x?.teeth ?? 0); smile = Math.max(smile, f.m[1]); } }
  ok('holy: no teeth and no grin, whatever feeling is typed', teeth === 0 && smile <= 9.5, `teeth ${teeth.toFixed(2)}, smile ${smile.toFixed(1)}`);
}

/* ---- never a dead face ---- */
{
  let worst = 0, where = '', all = 0, where2 = '';
  RUNS.forEach((r) => {
    const m = ids(r.sp).map((id) => { const mv = faceMoves(r.L[id].fl, 0, r.sp.until); faceHolds(mv, 0).forEach(([a, , L]) => { const lim = r.L[id].holy ? L - 8 : L; if (lim > worst) { worst = lim; where = `${r.n} ${id} at ${a.toFixed(1)}: ${L}`; } }); return mv; });
    let run = 0; m[0].forEach((_, i) => { run = m.every((x) => !x[i]) ? run + 1 : 0; if (run > all) { all = run; where2 = `${r.n} at ${(i / FPS).toFixed(1)}`; } });
  });
  ok('no whole face is still for more than 36 frames (a holy one 44)', worst <= 36, `longest: ${where}`);
  ok('the whole group is never at rest together for more than 20 frames', all <= 20, `longest ${all} (${where2})`);
}

/* ---- quiet ---- */
{
  let bad = '';
  for (let s = 0; s < 6; s++) { const L = shotLife(big(14, s, {quiet: [[5, 9]], narration: {words: upTo(15)}}));
    Object.values(L).forEach((x) => { x.starts.forEach((e) => { if (e.t > 5 && e.t < 9 && e.kind !== 'look') bad = `${x.id} ${e.kind} at ${e.t.toFixed(2)}`; }); (x.mann?.events ?? []).forEach((e) => { if (e.at < 9 && e.at + e.inS + e.hold + e.outS > 5) bad = `${x.id} ${e.name}`; }); }); }
  ok('inside "quiet" no head move, no habit, no change of stance', !bad, bad);
}

/* ---- the body ---- */
{
  let close = 99, n = 0; const people = 5 * 6;
  for (let s = 0; s < 6; s++) Object.values(shotLife(big(44, s * 3))).forEach((x) => { const k = (x.stance ?? []).slice(1); n += k.length; k.forEach((q, i) => { if (i) close = Math.min(close, q.at - k[i - 1].at); }); });
  ok('a stance is held at least 4 s (3 after a push), and changes now and then', close >= 3 && n > 0, `closest ${close.toFixed(1)} s, ${(n / people / (44 / 60)).toFixed(1)} a minute a person`);
  ok('bare legs get no weight on one leg', !soloLife({seed: 3, legs: 'bare', until: 8}).stance);
  let over = 0;
  RUNS.forEach((r) => { const f = ids(r.sp).flatMap((id) => (r.L[id].mann?.events ?? []).map((e) => ({id, a: e.at, b: e.at + e.inS}))).filter((e) => e.a > 0); f.forEach((x, i) => f.slice(i + 1).forEach((y) => { if (x.id !== y.id && x.a < y.b && x.b > y.a) over++; })); });
  ok('one small habit starts at a time in the group', over === 0, `${over} overlaps`);
}

/* ---- the cards ---- */
{
  const a = lifeCard('plain');
  ok('checkCast flags two equal cards', checkCast({a, b: {...a}}).length === 1 && checkCast({k: lifeCard('king'), c: lifeCard('child')}).length === 0);
  ok('king against servant differs on most dials', contrastOf(lifeCard('king'), lifeCard('servant')).dials >= 6);
  const v = Array.from({length: 200}, (_, s) => varyCard(LIFE_PRESETS.plain, s));
  ok('varyCard stays inside its spread and is the same for the same seed', v.every((c) => c.tempo >= 0.8 && c.tempo <= 1.2 && c.blink >= 11.9 && c.blink <= 22.1 && c.reaction >= 8 && c.reaction <= 20) && JSON.stringify(varyCard(a, 9)) === JSON.stringify(varyCard(a, 9)));
  const mean = (age: number) => Array.from({length: 60}, (_, s) => cardFor({seed: s, age}).tempo).reduce((x, y) => x + y, 0) / 60;
  ok('cardFor: a child is quicker than a grown man, an elder slower', mean(8) > mean(40) * 1.2 && mean(70) < mean(40) * 0.9, `${mean(8).toFixed(2)} / ${mean(40).toFixed(2)} / ${mean(70).toFixed(2)}`);
  ok('a holy person is never varied out of the guard', Array.from({length: 100}, (_, s) => cardFor({seed: s, holy: true})).every((c) => c.blink >= 8 && c.blink <= 12 && c.restless <= 1) && HOLY_CARD.restless === 0);
}

/* ---- breath ---- */
{
  const L = RUNS[1].L, per = (x: PersonLife) => { let n = 0, prev = x.fl.at(0).life.breathValue ?? 0, up = false; for (let i = 1; i < 300; i++) { const v = x.fl.at(i / FPS).life.breathValue ?? 0; if (v > prev && !up) { up = true; n++; } if (v < prev) up = false; prev = v; } return n; };
  const long = (k: keyof typeof LIFE_PRESETS, seed: number) => soloLife({seed, card: k, until: 60, role: 'waiting'}).fl.tracks.breath!;
  const count = (b: ReturnType<typeof long>) => { let n = 0; for (let i = 1; i < 1800; i++) if (b.at(i / FPS).phase === 'in' && b.at((i - 1) / FPS).phase !== 'in') n++; return n; };
  const e = count(long('elder', 4)), c = count(long('child', 3)), p = count(long('plain', 2));
  ok('people breathe at their own tempo', e < p && p < c, `breaths a minute: elder ${e}, plain ${p}, child ${c}; in the shot: ${ids(SPECS[1][1]).map((id) => per(L[id])).join(', ')}`);
}
console.log(fail ? `\n${fail} FAILED, ${pass} passed` : `\nALL PASS: ${pass} passed, 0 failed`);
process.exit(fail ? 1 : 0);
