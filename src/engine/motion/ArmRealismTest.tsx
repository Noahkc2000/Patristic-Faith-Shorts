/* QA sheets (mastery workstream 2, arms + mannerisms, 2026-12-17).

   ArmRealismTest {page 0–2}: each row = the SAME hand targets drawn OLD (left) and with `arms: 'real'` (right), animated:
     rest → pose (minimum jerk, 0.8 s) → hold → back. Frame 45 = the held pose.
     page 0: rest (side-of-thigh rest, no twins) · both arms raised · orans
     page 1: point · blessing hand · reach up
     page 2: hand on the chest · touch chin ("4", not an X) · hands behind the back (armsBehind)
   MannerismTest {page 0–2 library (6 each, frame 42 = held), page 3 crowd (12 s, five listeners, nobody in sync)} */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {CharacterStyleContext, Person, HandKind, realRestHands} from '../../characters/Person';
import {DAVID, SAUL} from '../../goliath/GoliathCast';
import {PETER_GOSPEL, GALILEAN_WOMAN, FISHERMAN, SCRIBE, ANDREW} from '../../lore/loreCast';
import {CHRIST} from '../../characters/cast';
import {MANNERISMS, MannerismName, mannerismAt, mannerismPlan, minJerk, auditMannerisms, MannerismPlan, Persona} from './Mannerisms';

type Pt = [number, number];
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const,
  hands: 'defined' as const, handModel: 'true' as const};
const INK = '#1B1611';

const REST_OLD = (t: number, seed: number): {l: Pt; r: Pt} => {
  const s1 = Math.sin(t * 2.1 + seed), s2 = Math.sin(t * 1.3 + seed * 2);
  return {l: [-92, -217 + 2 * s2], r: [92, -217 + 2 * s1]};
};
/** 0 → 1 → 0 over a 3-s loop: in 0.1–0.9 s, hold to 2.2 s, out by 3.0 s */
const loopK = (t: number) => { const c = t % 3; return c < 0.1 ? 0 : c < 0.9 ? minJerk((c - 0.1) / 0.8) : c < 2.2 ? 1 : minJerk(1 - (c - 2.2) / 0.8); };

type Row = {label: string; look?: typeof DAVID; holy?: boolean; to?: {l?: Pt; r?: Pt}; shape?: {l?: HandKind; r?: HandKind}; palm?: {l?: boolean; r?: boolean};
  pose?: 'pointing' | 'idle'; behind?: boolean; view?: string; realTo?: {l?: Pt; r?: Pt}; realElbows?: {l?: Pt; r?: Pt}};
const PAGES: Row[][] = [[
  {label: 'REST'},
  {label: 'BOTH ARMS RAISED', to: {l: [-175, -560], r: [175, -560]}, shape: {l: 'open', r: 'open'}, palm: {l: true, r: true}, view: '-340 -860 680 820'},
  {label: 'ORANS', to: {l: [-205, -505], r: [205, -505]}, shape: {l: 'open', r: 'open'}, palm: {l: true, r: true}},
], [
  {label: 'POINT', pose: 'pointing'},
  {label: 'BLESSING HAND (old | real + explicit elbow)', look: SAUL, to: {l: [-165, -470]}, shape: {l: 'bless'}, realTo: {l: [-132, -422]}, realElbows: {l: [-152, -334]}},
  {label: 'REACH UP', to: {r: [165, -565]}, shape: {r: 'open'}, view: '-340 -860 680 820'},
], [
  {label: 'HAND ON THE CHEST', look: SAUL, to: {l: [40, -336]}, shape: {l: 'open'}},
  {label: 'TOUCH CHIN', look: SAUL, to: {r: [30, -446], l: [84, -300]}, shape: {r: 'relaxed', l: 'open'}},
  {label: 'HANDS BEHIND THE BACK', to: {l: [-44, -266], r: [40, -262]}, shape: {l: 'relaxed', r: 'relaxed'}, behind: true},
]];

