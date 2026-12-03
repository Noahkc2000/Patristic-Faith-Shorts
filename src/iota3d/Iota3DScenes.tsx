import React from 'react';
import {Img, random, staticFile} from 'remotion';
import {C} from '../theme';
import {ramp} from '../lib/anim';
import {Cam, CamKey} from '../components/Cam';
import {Person, Look} from '../characters/Person';
import {BISHOP_HIST, EMPEROR} from '../characters/cast';
import {Camera3D} from '../lib/camera3d';
import {useSetCamera} from '../sets/SetShot';
import {Dim} from '../sets/SetTests';
import {crowdLook} from '../moral/MoralProps';
import {GospelHeld} from '../moral/MoralV2Scenes';
import {Glow, Shade} from '../god2/God2Scenes';
import {ARIUS, ATHAN, GreekWord, Translit, S25, Times, ShotProps} from '../iota/IotaScenes';
import exileTrack from '../../public/iota/bg/exile_night.json';
import {BgVideo} from '../god2/God2Scenes';
import {ISRAELITE_MAN, ISRAELITE_YOUTH} from '../characters/cast';

/* "One Letter" in 3D (option A): Blender 5.2 sets rendered once in Cycles (static cameras; the 2D camera moves on top, Part 8),
   the channel's 2D rig placed at real floor points with the SAME camera (cam.placePerson), hue-neutral dimming in dim rooms. */
const INK = C.ink;
const lin = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));

/** A 3D set shot: the Blender still inside the 2D camera, characters placed with the set's camera JSON. */
const Set3D: React.FC<{dir: string; t: number; keys: CamKey[]; shake?: [number, number, number][]; children?: (cam: Camera3D) => React.ReactNode; over?: React.ReactNode}> = ({dir, t, keys, shake, children, over}) => {
  const cj = useSetCamera(dir);
  if (!cj) return null;
  const cam = Camera3D.fromBlender(cj, 0);
  return (
    <g>
      <Cam t={t} keys={keys} shake={shake}>
        <foreignObject x={0} y={0} width={1080} height={1920}><Img src={staticFile(`sets/${dir}/bg/0001.png`)} style={{width: 1080, height: 1920, display: 'block'}} /></foreignObject>
        {children && children(cam)}
      </Cam>
      {over}
    </g>
  );
};
type P3 = {x: number; y: number; scale: number; depth: number; visible: boolean};
const sortFar = <T extends {p: P3}>(arr: T[]) => arr.filter((q) => q.p.visible).sort((a, b) => b.p.depth - a.p.depth);

/* ---- the bishops of Nicaea: bare-headed, phelonion + omophorion, every face different, NO halos ---- */
export const NICAEA_BISHOPS: Look[] = [
  {...BISHOP_HIST, beardColor: '#D8D2C6', hair: '#D8D2C6', face: {eyeShape: 'deep', nose: 'long', stache: 'full', lines: true}},
  {...BISHOP_HIST, phelonion: '#C9B48A', beard: 'pointed', beardColor: '#4A3A2C', hair: '#4A3A2C', hairStyle: 'short', face: {eyeShape: 'almond', nose: 'hook', stache: 'thin'}},
  {...BISHOP_HIST, phelonion: '#2F4A6A', beard: 'long', beardColor: '#9A9288', face: {eyeShape: 'round', nose: 'button', stache: 'droop', lines: true}},
  {...BISHOP_HIST, phelonion: '#6A4A2A', beard: 'short', beardColor: '#2A2420', hair: '#2A2420', hairStyle: 'short', skin: '#B98A5E', skinShade: '#9A6E48', face: {eyeShape: 'round', nose: 'long', stache: 'full'}},
  {...BISHOP_HIST, phelonion: '#7A1F1F', beard: 'forked', beardColor: '#BDB5AA', face: {eyeShape: 'deep', nose: 'dot', stache: 'droop', hollow: true}},
  {...BISHOP_HIST, phelonion: '#E8DCC0', beard: 'medium', beardColor: '#6A5A4A', hair: '#6A5A4A', face: {eyeShape: 'almond', nose: 'button', stache: 'thin', lines: true}},
  {...BISHOP_HIST, phelonion: '#4E6A3A', beard: 'long', beardColor: '#EDEAE4', hair: '#EDEAE4', face: {eyeShape: 'round', eyeGap: 40, nose: 'hook', stache: 'full', lines: true}},
  {...BISHOP_HIST, phelonion: '#8A6A9A', beard: 'pointed', beardColor: '#5A4A3A', hair: '#5A4A3A', skin: '#C99A70', skinShade: '#A87C54', face: {eyeShape: 'deep', eyeGap: 48, nose: 'long', stache: 'thin'}},
];
const CONSTANTINE: Look = {...EMPEROR, beard: 'none', face: {eyeShape: 'round', eyeGap: 48, nose: 'long', brow: 0.9}};
const CONSTANTIUS: Look = {...EMPEROR, beard: 'none', robe: '#4A2A5E', robeShade: '#341E43', chlamys: '#5B2A6E', hair: '#3A2A1C', face: {eyeShape: 'almond', eyeGap: 44, nose: 'dot'}};
// bishops standing in front of their benches along both walls (hall coordinates, metres)
const BENCH: [number, number, number][] = [[-4.3, 8.0, 0], [4.3, 8.6, 1], [-4.3, 10.4, 2], [4.3, 11.2, 3], [-4.3, 12.8, 4], [4.3, 13.6, 5], [-4.3, 15.2, 6], [4.3, 16.2, 7],
  [-4.3, 17.6, 1], [4.3, 18.6, 3], [-4.3, 20.0, 5], [4.3, 21.0, 0]];
