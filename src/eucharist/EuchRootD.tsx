import React from 'react';
import {AbsoluteFill, Audio, Composition, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {LampRig, LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import {lightPlan} from '../engine/light/LightPlan';
import {Lit} from '../engine/light/LightKit';
import {APOSTLE_BODIES, ARGUER_A, ARGUER_B, ARGUER_C, BREAD_MAN, HELPER, IGNATIUS, JESUS, OLD_WOMAN, PETER_L, PRESIDER, READER, SOLDIER_1, SOLDIER_2, crowdPerson, romePerson} from './EuchCast';
import {GROUPS} from './euchTimes';
import {EuchShotsD} from './EuchSynD';
/* The test compositions of group D of the eucharist video (docs/eucharist/build_brief.md). One file per builder, so two builders
   never edit the same registration file. Included once from src/Root.tsx.
     EuchCastSheet   THE CAST of the whole video on a plain grey ground, front view, with names. One frame a page:
                     frames 0 to 2 = everybody whole (the Twelve; Capernaum; AD 110 and AD 155), frames 3 to 9 = the same people close, six a page.
     EuchDTest       group D's two stretches one after the other (frames 651 to 893, then 1181 to 1717), with the voice. Not part of the video. */
type Body = Partial<LampRigProps> & {look: LampRigProps['look']};
type Who = {name: string; body: Body; seed: number};
const holy = {holy: true} as Partial<LampRigProps>;
const AP_NAMES = ['ANDREW', 'JOHN (youngest)', 'APOSTLE 3', 'APOSTLE 4', 'APOSTLE 5', 'APOSTLE 6', 'APOSTLE 7', 'APOSTLE 8', 'APOSTLE 9', 'APOSTLE 10', 'APOSTLE 11'];
const CROWD_PICK = [0, 1, 2, 3, 4, 6, 7, 10, 13, 8], ROME_PICK = [0, 1, 2, 3, 9, 10];
const PAGES: Who[][] = [
  [{name: 'JESUS', body: {look: JESUS, ...holy}, seed: 1}, {name: 'PETER', body: {look: PETER_L, build: 1.12, heightK: 0.99, ...holy} as Body, seed: 2},
    ...APOSTLE_BODIES.map((b, i) => ({name: AP_NAMES[i], body: {...b, ...holy} as Body, seed: 10 + i}))],
  [{name: 'ARGUER A (35)', body: ARGUER_A as Body, seed: 31}, {name: 'ARGUER B (55)', body: ARGUER_B as Body, seed: 32}, {name: 'ARGUER C', body: ARGUER_C as Body, seed: 33}, {name: 'BREAD MAN', body: BREAD_MAN as Body, seed: 34},
    ...CROWD_PICK.map((k, i) => ({name: `CROWD ${k}`, body: crowdPerson(k) as Body, seed: 40 + i}))],
  [{name: 'IGNATIUS', body: {...IGNATIUS, ...holy} as Body, seed: 61}, {name: 'SOLDIER 1', body: SOLDIER_1 as Body, seed: 62}, {name: 'SOLDIER 2', body: SOLDIER_2 as Body, seed: 63},
    {name: 'PRESIDER', body: PRESIDER as Body, seed: 64}, {name: 'READER', body: READER as Body, seed: 65}, {name: 'HELPER', body: HELPER as Body, seed: 66}, {name: 'OLD WOMAN', body: OLD_WOMAN as Body, seed: 67},
    ...ROME_PICK.map((k, i) => ({name: `ROME ${k}`, body: romePerson(k) as Body, seed: 70 + i}))],
];
const ALL: Who[] = PAGES.flat();
export const CAST_PAGES = 3 + Math.ceil(ALL.length / 6);
const Name: React.FC<{x: number; y: number; text: string; size?: number}> = ({x, y, text, size = 24}) => <text x={x} y={y} textAnchor="middle" fontFamily="Montserrat, Arial, sans-serif" fontWeight={800} fontSize={size} fill="#1B1611" stroke="#E8E4DC" strokeWidth={6} paintOrder="stroke">{text}</text>;
/** the sheet's one light: a plain high sun from the front left, the same on everyone */
const SHEET_PLAN = lightPlan({view: {f: 1883, horizon: 700, cx: 540, camH: 1.6, heading: 0}, from: {az: 35, height: 42, kind: 'sun'}});
const L = (el: React.ReactNode) => <Lit plan={SHEET_PLAN} at={{X: 0, Z: 6}} shadow={false} edge={2}>{el}</Lit>;
const EuchCastSheet: React.FC = () => {
  const f = useCurrentFrame(), t = 1.3;
  let body: React.ReactNode;
  if (f < 3) {
    const people = PAGES[f], cols = 5, rows = Math.ceil(people.length / cols);
    body = people.map((w, i) => {
      const r = Math.floor(i / cols), inRow = r === rows - 1 ? people.length - r * cols : cols, c = i - r * cols, x = 540 + (c - (inRow - 1) / 2) * 205, y = 730 + r * 560;
      return <g key={i}>{L(<LampRig {...(w.body as LampRigProps)} x={x} y={y} scale={0.6} t={t} seed={w.seed} />)}<Name x={x} y={y + 44} text={w.name} /></g>;
    });
  } else {
    const people = ALL.slice((f - 3) * 6, (f - 3) * 6 + 6);
    body = people.map((w, i) => {
      const c = i % 2, r = Math.floor(i / 2), x = 290 + c * 500, y0 = 250 + r * 540, age = (w.body as {age?: number}).age ?? 30, id = `cc${f}_${i}`;
      /* the height of the eyes above the feet, in rig units (measured on the whole-figure pages) */
      const eyes = age < 16 ? 400 + (age - 7) * 21.5 : 600 * ((w.body as {heightK?: number}).heightK ?? 1);
      return <g key={i}><clipPath id={id}><rect x={x - 245} y={y0} width={490} height={520} /></clipPath>
        <rect x={x - 245} y={y0} width={490} height={520} fill="#A9A7A2" />
        <g clipPath={`url(#${id})`}>{L(<LampRig {...(w.body as LampRigProps)} x={x} y={y0 + 235 + eyes * 1.5} scale={1.5} t={t} seed={w.seed} />)}</g>
        <Name x={x} y={y0 + 506} text={w.name} size={30} /></g>;
    });
  }
  return (
    <AbsoluteFill style={{background: '#9D9B96'}}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <rect x={0} y={0} width={1080} height={1920} fill="#9D9B96" />
        <LampstandStyle people="2027">{body}</LampstandStyle>
        <Name x={540} y={150} size={34} text={f < 3 ? ['EUCHARIST CAST 1: JESUS AND THE TWELVE', 'EUCHARIST CAST 2: CAPERNAUM', 'EUCHARIST CAST 3: AD 110 AND AD 155'][f] : `EUCHARIST CAST, CLOSE ${f - 2}`} />
      </svg>
    </AbsoluteFill>
  );
};

const D1 = GROUPS.D1, D2 = GROUPS.D2, LEN1 = D1[1] - D1[0], LEN2 = D2[1] - D2[0];
const EuchDTest: React.FC = () => {
  const f = useCurrentFrame(), frame = f < LEN1 ? D1[0] + f : D2[0] + (f - LEN1);
  return (
    <AbsoluteFill style={{backgroundColor: '#000'}}>
      <EuchShotsD frame={frame} />
      <Sequence from={0} durationInFrames={LEN1}><Audio src={staticFile('audio/eucharist.mp3')} startFrom={D1[0]} /></Sequence>
      <Sequence from={LEN1}><Audio src={staticFile('audio/eucharist.mp3')} startFrom={D2[0]} /></Sequence>
    </AbsoluteFill>
  );
};
export const EuchCompsD: React.FC = () => (
  <>
    <Composition id="EuchCastSheet" component={EuchCastSheet} durationInFrames={CAST_PAGES} fps={30} width={1080} height={1920} />
    <Composition id="EuchDTest" component={EuchDTest} durationInFrames={LEN1 + LEN2} fps={30} width={1080} height={1920} />
  </>
);
