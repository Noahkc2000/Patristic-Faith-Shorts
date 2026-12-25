/* QA sheet for the crowd (Ultra T22): composition `CrowdTest`.
   page 0 a street market · 1 the lake shore · 2 the Temple's outer court · 3 QUIET (the same shore before sunrise, a man alone at prayer: the planner says nobody)
   crowd=false shows the same shot empty (before); debug draws the lanes and spots. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {HeroSetShot} from '../sets/HeroSet';
import {heroSet} from '../sets';
import type {Char3, Cam3} from '../Stylized3DEnvironment';
import {LampRig, LampstandStyle, lampLook} from '../Lampstand';
import {PETER_GOSPEL, GALILEAN_WOMAN, FISHERMAN} from '../../lore/loreCast';
import {planCrowd, describeCrowd, type CrowdPlan, type CrowdSpec} from './Crowd';
import {crowdChars3, CrowdDebug} from './Crowd3D';
import {MARKET_CAM, MARKET_FLOOR, MARKET_STORIES, SHORE_CAM, SHORE_FLOOR, SHORE_STORIES, COURT_CAM, COURT_FLOOR, COURT_STORIES} from './CrowdFloors';

type Page = {title: string; set: string; angle: string; hour: string; cam?: Cam3; spec: Omit<CrowdSpec, 'seed' | 'dur'>; hero: {look: any; turn: number; /** seen from behind, looking out */ back?: boolean; /** brightness only (a night shot): skin keeps its colour */ dim?: number}; haze: string};
export const CROWD_PAGES: Page[] = [
  {title: 'A street market, mid-morning', set: 'cityStreet', angle: 'up', hour: 'noon', cam: MARKET_CAM, haze: '#E4D6B8',
    spec: {place: 'market', hour: 'morning', shot: 'WS', purpose: 'dialogue', floor: MARKET_FLOOR, cam: MARKET_CAM, stories: MARKET_STORIES}, hero: {look: GALILEAN_WOMAN, turn: -0.45}},
  {title: 'The lake shore, late afternoon', set: 'galileeShore', angle: 'roof', hour: 'golden', cam: SHORE_CAM, haze: '#E8CDB0',
    spec: {place: 'shore', hour: 'afternoon', shot: 'EWS', purpose: 'establishing', floor: SHORE_FLOOR, cam: SHORE_CAM, stories: SHORE_STORIES}, hero: {look: FISHERMAN, turn: 0.5}},
  {title: 'The outer court of the Temple, afternoon', set: 'templeCourts', angle: 'soreg', hour: 'golden', cam: COURT_CAM, haze: '#EADCC0',
    spec: {place: 'templeCourt', hour: 'afternoon', shot: 'WS', purpose: 'dialogue', floor: COURT_FLOOR, cam: COURT_CAM, stories: COURT_STORIES}, hero: {look: PETER_GOSPEL, turn: 0.5}},
  // the same shore as page 1, an hour before sunrise, one man alone at prayer: the planner answers QUIET and the page stays empty
  {title: 'The same shore before sunrise: a man alone at prayer', set: 'galileeShore', angle: 'roof', hour: 'night', cam: SHORE_CAM, haze: '#3A4660',
    spec: {place: 'shore', hour: 'night', shot: 'WS', purpose: 'prayer', solitary: true, floor: SHORE_FLOOR, cam: SHORE_CAM, stories: SHORE_STORIES}, hero: {look: FISHERMAN, turn: -0.3, back: true, dim: 0.5}},
];
const DUR = 10;
/** a slow push-in, as every real shot has (the clip is the middle of a longer move, so it never starts or ends still) */
const drift = (c: Cam3, t: number): Cam3 => { const k = 0.03 * (0.5 - 0.5 * Math.cos((Math.PI * (t + 3)) / (DUR + 6))); return {...c, pos: [c.pos[0] + (c.target[0] - c.pos[0]) * k, c.pos[1] + (c.target[1] - c.pos[1]) * k * 0.3, c.pos[2] + (c.target[2] - c.pos[2]) * k]}; };
const plans = new Map<string, CrowdPlan>();
export const crowdTestPlan = (page: number, seed = 7, era?: CrowdSpec['era'], year?: number): CrowdPlan => {
  const k = era ? `${page}_${seed}_${era}_${year ?? ''}` : `${page}_${seed}`;
  if (!plans.has(k)) plans.set(k, planCrowd({...CROWD_PAGES[page].spec, ...(era ? {era, year} : {}), seed, dur: DUR}));
  return plans.get(k)!;
};