const TitleCard: React.FC<{place: string; year: string; o: number}> = ({place, year, o}) => (
  <g opacity={o}>
    <rect x={190} y={1300} width={700} height={150} rx={14} fill="#1B1611" opacity={0.72} />
    <text x={540} y={1370} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={60} fill="#F2D27A" letterSpacing={6}>{place}</text>
    <text x={540} y={1425} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={40} fill="#EFE3C8" letterSpacing={4}>{year}</text>
  </g>
);

/* S8 (21.0–22.1 s) the hall at Nicaea, high and wide: bishops before their benches, the Gospel enthroned, the emperor at the side */
export const C8: React.FC<ShotProps> = ({t, T}) => (
  <Set3D dir="council_A" t={t} keys={[{t: T.in325, x: 540, y: 1000, z: 1.0}, {t: T.church, x: 540, y: 1040, z: 1.08, ease: 'sine'}]}
    over={<PlaceTitle place="NICAEA" year="AD 325" o={ramp(t, T.in325 + 0.05, T.in325 + 0.25)} />}>
    {(cam) => (
      <Dim id="c8dim" k={0.94}>
        {sortFar([...BENCH.map(([x, y, i], k) => ({k, i, x, p: cam.placePerson([x, y])})), {k: 99, i: -1, x: 2.0, p: cam.placePerson([2.0, 20.6])}]).map(({k, i, x, p}) =>
          i < 0 ? <Person key="emp" look={CONSTANTINE} x={p.x} y={p.y} scale={p.scale} t={t} seed={190} turn={-0.4} lookX={-0.5} pose="idle" expression="neutral" />
            : <Person key={k} look={NICAEA_BISHOPS[(i + k) % 8]} x={p.x} y={p.y} scale={p.scale} t={t + k} seed={180 + k} turn={x < 0 ? 0.45 : -0.45} lookX={x < 0 ? 0.5 : -0.5} pose="idle" expression={k % 3 ? 'neutral' : 'serene'} />)}
      </Dim>
    )}
  </Set3D>
);
/* S9 (22.1–24.9 s) low angle: the presiding bishop raises the written confession; the Gospel enthroned behind; Constantine on his low stool side */
export const C9: React.FC<ShotProps> = ({t, T}) => {
  const raise = ramp(t, T.oneWord - 0.25, T.oneWord + 0.35);
  return (
    <Set3D dir="council_B" t={t} keys={[{t: T.church, x: 560, y: 1080, z: 1.0}, {t: T.oneWord - 0.1, x: 540, y: 1060, z: 1.06, ease: 'sine'}, {t: T.oneWord + 0.4, x: 470, y: 1000, z: 1.3, ease: 'cubic'}, {t: T.homo2, z: 1.33, ease: 'sine'}]}>
      {(cam) => {
        const pres = cam.placePerson([-0.7, 18.2]);
        const others = sortFar([[-4.3, 17.6, 1], [-4.3, 20.0, 5], [4.3, 18.6, 3], [4.3, 21.0, 0], [-3.4, 21.6, 6], [3.3, 22.3, 2]].map(([x, y, i], k) => ({k, i, x, p: cam.placePerson([x, y])})));
        const emp = cam.placePerson([2.0, 20.6]);
        return (
          <Dim id="c9dim" k={0.95}>
            {others.map(({k, i, x, p}) => <Person key={k} look={NICAEA_BISHOPS[i]} x={p.x} y={p.y} scale={p.scale} t={t + k} seed={200 + k} turn={x < 0 ? 0.4 : -0.4} lookX={x < 0 ? 0.4 : -0.4} lookY={-0.15} pose="idle" expression="serene" />)}
            {emp.visible && <Person look={CONSTANTINE} x={emp.x} y={emp.y} scale={emp.scale} t={t} seed={190} turn={-0.5} lookX={-0.6} lookY={-0.1} pose="idle" expression="neutral" />}
            {pres.visible && <Person look={NICAEA_BISHOPS[0]} x={pres.x} y={pres.y} scale={pres.scale} t={t} seed={191} turn={0.3} lookX={0.2} lookY={-0.25} pitch={-0.1} expression="serene"
              hands={raise > 0 ? {l: [-120, -330], r: [lin(150, 190, raise), lin(-420, -690, raise)]} : undefined}
              hold={raise > 0 ? {r: <ScrollUp />} : undefined} />}
          </Dim>
        );
      }}
    </Set3D>
  );
};
const ScrollUp: React.FC = () => (
  <g transform="translate(0 -70) rotate(-8) scale(2.6)">
    <rect x={-30} y={-22} width={60} height={44} fill="#F2E6C8" stroke={INK} strokeWidth={4} />
    <rect x={-38} y={-26} width={12} height={52} rx={6} fill="#C9A26A" stroke={INK} strokeWidth={4} />
    <rect x={26} y={-26} width={12} height={52} rx={6} fill="#C9A26A" stroke={INK} strokeWidth={4} />
    {[-10, 0, 10].map((ly) => <line key={ly} x1={-18} x2={18} y1={ly} y2={ly} stroke="#8A6A44" strokeWidth={3} />)}
  </g>
);
/* S17 (37.5–38.8 s) "Harmless, right?" — side angle across the benches: a compromising bishop shrugs among his neighbours */
export const C17: React.FC<ShotProps> = ({t, T}) => (
  <Set3D dir="council_C" t={t} keys={[{t: T.harmless, x: 640, y: 1000, z: 1.75}, {t: T.wrong, x: 650, y: 990, z: 1.82, ease: 'sine'}]}>
    {(cam) => (
      <Dim id="c17dim" k={0.95}>
        {sortFar([[-4.3, 12.4, 2], [-4.3, 13.9, 4], [-4.3, 15.4, 7], [-4.3, 16.9, 5]].map(([x, y, i], k) => ({k, i, p: cam.placePerson([x, y])}))).map(({k, i, p}) =>
          <Person key={k} look={NICAEA_BISHOPS[i]} x={p.x} y={p.y} scale={p.scale} t={t + k} seed={210 + k} turn={0.35} lookX={k === 1 ? 0.6 : 0.2}
            pose={k === 1 ? 'shrug' : 'idle'} expression={k === 1 ? 'confused' : k === 2 ? 'concern' : 'neutral'} />)}
      </Dim>
    )}
  </Set3D>
);
/* S23 (50.9–52.7 s) "One bishop wouldn't bend": before the Arian emperor Constantius the bishops bow their heads; Athanasius stands upright */
export const C23: React.FC<ShotProps> = ({t, T}) => (
  <Set3D dir="council_C" t={t} keys={[{t: T.bishop, x: 520, y: 1100, z: 1.0}, {t: T.bend - 0.1, x: 540, y: 1100, z: 1.04, ease: 'sine'}, {t: T.bend + 0.25, x: 380, y: 1060, z: 1.42, ease: 'expo'}, {t: T.athan, z: 1.45, ease: 'sine'}]}>
    {(cam) => {
      const emp = cam.placePerson([-2.9, 17.0]);
      const bowed = sortFar([[-3.2, 14.9, 1], [-2.6, 14.0, 3], [-3.5, 13.2, 2], [-3.9, 15.7, 6]].map(([x, y, i], k) => ({k, i, p: cam.placePerson([x, y])})));
      const ath = cam.placePerson([-1.0, 12.1]);
      return (
        <Dim id="c23dim" k={0.93}>
          {emp.visible && <Person look={CONSTANTIUS} x={emp.x} y={emp.y} scale={emp.scale} t={t} seed={230} turn={0.5} lookX={0.6} pose="idle" expression="stern" />}
          {bowed.map(({k, i, p}) => <Person key={k} look={NICAEA_BISHOPS[i]} x={p.x} y={p.y} scale={p.scale} t={t + k} seed={231 + k} turn={-0.3} lookX={-0.3} lookY={0.8} pitch={0.6} tilt={-14} expression="ashamed" pose="idle" />)}
          {ath.visible && <Person look={ATHAN} x={ath.x} y={ath.y} scale={ath.scale} t={t} seed={220} build={0.9} turn={-0.2} lookX={-0.5} lookY={0} expression="stern" pose="book" hold={{l: <GospelHeld />}} />}
        </Dim>
      );
    }}
  </Set3D>
);
/* ---- Athanasius's cell in exile ---- */
/** The candle-lit insert on his desk (S2 "Listen"): no one on screen, the quiet beat before the words. */
export const C2: React.FC<ShotProps> = ({t, T}) => (
  <Set3D dir="athan_close" t={t} keys={[{t: T.listen, x: 540, y: 960, z: 1.05}, {t: T.homo1, x: 540, y: 940, z: 1.12, ease: 'sine'}]} />
);
const athanAt = (cam: Camera3D, xy: [number, number]) => cam.placePerson(xy);
/** S24 (52.7–54.1 s) St. Athanasius in his cell by the dusk window, name card. */
export const C24: React.FC<ShotProps> = ({t, T}) => (
  <Set3D dir="athan_ms" t={t} keys={[{t: T.athan, x: 600, y: 1000, z: 1.04}, {t: T.exiled, x: 640, y: 1000, z: 1.12, ease: 'sine'}]}>
    {(cam) => {
      const p = athanAt(cam, [0.0, 0.95]);
      return p.visible ? (
        <g>
          <Glow x={p.x - 120 * p.scale / 0.5} y={p.y - 560 * p.scale} r={460 * p.scale / 0.5} o={0.45} />
          <Dim id="c24dim" k={0.8}><Person look={ATHAN} x={p.x} y={p.y} scale={p.scale} t={t} seed={220} build={0.9} turn={-0.35} lookX={-0.4} lookY={0.2} expression="solemn" pose="book" hold={{l: <GospelHeld />}} /></Dim>
        </g>
      ) : null;
    }}
  </Set3D>
);
/** S18 (38.8–39.8 s) "Wrong." — Athanasius looks up, stern, punch-in + flash (narration; his mouth stays closed). */
export const C18: React.FC<ShotProps> = ({t, T}) => (
  <Set3D dir="athan_mcu" t={t} keys={[{t: T.wrong, x: 600, y: 1000, z: 1.0}, {t: T.wrong + 0.18, x: 640, y: 940, z: 1.14, ease: 'expo'}, {t: T.similar2, z: 1.16, ease: 'sine'}]} shake={[[T.wrong + 0.05, 6, 0.25]]}>
    {(cam) => {
      const p = athanAt(cam, [-0.05, 0.95]);
      return p.visible ? (
        <g>
          <Glow x={p.x - 160 * p.scale / 0.5} y={p.y - 560 * p.scale} r={420 * p.scale / 0.5} o={0.5} />
          <Dim id="c18dim" k={0.82}><Person look={ATHAN} x={p.x} y={p.y} scale={p.scale} t={t} seed={220} build={0.9} turn={-0.15} lookX={-0.1} lookY={-0.1} expression="stern" pose="stop" /></Dim>
        </g>
      ) : null;
    }}
  </Set3D>
);
/** S27 (58.8–60.7 s) "Why fight over one letter?" — Athanasius by candlelight, hand to chin. */
export const C27: React.FC<ShotProps> = ({t, T}) => (
  <Set3D dir="athan_mcu" t={t} keys={[{t: T.why, x: 560, y: 1000, z: 1.0, r: 1}, {t: T.because, x: 580, y: 990, z: 1.06, r: 0, ease: 'sine'}]}>
    {(cam) => {
      const p = athanAt(cam, [-0.05, 0.95]);
      return p.visible ? (
        <g>
          <Glow x={p.x - 160 * p.scale / 0.5} y={p.y - 560 * p.scale} r={420 * p.scale / 0.5} o={0.5} />
          <Dim id="c27dim" k={0.82}><Person look={ATHAN} x={p.x} y={p.y} scale={p.scale} t={t} seed={220} build={0.9} turn={-0.35} lookX={-0.5} lookY={0.35} pitch={0.2} expression="thinking" pose="thinkChin" /></Dim>
        </g>
      ) : null;
    }}
  </Set3D>
);
/* ---- present-day Sunday Liturgy (modern parishioners only here) ---- */
const FACING_EAST: [number, number][] = [[-1.4, 7.4], [0.2, 7.9], [1.4, 7.0], [-0.6, 6.0], [0.9, 5.6], [-1.8, 5.2], [1.9, 8.6]];
export const C33: React.FC<ShotProps> = ({t, T}) => {
  const rev = t >= T.ofOne - 0.05;
  const txt = ramp(t, T.ofOne - 0.05, T.ofOne + 0.3);
  if (!rev) {
    return (
      <Set3D dir="nave_icon" t={t} keys={[{t: T.every, x: 560, y: 1080, z: 1.05}, {t: T.ofOne, x: 600, y: 1060, z: 1.14, ease: 'sine'}]}>
        {(cam) => <Dim id="c33a" k={0.95}>{sortFar(FACING_EAST.map((xy, i) => ({i, p: cam.placePerson(xy)}))).map(({i, p}) =>
          <Person key={i} look={crowdLook(i + 1)} back x={p.x} y={p.y} scale={p.scale} t={t + i} seed={140 + i} pose="idle" />)}</Dim>}
      </Set3D>
    );
  }
  return (
    <Set3D dir="nave_people" t={t} keys={[{t: T.ofOne - 0.05, x: 540, y: 1060, z: 1.12}, {t: T.oneEnd, x: 540, y: 1040, z: 1.2, ease: 'sine'}]}
      over={<g opacity={txt} style={{filter: 'drop-shadow(0 3px 8px rgba(0,0,0,0.9))'}}>
        <text x={540} y={520} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={62} fill="#FFF1C4" stroke="#1B1611" strokeWidth={7} paintOrder="stroke">“of one essence with the Father”</text>
        <text x={540} y={600} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={56} fill="#F2D27A" stroke="#1B1611" strokeWidth={6} paintOrder="stroke">ὁμοούσιον τῷ Πατρί</text>
        <text x={540} y={648} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={28} fill="#E8D8B0" stroke="#1B1611" strokeWidth={5} paintOrder="stroke">THE NICENE CREED</text>
      </g>}>
      {(cam) => <Dim id="c33b" k={0.96}>{sortFar(FACING_EAST.map((xy, i) => ({i, p: cam.placePerson(xy)}))).map(({i, p}) =>
        <Person key={i} look={crowdLook(i + 1)} x={p.x} y={p.y} scale={p.scale} t={t + i} seed={140 + i} turn={(random(`tn${i}`) - 0.5) * 0.5} lookY={-0.15}
          expression="serene" pose={i % 3 === 0 ? 'handOnHeart' : 'idle'} />)}</Dim>}
    </Set3D>
  );
};
/* ---- Alexandria, AD 300s: the nature engine's harbour (real perspective sea, the Pharos, a Roman merchant ship on a spring) ---- */
/** Borderless place/year title: lettering with a soft shadow, no box (the boxed card read as a frame). */
const PlaceTitle: React.FC<{place: string; year: string; o: number; y?: number}> = ({place, year, o, y = 1290}) => (
  <g opacity={o} style={{filter: 'drop-shadow(0 4px 10px rgba(0,0,0,0.75))'}}>
    <text x={540} y={y} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={76} fill="#F6DC86" stroke="#1B1611" strokeWidth={8} paintOrder="stroke" letterSpacing={8}>{place}</text>
    <text x={540} y={y + 62} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={44} fill="#FFF4DC" stroke="#1B1611" strokeWidth={6} paintOrder="stroke" letterSpacing={6}>{year}</text>
  </g>
);
export const C5: React.FC<ShotProps> = ({t, T}) => (
  <g>
    <Cam t={t} keys={[{t: T.in300, x: 540, y: 960, z: 1.04}, {t: T.priest, x: 520, y: 980, z: 1.1, ease: 'sine'}]}>
      <BgVideo src="iota/bg/alexandria.mp4" from={T.in300} />
    </Cam>
    <PlaceTitle place="ALEXANDRIA" year="AD 300s" o={ramp(t, T.in300 + 0.05, T.in300 + 0.2)} />
  </g>
);
/** Arius teaching on the quay (the same harbour behind him: the Pharos, the ship), two listeners in period dress. */
export const C6: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.priest, x: 430, y: 1460, z: 1.32}, {t: T.arius - 0.05, x: 420, y: 1450, z: 1.36, ease: 'sine'}, {t: T.arius + 0.25, x: 360, y: 1400, z: 1.62, ease: 'expo'}, {t: T.taught, z: 1.65, ease: 'sine'}]}>
    <BgVideo src="iota/bg/alexandria.mp4" from={T.in300} />
    <Person look={{...ISRAELITE_MAN, robe: '#8A6A4A', robeShade: '#6A5038'}} x={640} y={1905} scale={0.72} t={t + 1} seed={173} back pose="idle" />
    <Person look={ARIUS} x={330} y={1850} scale={0.78} t={t} seed={171} build={0.88} turn={0.35} lookX={0.5} lookY={0.05} expression="stern" poses={[[-1, 'idle'], [T.priest + 0.2, 'explain']]} />
    <Person look={{...ISRAELITE_YOUTH, robe: '#7A5A3A', robeShade: '#5E442C', sleeveColor: '#7A5A3A', hair: '#2A1E16'}} x={520} y={1960} scale={0.8} t={t} seed={172} turn={-0.5} lookX={-0.6} lookY={-0.1} pose="idle" expression="curious" />
  </Cam>
);
/* S10 (24.9–26.3 s) "homoousios": the presiding bishop holds the written confession open toward the hall; the word is on it.
   Low angle, the hall soft behind him (shallow depth of field). Both hands grip the rollers (no floating scroll). */
