/* Stage4Views (stage 4, 2026-12-25): ONE action, "a servant fills a stone jar with water" (John 2:7), in twelve VIEWS from the
   picture bank. Nothing here is used by a video. The same servant, the same jars, a morning courtyard; only the view changes. */
import React from 'react';
import {OtsShoulder} from '../../engine/OtsShoulder';
import {TrueHand} from '../../characters/HandModel';
import {KitProp} from '../../props/kit/PropKit';
import {Fig, H, HANG, INK, LONG, Mask, NO_MANTLE, STILL, Soft, W, Yard, cast, type FigP} from './Stage4Kit';

const T = 1.0;
const SERV = cast({sex: 'm', age: 26, role: 'servant', seed: 7701}, {...LONG, robe: '#B8894E', robeShade: '#94693A', sleeveColor: '#B8894E', ...NO_MANTLE, head: 'none', belt: '#4A2E1A'});
const MASTER = cast({sex: 'm', age: 55, cls: 'wealthy', role: 'merchant', seed: 7702}, {...LONG, robe: '#5A6E8A', robeShade: '#42526A', sleeveColor: '#5A6E8A', himation: '#C9B58A', head: 'none'});
const WATER = '#9CC7D8', WATER_D = '#4F8494', CLAY = '#B9764A', CLAY_D = '#8E5432', CHALK = '#EDE8DC', CHALK_D = '#C9C2B2';

/** a thread of water from a lip to where it lands */
const Stream: React.FC<{from: [number, number]; to: [number, number]; w?: number}> = ({from, to, w = 16}) => { const c: [number, number] = [from[0] + (to[0] - from[0]) * 0.75, from[1] - 6];
  const d = `M ${from[0]} ${from[1]} Q ${c[0]} ${c[1]} ${to[0]} ${to[1]}`;
  return <g><path d={d} stroke={INK} strokeWidth={w + 7} fill="none" strokeLinecap="round" /><path d={d} stroke={WATER} strokeWidth={w} fill="none" strokeLinecap="round" /><path d={d} stroke="#E8F6F8" strokeWidth={w * 0.3} fill="none" strokeLinecap="round" opacity={0.8} /></g>; };