const Fig: React.FC<{row: Row; real: boolean; t: number}> = ({row, real, t}) => {
  const seed = 3, k = loopK(t);
  if (real && row.realTo) row = {...row, to: row.realTo};
  const look = row.look ?? DAVID;
  const build = 1;
  const restB = real ? realRestHands(t, seed, build, true) : REST_OLD(t, seed);
  const hands = row.to ? {l: row.to.l ? [restB.l[0] + (row.to.l[0] - restB.l[0]) * k, restB.l[1] + (row.to.l[1] - restB.l[1]) * k] as Pt : restB.l,
    r: row.to.r ? [restB.r[0] + (row.to.r[0] - restB.r[0]) * k, restB.r[1] + (row.to.r[1] - restB.r[1]) * k] as Pt : restB.r} : undefined;
  // hands behind the back: round the hip (waypoint) and only then behind the robe
  const behindHands = row.behind && hands ? (() => {
    const via = (a: Pt, b: Pt, v: Pt): Pt => { const m = 1 - k; return [m * m * a[0] + 2 * m * k * v[0] + k * k * b[0], m * m * a[1] + 2 * m * k * v[1] + k * k * b[1]]; };
    return {l: via(restB.l, row.to!.l!, [-132, -250]), r: via(restB.r, row.to!.r!, [132, -246])};
  })() : null;
  const shape = k > 0.45 ? row.shape : undefined;
  const palm = k > 0.45 && row.palm ? {l: !!row.palm.l, r: !!row.palm.r} : undefined;
  return (
    <CharacterStyleContext.Provider value={{...STYLE, ...(real ? {arms: 'real' as const} : {})}}>
      <Person look={look} x={0} y={0} t={t} seed={seed} pose={row.pose ?? 'idle'} roundShoulders elbowsAtSides
        hands={behindHands ?? hands} handShape={shape} palmOut={palm}
        armsBehind={real && row.behind && k > 0.55 ? {l: true, r: true} : undefined}
        elbows={real && row.realElbows && k > 0.98 ? row.realElbows : undefined} />
    </CharacterStyleContext.Provider>
  );
};

export const ArmRealismTest: React.FC<{page?: number}> = ({page = 0}) => {
  const t = useCurrentFrame() / 30;
  const rows = PAGES[page] ?? PAGES[0];
  return (
    <AbsoluteFill style={{background: '#EDE3CF'}}>
      {rows.map((row, i) => (
        <div key={i} style={{position: 'absolute', left: 0, top: i * 640, width: 1080, height: 640, borderBottom: '3px solid #B9A98A'}}>
          <div style={{position: 'absolute', left: 0, width: 1080, top: 6, textAlign: 'center', font: '700 34px Montserrat, sans-serif', color: INK}}>{row.label}</div>
          {[false, true].map((real, j) => (
            <div key={j} style={{position: 'absolute', left: j * 540, top: 44, width: 540, height: 590}}>
              <div style={{position: 'absolute', left: 14, top: 0, font: '600 24px Montserrat, sans-serif', color: real ? '#2F6A3A' : '#8A3A2A'}}>{real ? "arms: 'real'" : 'old'}</div>
              <svg viewBox={row.view ?? '-340 -800 680 830'} width={540} height={590}>
                <Fig row={row} real={real} t={t} />
              </svg>
            </div>
          ))}
        </div>
      ))}
    </AbsoluteFill>
  );
};

/* ---------------- mannerisms ---------------- */
const LIB = Object.keys(MANNERISMS) as MannerismName[];
const looksFor = (n: MannerismName) => (MANNERISMS[n].beard || n === 'touchChin' ? SAUL : n === 'handOnChest' || n === 'claspFront' ? PETER_GOSPEL : DAVID);
const single = (n: MannerismName, seed: number): MannerismPlan => {
  const d = MANNERISMS[n];
  return {events: [{name: n, at: 0.2, inS: d.inS, hold: 60, outS: d.outS, side: d.side ?? 'r'}], seed, holy: false, armsReal: true, build: 1, roundShoulders: true};
};