const OpenScroll: React.FC<{p: number}> = ({p}) => (
  <g transform="translate(-180 -10)">
    <rect x={-170} y={-100} width={340} height={200} fill="#F1E4C2" stroke={INK} strokeWidth={5} />
    <rect x={-170} y={-100} width={340} height={200} fill="url(#scrollShade)" />
    {[-178, 178].map((x) => <g key={x}><rect x={x - 10} y={-116} width={20} height={232} rx={10} fill="#B98A52" stroke={INK} strokeWidth={5} />
      <circle cx={x} cy={-120} r={12} fill="#8A5E30" stroke={INK} strokeWidth={4} /><circle cx={x} cy={120} r={12} fill="#8A5E30" stroke={INK} strokeWidth={4} /></g>)}
    <GreekWord x={0} y={6} word="homo" p={p} size={58} />
    <text x={0} y={46} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={700} fontSize={20} fill="#6A4A2E" opacity={Math.min(1, p * 1.5)}>HOMOOUSIOS</text>
    <text x={0} y={74} textAnchor="middle" fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={20} fill="#6A4A2E" opacity={Math.min(1, p * 1.5)}>“of one essence”</text>
    <text x={0} y={-62} textAnchor="middle" fontFamily="'EB Garamond', serif" fontSize={16} fill="#7A5A3A" opacity={0.75}>ΠΙΣΤΕΥΟΜΕΝ ΕΙΣ ΕΝΑ ΘΕΟΝ</text>
  </g>
);
export const C10: React.FC<ShotProps> = ({t, T}) => {
  const p = ramp(t, T.homo2 - 0.05, T.homo2 + 0.55);
  return (
    <Cam t={t} keys={[{t: T.homo2, x: 540, y: 960, z: 1.0}, {t: T.same, x: 540, y: 950, z: 1.05, ease: 'sine'}]}>
      <defs><linearGradient id="scrollShade" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity={0.12} /><stop offset="0.5" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.12} /></linearGradient></defs>
      <foreignObject x={-60} y={-60} width={1200} height={2040}><Img src={staticFile('sets/council_B/bg/0001.png')} style={{width: 1200, height: 2040, display: 'block', filter: 'blur(9px) brightness(0.92)'}} /></foreignObject>
      <Glow x={540} y={900} r={700} o={0.35} />
      {/* medium close-up: he holds the confession open at his chest, toward the hall */}
      <Person look={NICAEA_BISHOPS[0]} x={540} y={1950} scale={2.0} t={t} seed={191} lookX={0} lookY={0.05} expression="serene"
        hands={{l: [-180, -360], r: [180, -360]}} handShape={{l: 'grip', r: 'grip'}} hold={{r: <OpenScroll p={p} />}} />
    </Cam>
  );
};
/* S14 (32.1–33.6 s) "homoiousios": overhead on a scribe's table — the compromise formula, signed and sealed (3D insert) */
export const C14: React.FC<ShotProps> = ({t, T}) => (
  <Set3D dir="council_D" t={t} keys={[{t: T.homoi2, x: 540, y: 900, z: 1.0}, {t: T.notSame, x: 540, y: 880, z: 1.12, ease: 'sine'}]}>
    {() => (
      <g style={{mixBlendMode: 'multiply'}}>
        <GreekWord x={540} y={790} word="homoi" size={128} col="#2A1A10" glow={ramp(t, T.homoi2 + 0.5, T.homoi2 + 0.9)} lift={ramp(t, T.homoi2 + 0.6, T.homoi2 + 1.0) * 14} />
        <Translit x={540} y={880} text="HOMOIOUSIOS" hi={[4, 5]} sub="“of similar essence”" />
        {[[300, 1120, 1], [520, 1170, 0.8], [330, 1240, 0.9]].map(([x, y, k], i) => (
          <path key={i} d={`M ${x} ${y} q 30 -40 60 0 t 60 0 q 20 -30 40 -6 t 50 4 q 18 -24 ${40 * k} 0`} stroke="#3A2618" strokeWidth={4} fill="none" strokeLinecap="round" />
        ))}
        <text x={300} y={1080} fontFamily="'EB Garamond', serif" fontStyle="italic" fontSize={30} fill="#5A3E26">subscripsi —</text>
      </g>
    )}
  </Set3D>
);
/* S25a (54.1–55.0 s) "exiled…": by night Athanasius's ship slips out of Alexandria under the Pharos fire (engine), his small dark
   figure at the stern rail looking back at the city; then the map counts the five exiles fast. */
const EXILE_SPLIT = 0.88;
export const C25: React.FC<ShotProps> = ({t, T}) => {
  if (t < T.exiled + EXILE_SPLIT) {
    const tr = (exileTrack as {x: number; y: number; scale: number}[]);
    const k = tr[Math.min(tr.length - 1, Math.max(0, Math.round((t - T.exiled) * 30)))];
    return (
      <Cam t={t} keys={[{t: T.exiled, x: 520, y: 1000, z: 1.05}, {t: T.exiled + EXILE_SPLIT, x: 480, y: 980, z: 1.22, ease: 'sine'}]}>
        <BgVideo src="iota/bg/exile_night.mp4" from={T.exiled} />
        <Dim id="exdim" k={0.35}>
          <Person look={ATHAN} x={k.x} y={k.y} scale={k.scale * 1.7 / 25 * 300 / 780} t={t} seed={220} back pose="idle" />
        </Dim>
      </Cam>
    );
  }
  const t0 = T.exiled + EXILE_SPLIT;
  const warped = t0 + (t - t0) * 1.9;                // the five arcs land within the remaining second
  return <S25 t={warped} T={{...T, exiled: t0}} />;
};
export {Shade};