export const CrowdTest: React.FC<{page?: number; crowd?: boolean; debug?: boolean; label?: boolean; seed?: number; /** trial only: look at the set from another camera */ camTry?: Cam3; grid?: boolean;
  /** a look at the people of a LATER period (the set stays the ancient one: only the casting is tested): 'byzantium' | 'medieval_west' | 'reformation' | 'c18_c19' | 'c20' | 'today' */ era?: CrowdSpec['era']; year?: number;
  /** the shot says the word of the new videos: `<LampstandStyle people="2027">` round everything (left out = as before) */ people?: '2027'}> = ({page = 0, crowd = true, debug = false, label = true, seed = 7, camTry, grid, era, year, people}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps;
  const P0 = CROWD_PAGES[page], P1 = camTry ? {...P0, cam: camTry} : P0, P = P1.cam ? {...P1, cam: drift(P1.cam, t)} : P1, plan = crowdTestPlan(page, seed, era, year), def = heroSet(P.set as never);
  const subject = P.spec.floor.keep[0];
  const chars = (cam: Cam3): Char3[] => {
    const out: Char3[] = [];
    if (subject) out.push({id: 'hero', pos: [subject.at[0], P.spec.floor.y(subject.at[0], subject.at[1]), subject.at[1]],
      render: (p) => <g style={P.hero.dim ? {filter: `brightness(${P.hero.dim})`} : undefined}><LampstandStyle><LampRig {...p} look={lampLook(P.hero.look)} t={t} seed={11} turn={P.hero.turn} lookX={P.hero.turn * 0.5} back={P.hero.back} shadow={false} /></LampstandStyle></g>});
    if (crowd) out.push(...crowdChars3(plan, t, cam, {hazeColor: P.haze}));
    return out;
  };
  const lines = describeCrowd(plan);
  const page0 = (
    <AbsoluteFill style={{background: '#111'}}>
      <HeroSetShot def={def} angle={P.angle} hour={(P.hour || undefined) as never} t={t} camera={P.cam} characters={P.cam ? chars(P.cam) : (cam) => chars(cam)} />
      {debug && P.cam && <CrowdDebug plan={plan} cam={P.cam} />}
      {grid && <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {Array.from({length: 9}, (_, i) => <g key={i}><line x1={i * 135} y1={0} x2={i * 135} y2={1920} stroke="#0008" strokeWidth={1} /><text x={i * 135 + 4} y={24} fontSize={20} fill="#fff" stroke="#000" strokeWidth={3} paintOrder="stroke">{i * 135}</text></g>)}
        {Array.from({length: 20}, (_, i) => <g key={i}><line x1={0} y1={i * 100} x2={1080} y2={i * 100} stroke="#0008" strokeWidth={1} /><text x={4} y={i * 100 - 4} fontSize={20} fill="#fff" stroke="#000" strokeWidth={3} paintOrder="stroke">{i * 100}</text></g>)}
      </svg>}
      {label && (
        <div style={{position: 'absolute', left: 36, top: 150, width: 860, fontFamily: 'Montserrat, Arial', color: '#fff', textShadow: '0 2px 6px #000, 0 0 3px #000'}}>
          <div style={{fontSize: 34, fontWeight: 800}}>{P.title}</div>
          <div style={{fontSize: 23, fontWeight: 600, marginTop: 6}}>{plan.quiet ? 'The planner says QUIET: nobody is added.' : crowd ? lines[0] : 'Before: the same shot with nobody in it.'}</div>
          {plan.quiet && plan.why.map((w, i) => <div key={i} style={{fontSize: 21, marginTop: 6}}>{w}</div>)}
        </div>
      )}
    </AbsoluteFill>
  );
  return people ? <LampstandStyle people={people}>{page0}</LampstandStyle> : page0;
};