/** a clay water jar (28 cm by 36 cm at the servant's scale when k = 0.56) */
const ClayJar: React.FC<{x: number; y: number; k: number; rot: number}> = ({x, y, k, rot}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${k})`}>
    <path d="M -34 -150 Q -120 -110 -112 0 Q -104 110 0 130 Q 104 110 112 0 Q 120 -110 34 -150 Z" fill={CLAY} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -84 -40 Q -90 60 -30 104" fill="none" stroke={CLAY_D} strokeWidth={14} strokeLinecap="round" opacity={0.6} />
    <rect x={-40} y={-196} width={80} height={52} fill={CLAY} stroke={INK} strokeWidth={8} /><ellipse cx={0} cy={-196} rx={52} ry={15} fill={CLAY_D} stroke={INK} strokeWidth={8} />
    <ellipse cx={0} cy={-196} rx={34} ry={8} fill={WATER_D} />
  </g>
);
/** the servant stands behind the stone jar and tips the water jar he holds into it. (x, y) = his feet, s = his scale.
    From the front: body, the clay jar, his arms, then the stone jar in front of him. From behind: the stone jar, his arms and the
    clay jar first, his back over them. Both hands stay on their own side of the chest (the rig's arm does not reach across it). */
const Pouring: React.FC<{id: string; x: number; y: number; s: number; back?: boolean; jar?: boolean; cast?: boolean; fall?: number}> = ({id, x, y, s, back, jar = true, cast: sh = true, fall = -292}) => {
  const man: Omit<FigP, 'id'> = {...SERV, t: T, seed: 71, x, y, scale: s, ...STILL, acting: [[-1, 'neutral']], turn: back ? 0 : 0.3, pitch: 0.45, aim: [0.6, 0.8],
    hands: {l: [-14, -392], r: [118, -374]}, trueHand: {l: {kind: 'grip', roll: 70}, r: {kind: 'grip', roll: 110}}};
  const clay = <ClayJar x={x + 64 * s} y={y - 400 * s} k={0.56 * s} rot={100} />;
  const water = <Stream from={[x + 167 * s, y - 350 * s]} to={[x + 163 * s, y + fall * s]} w={13 * s} />;
  const stone = jar ? <KitProp id="stoneJar" x={x + 162 * s} groundY={y + 14 * s} k={s} exact shadow={sh} /> : null;
  return back
    ? <>{stone}<Fig id={`${id}a`} {...man} back layer="arms" feetHidden cast={false} />{clay}{water}<Fig id={id} {...man} back layer="body" cast={sh} /></>
    : <><Fig id={id} {...man} layer="body" cast={sh} />{clay}<Fig id={`${id}a`} {...man} layer="arms" feetHidden cast={false} />{stone}{water}</>;
};
const JarRow: React.FC<{xs: number[]; y: number; k: number}> = ({xs, y, k}) => <>{xs.map((x, i) => <KitProp key={i} id="stoneJar" x={x} groundY={y} k={k} exact />)}</>;
/** V01 · view.over-a-shoulder: over the master's shoulder we watch the servant pour */
const V01: React.FC = () => (
  <>
    <Yard uid="v01" />
    <JarRow xs={[300, 420]} y={1150} k={0.78} />
    <Pouring id="v01s" x={560} y={1240} s={0.9} />
    <OtsShoulder look={MASTER.look} t={T} side="left" scale={2.3} y={2960} blur={3} dim={0.3} seed={72} />
  </>
);
/** V02 · view.through-a-doorway: a frame inside the frame. From a dark room, through the arch, the bright yard and the servant */
const V02: React.FC = () => (
  <>
    <Yard uid="v02" floorY={1010} />
    <JarRow xs={[440, 530]} y={1060} k={0.56} />
    <Pouring id="v02s" x={560} y={1150} s={0.66} />
    <Mask d="M 290 1420 V 660 Q 290 380 540 380 Q 790 380 790 660 V 1420 Z" fill="#241C16" edge="#3A2E24" />
    <path d="M 290 1420 H 790 L 900 1700 H 180 Z" fill="#F0E0BC" opacity={0.16} />
  </>
);
/** V03 · view.from-inside-a-container: from inside the stone jar, looking up: the round mouth, his face, the water coming down at us */
const V03: React.FC = () => (
  <>
    <rect x={0} y={0} width={W} height={H} fill="#BFD8E4" />
    <Fig id="v03s" {...SERV} t={T} seed={73} x={400} y={2330} scale={2.6} {...STILL} {...HANG} acting={[[-1, 'neutral']]} pitch={0.8} aim={[0.4, 0.9]} cast={false} />
    <ClayJar x={850} y={500} k={1.5} rot={-128} />
    <path d="M 640 560 C 660 760 640 900 560 1040 L 380 1300 H 860 L 760 1040 C 740 900 720 760 716 600 Z" fill={WATER} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
    <path d="M 668 640 C 680 800 660 940 600 1080 L 520 1290" stroke="#E8F6F8" strokeWidth={22} fill="none" strokeLinecap="round" opacity={0.8} />
    {[[450, 1010, 20], [820, 960, 16], [880, 1110, 24], [400, 1150, 14]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} fill={WATER} stroke={INK} strokeWidth={5} />)}
    <Mask d="M 540 380 A 440 440 0 1 0 540.1 1260 A 440 440 0 1 0 540 380 Z" fill="#6E6A60" />
    <circle cx={540} cy={820} r={440} fill="none" stroke={CHALK} strokeWidth={40} /><circle cx={540} cy={820} r={462} fill="none" stroke={INK} strokeWidth={8} /><circle cx={540} cy={820} r={420} fill="none" stroke={INK} strokeWidth={6} />
    {[560, 660, 780, 920].map((r, i) => <circle key={i} cx={540} cy={820} r={r} fill="none" stroke="#3A372F" strokeWidth={12} opacity={0.5 - i * 0.08} />)}
  </>
);
/** V04 · view.from-straight-above: like a map. Six jar mouths in a row, five full; he stands over the sixth */
const V04: React.FC = () => (
  <>
    <rect x={0} y={0} width={W} height={H} fill="#C6A672" />
    {[0, 1, 2, 3, 4, 5, 6].map((r) => <path key={r} d={`M 0 ${200 + r * 260} H ${W}`} stroke="#000" strokeWidth={4} opacity={0.1} />)}{[0, 1, 2, 3].map((c) => <path key={c} d={`M ${170 + c * 270} 0 V ${H}`} stroke="#000" strokeWidth={4} opacity={0.08} />)}
    {[0, 1, 2, 3, 4, 5].map((i) => { const x = 230 + (i % 2) * 250, y = 430 + Math.floor(i / 2) * 290, full = i < 5; return (<g key={i}>
      <ellipse cx={x + 30} cy={y + 34} rx={112} ry={108} fill="#000" opacity={0.2} />
      <circle cx={x} cy={y} r={104} fill={CHALK} stroke={INK} strokeWidth={8} /><circle cx={x} cy={y} r={76} fill={full ? '#5E93A8' : '#2E3A40'} stroke={INK} strokeWidth={7} />
      {full && <path d={`M ${x - 46} ${y - 22} q 30 -30 70 -18`} stroke="#E8F6F8" strokeWidth={9} fill="none" strokeLinecap="round" opacity={0.8} />}
      {!full && <g><circle cx={x - 8} cy={y + 6} r={40} fill="#5E93A8" /><circle cx={x - 8} cy={y + 6} r={22} fill="none" stroke="#E8F6F8" strokeWidth={5} /><circle cx={x - 8} cy={y + 6} r={36} fill="none" stroke="#E8F6F8" strokeWidth={3} opacity={0.6} /></g>}
    </g>); })}
    {/* the servant from above: shoulders, head, two arms out to the water jar he tips over the last mouth */}
    <ellipse cx={792} cy={1050} rx={150} ry={112} fill="#000" opacity={0.2} />
    <path d="M 700 950 Q 600 960 560 1000 M 720 1090 Q 620 1090 566 1040" stroke={INK} strokeWidth={62} fill="none" strokeLinecap="round" /><path d="M 700 950 Q 600 960 560 1000 M 720 1090 Q 620 1090 566 1040" stroke="#B8894E" strokeWidth={48} fill="none" strokeLinecap="round" />
    <ellipse cx={770} cy={1020} rx={104} ry={150} fill="#B8894E" stroke={INK} strokeWidth={8} /><ellipse cx={756} cy={1020} rx={76} ry={80} fill={SERV.look.hair ?? '#2A1C12'} stroke={INK} strokeWidth={8} />
    <path d="M 700 1000 q -10 20 0 40" stroke={SERV.look.skin} strokeWidth={16} strokeLinecap="round" fill="none" />
    <g transform="translate(520 1020) rotate(-90)"><path d="M -30 -96 Q -100 -70 -94 6 Q -88 86 0 100 Q 88 86 94 6 Q 100 -70 30 -96 Z" fill={CLAY} stroke={INK} strokeWidth={8} /><ellipse cx={0} cy={-104} rx={44} ry={20} fill={CLAY_D} stroke={INK} strokeWidth={7} /></g>
    {[[560, 992], [566, 1046]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={24} fill={SERV.look.skin} stroke={INK} strokeWidth={6} />)}
    <path d="M 416 1020 H 470" stroke={INK} strokeWidth={22} strokeLinecap="round" /><path d="M 416 1020 H 470" stroke={WATER} strokeWidth={12} strokeLinecap="round" />
  </>
);
/** V05 · view.very-close: one thing fills the frame. The lip of his jar, the water breaking over it, the rim of the stone jar below */
const V05: React.FC = () => (
  <>
    <rect x={0} y={0} width={W} height={H} fill="#E9D9B4" />
    <ellipse cx={600} cy={1700} rx={640} ry={220} fill={CHALK} stroke={INK} strokeWidth={12} /><ellipse cx={600} cy={1720} rx={520} ry={160} fill="#2E3A40" stroke={INK} strokeWidth={10} />
    <ellipse cx={560} cy={1760} rx={300} ry={70} fill="#5E93A8" /><ellipse cx={560} cy={1760} rx={120} ry={26} fill="none" stroke="#E8F6F8" strokeWidth={7} /><ellipse cx={560} cy={1760} rx={220} ry={48} fill="none" stroke="#E8F6F8" strokeWidth={4} opacity={0.6} />
    <g transform="translate(200 230) rotate(118)">
      <path d="M -210 -380 Q -640 -260 -600 200 L 600 200 Q 640 -260 210 -380 Z" fill={CLAY} stroke={INK} strokeWidth={12} strokeLinejoin="round" />
      <rect x={-230} y={-600} width={460} height={240} fill={CLAY} stroke={INK} strokeWidth={12} /><ellipse cx={0} cy={-600} rx={280} ry={84} fill={CLAY_D} stroke={INK} strokeWidth={12} />
      <ellipse cx={0} cy={-600} rx={200} ry={52} fill={WATER_D} /><path d="M -40 -640 Q 120 -640 200 -600 Q 120 -552 -40 -560 Q 60 -600 -40 -640 Z" fill={WATER} />
      <path d="M -440 -100 Q -470 60 -400 180" fill="none" stroke={CLAY_D} strokeWidth={40} strokeLinecap="round" opacity={0.55} />
    </g>
    {/* the water breaks over the lower lip of the mouth and falls */}
    <path d="M 690 600 Q 604 690 600 840 Q 604 1240 566 1740" stroke={INK} strokeWidth={104} fill="none" strokeLinecap="round" /><path d="M 690 600 Q 604 690 600 840 Q 604 1240 566 1740" stroke={WATER} strokeWidth={86} fill="none" strokeLinecap="round" />
    <path d="M 664 640 Q 584 720 580 860 Q 584 1240 552 1640" stroke="#E8F6F8" strokeWidth={20} fill="none" strokeLinecap="round" opacity={0.85} />
    {[[720, 1180, 20], [470, 1380, 16], [690, 1500, 24], [440, 1620, 14]].map(([x, y, r], i) => <path key={i} d={`M ${x} ${y - r * 1.6} q ${r} ${r * 1.2} 0 ${r * 2.4} q ${-r} ${-r * 1.2} 0 ${-r * 2.4} z`} fill={WATER} stroke={INK} strokeWidth={5} />)}
  </>
);
/** V06 · view.small-in-a-huge-place: a small figure in a large place. The high wall, the long row, one man and his jar */
const V06: React.FC = () => (
  <>
    <Yard uid="v06" floorY={1360} />
    <path d="M 0 0 H 1080 V 520 L 0 980 Z" fill="#000" opacity={0.1} />
    <rect x={820} y={900} width={170} height={460} fill="#5E4630" /><path d="M 820 1360 V 960 Q 820 900 905 900 Q 990 900 990 960 V 1360" fill="none" stroke="#B79A68" strokeWidth={16} />
    <JarRow xs={[150, 232, 314, 396, 478]} y={1392} k={0.4} />
    <Pouring id="v06s" x={470} y={1420} s={0.4} />
  </>
);
/** V07 · view.cut-open: the jar opened so the inside is seen. The water level climbs toward the brim as he pours */
const V07: React.FC = () => { const x = 330, y = 1400, s = 1.5, jx = x + 162 * s, jy = y + 14 * s;
  const inner = 'M -98 -418 H 98 Q 124 -300 92 -204 Q 50 -140 0 -134 Q -50 -140 -92 -204 Q -124 -300 -98 -418 Z';
  return (
  <>
    <Yard uid="v07" floorY={1120} />
    <Pouring id="v07s" x={x} y={y} s={s} jar={false} fall={-292} />
    <Soft x={jx} y={jy + 6} rx={150} ry={20} />
    <g transform={`translate(${jx} ${jy})`}>
      <path d="M -118 -432 H 118 Q 150 -300 110 -190 Q 70 -120 40 -90 L 76 0 H -76 L -40 -90 Q -70 -120 -110 -190 Q -150 -300 -118 -432 Z" fill={CHALK} stroke={INK} strokeWidth={9} strokeLinejoin="round" />
      <path d={inner} fill="#3A3F44" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <clipPath id="v07c"><path d={inner} /></clipPath>
      <g clipPath="url(#v07c)"><rect x={-150} y={-320} width={300} height={220} fill="#5E93A8" /><path d="M -150 -320 H 150" stroke="#E8F6F8" strokeWidth={7} />
        {[[-40, -250, 8], [30, -200, 6], [56, -270, 9], [-10, -168, 5]].map(([a, b, r], i) => <circle key={i} cx={a} cy={b} r={r} fill="none" stroke="#E8F6F8" strokeWidth={3.5} opacity={0.8} />)}</g>
      <path d="M -100 -400 H 100" stroke="#F2C24A" strokeWidth={6} strokeDasharray="20 14" />
      <path d="M -118 -432 H -98 V -412 H -118 Z M 98 -432 H 118 V -412 H 98 Z" fill={CHALK_D} stroke={INK} strokeWidth={5} />
    </g>
    <Stream from={[x + 166 * s, y - 330 * s]} to={[jx + 2, jy - 322]} w={13 * s} />
    {[[-26, 0], [30, 0]].map(([a], i) => <path key={i} d={`M ${jx + 2 + a} ${jy - 326} q ${a > 0 ? 16 : -16} -26 ${a > 0 ? 30 : -30} -6`} stroke="#E8F6F8" strokeWidth={5} strokeLinecap="round" fill="none" />)}
  </>
); };
/** V08 · the back view: from behind the figure. We stand behind him and see what he sees: the row still to fill */
const V08: React.FC = () => (
  <>
    <Yard uid="v08" floorY={980} />
    <JarRow xs={[330, 470, 610, 750, 890]} y={1040} k={0.6} />
    <Pouring id="v08s" x={470} y={1480} s={1.32} back />
  </>
);
/** V09 · view.through-things-in-front: past two near jars, already full, to the man at the far one */
const V09: React.FC = () => (
  <>
    <Yard uid="v09" floorY={1000} />
    <Pouring id="v09s" x={500} y={1090} s={0.62} />
    <KitProp id="stoneJar" x={110} groundY={1900} k={2.5} dim={0.34} exact /><KitProp id="stoneJar" x={985} groundY={1960} k={2.8} dim={0.34} exact />
  </>
);
/** V10 · view.against-the-light: only his shadow. On the sunlit wall the shadow of a man tipping a jar; the real jar stands below it */
const V10: React.FC = () => { const x = 300, y = 1300;
  return (
  <>
    <Yard uid="v10" floorY={1300} />
    <defs><filter id="v10sil" x="-20%" y="-20%" width="140%" height="140%"><feColorMatrix type="matrix" values="0 0 0 0 0.16  0 0 0 0 0.12  0 0 0 0 0.09  0 0 0 1 0" /></filter></defs>
    {/* a shadow is a flat outline, so here the jar is held out to the side, where its shape and the falling water can be read */}
    <g opacity={0.5}><g filter="url(#v10sil)"><g transform="translate(120 -330) skewX(-9) scale(1.18 1.24)">
      <KitProp id="stoneJar" x={x + 300} groundY={y + 4} k={1} exact shadow={false} />
      <Fig id="v10s" {...SERV} t={T} seed={71} x={x} y={y} scale={1} {...STILL} turn={0.3} cast={false} hands={{l: [-104, -232], r: [196, -404]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'grip', roll: 110}}} />
      <ClayJar x={x + 218} y={y - 414} k={0.56} rot={115} /><Stream from={[x + 304, y - 340]} to={[x + 300, y - 290]} w={13} />
    </g></g></g>
    <path d="M 0 1300 L 250 1300 L 60 1920 L 0 1920 Z" fill="#000" opacity={0.16} />
  </>
); };
/** V11 · view.in-a-polished-surface: seen in the water. We look down into the jar: his face on the surface, broken by the falling stream */
const V11: React.FC = () => (
  <>
    <rect x={0} y={0} width={W} height={H} fill="#C6A672" />
    <ellipse cx={540} cy={900} rx={500} ry={560} fill={CHALK} stroke={INK} strokeWidth={12} /><ellipse cx={540} cy={900} rx={420} ry={480} fill="#35464E" stroke={INK} strokeWidth={10} />
    <clipPath id="v11c"><ellipse cx={540} cy={900} rx={414} ry={474} /></clipPath>
    <g clipPath="url(#v11c)">
      <g opacity={0.7}><Fig id="v11s" {...SERV} t={T} seed={74} x={500} y={2330} scale={2.5} {...STILL} {...HANG} acting={[[-1, 'neutral']]} pitch={0.5} aim={[0.2, 0.7]} cast={false} /></g>
      <rect x={0} y={300} width={W} height={1300} fill="#2F5A6A" opacity={0.4} />
      {[70, 130, 200, 280].map((r, i) => <ellipse key={i} cx={720} cy={1180} rx={r} ry={r * 0.86} fill="none" stroke="#E8F6F8" strokeWidth={7 - i} opacity={0.85 - i * 0.16} />)}
    </g>
    <path d="M 800 0 Q 770 600 724 1170" stroke={INK} strokeWidth={50} fill="none" strokeLinecap="round" /><path d="M 800 0 Q 770 600 724 1170" stroke={WATER} strokeWidth={38} fill="none" strokeLinecap="round" />
    <ellipse cx={720} cy={1180} rx={44} ry={36} fill="#E8F6F8" opacity={0.9} />
  </>
);
/** V12 · view.through-our-own-eyes: we are the servant. Our own two arms tip the jar over the mouth of the stone jar */
const V12: React.FC = () => { const skin = SERV.look.skin, shade = SERV.look.skinShade; const arm = (d: string) => <g><path d={d} stroke={INK} strokeWidth={150} fill="none" strokeLinecap="round" /><path d={d} stroke="#B8894E" strokeWidth={134} fill="none" strokeLinecap="round" /></g>;
  return (
    <>
      <Yard uid="v12" floorY={700} />
      <KitProp id="stoneJar" x={250} groundY={760} k={0.62} exact /><KitProp id="stoneJar" x={420} groundY={770} k={0.62} exact />
      <ellipse cx={600} cy={1540} rx={470} ry={170} fill={CHALK} stroke={INK} strokeWidth={12} /><ellipse cx={600} cy={1556} rx={384} ry={122} fill="#2E3A40" stroke={INK} strokeWidth={10} />
      <ellipse cx={600} cy={1590} rx={250} ry={58} fill="#5E93A8" /><ellipse cx={640} cy={1590} rx={90} ry={20} fill="none" stroke="#E8F6F8" strokeWidth={6} />
      <path d="M 0 1640 H 1080 V 1920 H 0 Z" fill={CHALK} /><path d="M 130 1540 Q 100 1760 160 1920 M 1070 1540 Q 1090 1760 1040 1920" stroke={INK} strokeWidth={12} fill="none" />
      {arm('M 40 1980 Q 110 1480 300 1030')}{arm('M 1100 1900 Q 1010 1300 800 860')}
      <ClayJar x={540} y={880} k={2.3} rot={160} />
      <path d="M 640 1290 Q 650 1440 640 1590" stroke={INK} strokeWidth={46} fill="none" strokeLinecap="round" /><path d="M 640 1290 Q 650 1440 640 1590" stroke={WATER} strokeWidth={34} fill="none" strokeLinecap="round" />
      <TrueHand x={300} y={1010} ang={-40} side={1} kind="grip" skin={skin} shade={shade} L={230} opts={{gripD: 150}} uid="v12l" />
      <TrueHand x={790} y={850} ang={-140} side={-1} kind="grip" skin={skin} shade={shade} L={230} opts={{gripD: 150}} uid="v12r" />
    </>
  );
};

export const VIEW_SHOTS: Record<string, React.FC> = {V01, V02, V03, V04, V05, V06, V07, V08, V09, V10, V11, V12};
void H;