const Actor: React.FC<{look: typeof DAVID; plan: MannerismPlan; t: number; seed: number}> = ({look, plan, t, seed}) => {
  const m = mannerismAt(t, plan);
  return (
    <g transform={`translate(${m.dx} 0) rotate(${m.lean} 0 0)`}>
      <Person look={look} x={0} y={0} t={t} seed={seed} pose="idle" roundShoulders elbowsAtSides
        hands={m.hands} handShape={m.handShape} palmOut={m.palmOut} armsBehind={m.armsBehind}
        pitch={m.pitch} tilt={m.tilt} lookX={m.lookX} lookY={m.lookY} />
    </g>
  );
};

export const MannerismTest: React.FC<{page?: number}> = ({page = 0}) => {
  const frame = useCurrentFrame();
  const t = frame / 30;
  if (page < 3) {
    const names = LIB.slice(page * 6, page * 6 + 6);
    return (
      <AbsoluteFill style={{background: '#EDE3CF'}}>
        <CharacterStyleContext.Provider value={{...STYLE, arms: 'real'}}>
          {names.map((n, i) => {
            const col = i % 2, row = Math.floor(i / 2);
            return (
              <div key={n} style={{position: 'absolute', left: col * 540, top: row * 640, width: 540, height: 640, borderRight: col === 0 ? '3px solid #B9A98A' : undefined, borderBottom: '3px solid #B9A98A'}}>
                <div style={{position: 'absolute', left: 0, width: 540, top: 8, textAlign: 'center', font: '700 30px Montserrat, sans-serif', color: INK}}>{n}</div>
                <svg viewBox="-330 -790 660 820" width={540} height={600} style={{position: 'absolute', top: 40}}>
                  <Actor look={looksFor(n)} plan={single(n, 7 + i)} t={t} seed={7 + i} />
                </svg>
              </div>
            );
          })}
        </CharacterStyleContext.Provider>
      </AbsoluteFill>
    );
  }
  // page 3: five listeners (different people, personas and seeds) hearing a speaker off screen for 12 s
  const cast: {look: typeof DAVID; persona: Persona[]; seed: number; x: number; y: number; s: number; holy?: boolean}[] = [
    {look: SCRIBE, persona: ['thoughtful', 'skeptical'], seed: 11, x: 200, y: 1060, s: 0.5},
    {look: FISHERMAN, persona: ['labourer', 'impatient'], seed: 23, x: 540, y: 1040, s: 0.5},
    {look: ANDREW, persona: ['humble', 'calm'], seed: 37, x: 880, y: 1060, s: 0.5},
    {look: GALILEAN_WOMAN, persona: ['nervous', 'shy'], seed: 41, x: 330, y: 1700, s: 0.6},
    {look: CHRIST, persona: ['calm'], seed: 53, x: 760, y: 1700, s: 0.6, holy: true},
  ];
  const plans: MannerismPlan[] = [];
  for (const c of cast) plans.push(mannerismPlan({seed: c.seed, to: 12, persona: c.persona, situation: 'listening', holy: c.holy,
    beard: !!c.look.beard && c.look.beard !== 'none', armsReal: true, build: 1, roundShoulders: true, avoid: plans.flatMap((p) => p.events)}));
  const audit = auditMannerisms(plans);
  return (
    <AbsoluteFill style={{background: '#E4D7BC'}}>
      <CharacterStyleContext.Provider value={{...STYLE, arms: 'real'}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {cast.map((c, i) => (
            <g key={i} transform={`translate(${c.x} ${c.y}) scale(${c.s})`}>
              <Actor look={c.look} plan={plans[i]} t={t} seed={c.seed} />
            </g>
          ))}
        </svg>
      </CharacterStyleContext.Provider>
      <div style={{position: 'absolute', left: 30, top: 30, width: 1020, font: '600 24px Montserrat, sans-serif', color: INK}}>
        {cast.map((c, i) => {
          const m = mannerismAt(t, plans[i]);
          return <div key={i}>{`${i + 1}. ${c.persona.join('/')}: ${m.active ?? '—'}`}</div>;
        })}
        <div style={{marginTop: 8}}>{audit.length ? audit.join(' · ') : 'sync check: no two people do the same thing within 0.5 s'}</div>
      </div>
    </AbsoluteFill>
  );
};
