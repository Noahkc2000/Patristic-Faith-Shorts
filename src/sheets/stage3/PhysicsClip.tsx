/* PhysicsClip (stage 3, physics, 2026-12-25): the PROOF CLIPS. Nothing here is used by a video.

   The same shot twice: top = the move the way a finished video writes it (OLD, the formula copied from that video),
   bottom = the same move from src/engine/physics/TrueMotion.ts (NEW). Every thing carries a <PhysMark>, so
   `python tools/qa_truemotion.py` measures both halves: it must fail the top and pass the bottom.

   props  shot   'crown' | 'bag' | 'stone' | 'kneel' | 'pour' | 'rise'
          side   'both' | 'old' | 'new'
          label  true = OLD / NEW, 'ab' = A / B, 'ba' = NEW on top marked A, false = no word

   crown  Joseph 0:21.6 (src/joseph/JosephInserts.tsx S11): the landing time is typed (0.16 s) for a 1 m fall
   bag    Santa 0:25.4 (src/santa/SantaScenes.tsx IncomingPouch): a typed flight of 0.5 s, upright the frame it lands
   stone  Forgive 0:43.0 (ForgiveScenes.tsx S17): a tomb stone on an ease-out of 0.45 s, fastest on its first frame
   kneel  Daniel 0:19.4: a man of about 80 kneels in the rig's 12 frames
   pour   Cana 0:20.7 (src/cana/CanaArt.tsx): a slanted stream drawn as a straight line that thins all at once
   rise   Furnace 0:27.0: the king is up from the throne in 5 frames, at full speed on the first */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {LampRig, LampstandStyle} from '../../engine/Lampstand';
import type {Look} from '../../characters/Person';
import {castPerson, castRig2027, type CastSpec} from '../../characters/Casting';
import {PhysMark} from '../../engine/physics/PhysMark';
import {bodyMoveAt, dropAt, heavyAt, jetAt} from '../../engine/physics/TrueMotion';

const W = 1080, H = 1920, HALF = 940, INK = '#1B1611';
export type PhysShot = 'crown' | 'bag' | 'stone' | 'kneel' | 'pour' | 'rise';
type Way = 'old' | 'new';
type ShotP = {t: number; way: Way};
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (u: number) => { const x = clamp(u); return x * x * (3 - 2 * x); };
const easeOut = (u: number) => 1 - Math.pow(1 - clamp(u), 3);
export const PHYS_FRAMES: Record<PhysShot, number> = {crown: 84, bag: 84, stone: 186, kneel: 96, pour: 120, rise: 84};

const Room: React.FC<{floor: number; wall?: string; ground?: string}> = ({floor, wall = '#4A4038', ground = '#6B5D4E'}) => (
  <g><rect x={0} y={0} width={W} height={HALF} fill={wall} /><rect x={0} y={floor} width={W} height={HALF - floor} fill={ground} /><rect x={0} y={floor} width={W} height={6} fill="#00000030" /></g>
);
const Shadow: React.FC<{x: number; y: number; r: number; k: number}> = ({x, y, r, k}) => <ellipse cx={x} cy={y + 4} rx={r * (0.6 + 0.4 * k)} ry={r * 0.14} fill="#000" opacity={0.12 + 0.3 * k} />;

/* ================================================================================================ crown */
const CROWN_S = 0.9, C_FLOOR = 800, C_HALF = 48 * CROWN_S, C_WIDE = 114 * CROWN_S, C_UPM = 380;
const Crown: React.FC<{x: number; y: number; rot: number}> = ({x, y, rot}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${CROWN_S})`}>
    <path d="M -110 30 L -110 -40 L -70 -6 L -36 -64 L 0 -14 L 36 -64 L 70 -6 L 110 -40 L 110 30 Z" fill="#D9A53A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <rect x={-114} y={18} width={228} height={30} rx={6} fill="#B8862E" stroke={INK} strokeWidth={7} />
    {[-60, 0, 60].map((cx, i) => <circle key={i} cx={cx} cy={33} r={9} fill={['#9E2B22', '#2F5A8A', '#3E7A3A'][i]} stroke={INK} strokeWidth={3} />)}
  </g>
);
const CrownShot: React.FC<ShotP> = ({t, way}) => {
  const u = t - 0.6, top = C_FLOOR - C_HALF - C_UPM;                     // let go 1 m above where it will lie
  let x = 400, y = top, rot = -18;
  if (way === 'old') {
    // src/joseph/JosephInserts.tsx S11, word for word (the floor moved up by 200 px)
    const g = 9.8 * 380, land = 0.16, yF = C_FLOOR - C_HALF;
    if (u >= 0 && u < land) { y = top + 0.5 * g * u * u; rot = -18 + u * 60; }
    else if (u >= land) {
      const v = u - land;
      const b = Math.max(0, 70 * Math.sin(Math.min(1, v / 0.14) * Math.PI)) * Math.exp(-v * 10);
      y = yF - b; x = 400 + 170 * (1 - Math.exp(-v * 3.2));
      rot = -8 + 38 * (1 - Math.exp(-v * 3.2)) + Math.sin(v * 22) * 12 * Math.exp(-v * 5);
    }
    y = Math.min(y, yF);
  } else if (u >= 0) {
    const d = dropAt(u, {from: [400, top], floorY: C_FLOOR, rest: C_HALF, half: C_WIDE, vx: 150, mat: 'metal', rot0: -18, spin: 60, restAngles: [0], unitsPerM: C_UPM});
    x = d.x; y = d.y; rot = d.rot;
  }
  const yy = y;
  return (
    <>
      <Room floor={C_FLOOR + 2} wall="#3B332C" ground="#5A4E42" />
      <Shadow x={x} y={C_FLOOR} r={110 * CROWN_S} k={clamp(1 - (C_FLOOR - C_HALF - yy) / 420)} />
      <Crown x={x} y={yy} rot={rot} />
      <PhysMark id={`crown_${way}`} kind="falls" at={[x, yy]} rot={rot} floorY={C_FLOOR} half={C_HALF} unitsPerM={C_UPM} />
    </>
  );
};

/* ================================================================================================ bag */
const B_FLOOR = 800, B_UPM = 340, B_HALF = 58;
const B_SIDE = 64;                                                             // half its height when it lies on its side
/** `centre`: it turns about its own MIDDLE (a thing in the air does), and a squash flattens it onto the floor whatever way it lies */
const Bag: React.FC<{x: number; y: number; rot: number; squash?: number; centre?: boolean}> = ({x, y, rot, squash = 0, centre = false}) => (
  <g transform={centre ? `translate(${x} ${B_FLOOR}) scale(${1 + 0.14 * squash} ${1 - 0.2 * squash}) translate(0 ${y - B_FLOOR}) rotate(${rot})`
    : `translate(${x} ${y + B_HALF}) rotate(${rot}) scale(${1 + 0.16 * squash} ${1 - 0.2 * squash}) translate(0 ${-B_HALF})`}>
    <path d="M -22 -52 Q -70 -20 -66 26 Q -60 60 0 60 Q 60 60 66 26 Q 70 -20 22 -52 Z" fill="#8A5A2E" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -24 -50 Q 0 -40 24 -50 L 18 -74 Q 0 -66 -18 -74 Z" fill="#9C6A38" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
    <path d="M -22 -52 Q 0 -44 22 -52" fill="none" stroke="#D9B96A" strokeWidth={5} />
    <path d="M -44 10 Q -30 36 -6 44" fill="none" stroke="#00000030" strokeWidth={7} strokeLinecap="round" />
  </g>
);
const BagShot: React.FC<ShotP> = ({t, way}) => {
  const u = t - 0.5, P0: [number, number] = [250, 150], to: [number, number] = [720, B_FLOOR - B_HALF];
  let x = P0[0], y = P0[1], rot = 30, squash = 0;
  const shown = u >= 0;
  if (way === 'old' && u >= 0) {
    // src/santa/SantaScenes.tsx IncomingPouch: a flight of a typed 0.5 s, then rot = 0 on the landing frame
    const G = 3300, Tf = 0.5, V = [(to[0] - P0[0]) / Tf, (to[1] - P0[1] - 0.5 * G * Tf * Tf) / Tf];
    if (u < Tf) { x = P0[0] + V[0] * u; y = P0[1] + V[1] * u + 0.5 * G * u * u; rot = 30 - 560 * u; }
    else { const v = u - Tf; x = to[0]; y = to[1] - (v < 0.16 ? Math.sin((v / 0.16) * Math.PI) * 16 : 0); rot = 0; squash = smooth((v - 0.1) / 0.14) * 0.5; }
  } else if (u >= 0) {
    // it comes in level through the window and falls: the time is what the height gives
    const first = dropAt(0, {from: P0, floorY: B_FLOOR, rest: B_HALF, mat: 'sack', unitsPerM: B_UPM});
    // it TUMBLES as a tossed bag does (about a third of a turn on the way), lands on its side, slumps and stays there: a
    // bag of coins that lands on its side does not stand up (a blind reviewer preferred the old tumble to the first version,
    // which flew "like a sticker moved along a curve", and called the old upright landing wrong)
    const d = dropAt(u, {from: P0, floorY: B_FLOOR, rest: B_SIDE, vx: (to[0] - P0[0]) / first.hits[0], mat: 'sack', rot0: 30, spin: -235, restAngles: [0, 100, -100], unitsPerM: B_UPM});
    x = d.x; y = d.y; rot = d.rot; squash = Math.max(d.squash * 0.8, d.air ? 0 : 0.55 * smooth((u - d.hits[0]) / 0.16));
  }
  return (
    <>
      <Room floor={B_FLOOR + 2} wall="#3A3550" ground="#57506A" />
      <rect x={150} y={60} width={200} height={190} rx={8} fill="#1A1830" stroke="#2A2540" strokeWidth={14} />
      {shown && <Shadow x={x} y={B_FLOOR} r={80} k={clamp(1 - (to[1] - y) / 500)} />}
      {shown && <Bag x={x} y={y} rot={rot} squash={squash} centre={way !== 'old'} />}
      <PhysMark id={`bag_${way}`} kind="falls" at={[x, y]} rot={rot} floorY={B_FLOOR} half={way === 'old' ? B_HALF : B_SIDE} unitsPerM={B_UPM} shown={shown} />
    </>
  );
};

/* ================================================================================================ stone */
const S_FLOOR = 800, S_R = 0.66 * 400 * 0.72, S_UPM = 400 * 0.72;             // a disc 1.32 m across, drawn at 0.72
const StoneShot: React.FC<ShotP> = ({t, way}) => {
  const u = t - 0.7, dist = 1.15 * S_UPM;
  let x = 0, effort = 0;
  if (way === 'old') x = dist * easeOut(u / 0.45);                              // ForgiveScenes.tsx S17: easeOut over 0.45 s
  else { const h = heavyAt(u, {dist, mass: 1000, people: 4, how: 'roll', radius: S_R, unitsPerM: S_UPM}); x = h.x; effort = h.effort; }
  const cx = 420 + x, cy = S_FLOOR - S_R, rot = (x / S_R) * (180 / Math.PI);
  void effort;
  return (
    <>
      <Room floor={S_FLOOR + 2} wall="#B9A98A" ground="#8E7F64" />
      <path d={`M 0 ${S_FLOOR} L 0 90 Q 300 40 620 70 Q 900 50 1080 110 L 1080 ${S_FLOOR} Z`} fill="#A39274" stroke={INK} strokeWidth={6} />
      <path d={`M 300 ${S_FLOOR} L 300 470 Q 420 380 540 470 L 540 ${S_FLOOR} Z`} fill="#17120E" stroke={INK} strokeWidth={8} />
      <rect x={230} y={S_FLOOR - 16} width={760} height={18} fill="#7A6C54" stroke={INK} strokeWidth={5} />
      <g transform={`translate(${cx} ${cy}) rotate(${rot})`}>
        <circle r={S_R} fill="#CFC2A6" stroke={INK} strokeWidth={9} />
        <path d={`M ${-S_R * 0.55} ${-S_R * 0.3} q 30 -40 80 -30 M ${S_R * 0.2} ${S_R * 0.4} q 40 10 60 -30 M ${-S_R * 0.2} ${S_R * 0.62} q 20 12 50 4`} fill="none" stroke="#9A8C70" strokeWidth={7} strokeLinecap="round" />
        <circle cx={S_R * 0.45} cy={-S_R * 0.5} r={10} fill="#9A8C70" />
      </g>
      <PhysMark id={`stone_${way}`} kind="rolls" at={[cx, cy]} rot={rot} mass={1000} radius={S_R} unitsPerM={S_UPM} />
    </>
  );
};

/* ================================================================================================ people */
const cast = (spec: Omit<CastSpec, 'era' | 'people'>, over: Partial<Look> = {}) => {
  const r = castRig2027(castPerson({era: 'herodianJudea', people: 'israelite', ...spec}));
  return {...r, look: {...r.look, ...over, face: {...r.look.face, ...(over.face ?? {})}}};
};
const OLD_MAN = cast({sex: 'm', age: 80, seed: 7301}, {robe: '#C9BC9A', robeShade: '#A39672', sleeveColor: '#C9BC9A', head: 'none'});
const RULER = cast({sex: 'm', age: 44, cls: 'elite', seed: 7302}, {robe: '#5E2F6E', robeShade: '#472354', sleeveColor: '#5E2F6E', head: 'none', beard: 'short'});

const KneelShot: React.FC<ShotP> = ({t, way}) => (
  <>
    <Room floor={840} wall="#C8BEA6" ground="#A2947A" />
    <rect x={640} y={250} width={250} height={300} fill="#9DB7C9" stroke="#6E624E" strokeWidth={16} />
    {/* OLD = the rig's 12 frames (what the word gives); NEW = the slower kneel, per shot (40 frames at eighty) */}
    <LampstandStyle people="2027" {...(way === 'new' ? {bodyTime: 'aged' as const} : {})}>
      <LampRig {...OLD_MAN} t={t} seed={way === 'old' ? 31 : 32} x={470} y={840} scale={0.92} pose="kneel" actionAt={0.8} turn={0.35} alive="breath" />
    </LampstandStyle>
  </>
);

const SEAT = 168;                                                              // rig units the body comes up (0.42 m)
const RiseShot: React.FC<ShotP> = ({t, way}) => {
  const u = t - 0.8, s = 0.86, x = 540, floor = 850;
  let up = 0, lean = 0, dip = 0;
  if (way === 'old') up = SEAT * easeOut(u / (5 / 30));                         // up in 5 frames, cubic ease-out: full speed on frame 1
  else { const b = bodyMoveAt(u, {travel: SEAT, kind: 'up', age: 44, startled: true}); up = b.dy; lean = b.lean; dip = b.dip; }
  // seen from the front, a lean toward the table is the head coming DOWN and a little nearer, never a tip to the side
  const y = floor - 40 + (SEAT - up + dip + lean * 1.5) * s, near = 1 + lean * 0.0025;
  return (
    <>
      <Room floor={floor} wall="#3E2E2A" ground="#5C4A40" />
      <rect x={x - 170} y={150} width={340} height={floor - 150} rx={14} fill="#5A4226" stroke={INK} strokeWidth={8} />
      <LampstandStyle people="2027">
        <LampRig {...RULER} t={t} seed={way === 'old' ? 41 : 42} x={x} y={y} scale={s * near} pose="idle" alive="breath" shadow={false} />
      </LampstandStyle>
      {/* the table he sits at, in front of his legs */}
      <rect x={x - 300} y={floor - 150} width={600} height={HALF - floor + 154} fill="#6E4F26" stroke={INK} strokeWidth={8} />
      <rect x={x - 330} y={floor - 176} width={660} height={36} rx={8} fill="#8A682E" stroke={INK} strokeWidth={8} />
    </>
  );
};

/* ================================================================================================ pour */
const PourShot: React.FC<ShotP> = ({t, way}) => {
  const lip: [number, number] = [330, 330], toY = 700, stop = 2.2, start = 0.5, speed = 480, angle = 8;
  const on = t >= start && t < stop, since = t >= stop ? t - stop : undefined;
  const jar = (
    <g transform="translate(-290 0)">
      <path d="M 640 700 Q 600 560 660 500 L 860 500 Q 920 560 880 700 Q 870 790 760 800 Q 650 790 640 700 Z" fill="#B7A98C" stroke={INK} strokeWidth={8} />
      <ellipse cx={760} cy={500} rx={100} ry={22} fill="#2C2620" stroke={INK} strokeWidth={7} />
    </g>
  );
  const jug = (tilt: number) => (
    <g transform={`translate(250 300) rotate(${tilt})`}>
      <path d="M -70 -60 Q -110 0 -70 70 L 60 70 Q 90 20 80 -10 L 96 -34 L 60 -60 Z" fill="#A9623A" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -70 -30 Q -120 -20 -100 30" fill="none" stroke={INK} strokeWidth={9} strokeLinecap="round" />
    </g>
  );
  const tilt = 28 * smooth((t - start + 0.25) / 0.25) * (1 - smooth((t - stop + 0.05) / 0.25));
  let stream: React.ReactNode = null;
  if (way === 'old') {
    // src/cana/CanaArt.tsx: a straight slanted line from the lip to the mouth of the jar; `on` thins all of it at once
    const k = smooth((t - start) / 0.12) * (1 - smooth((t - stop) / 0.15));
    if (k > 0.01) stream = <path d={`M ${lip[0]} ${lip[1]} L 470 ${toY - 190}`} fill="none" stroke="#7FB4D6" strokeWidth={14 * k} strokeLinecap="round" />;
  } else if (t >= start) {
    // the head of the stream travels down first; after the pour stops its tail leaves the lip and falls away
    const J = jetAt({from: lip, speed, angle, toY: toY - 190, unitsPerM: 400}, 16, since, 14);
    const age = t - start;
    const pts = J.pts.filter((_, i) => { const s0 = Math.min(J.fallT, since ?? 0), s = s0 + ((J.fallT - s0) * i) / 16; return s <= age; });
    if (!J.gone && pts.length > 1) stream = (
      <g>{pts.slice(1).map((p, i) => <path key={i} d={`M ${pts[i][0]} ${pts[i][1]} L ${p[0]} ${p[1]}`} stroke="#7FB4D6" strokeWidth={J.w[i]} strokeLinecap="round" fill="none" />)}</g>);
  }
  void on;
  return (
    <>
      <Room floor={800} wall="#D7CDB6" ground="#B3A68A" />
      {jar}{stream}{jug(tilt)}
    </>
  );
};

const SHOTS: Record<PhysShot, React.FC<ShotP>> = {crown: CrownShot, bag: BagShot, stone: StoneShot, kneel: KneelShot, pour: PourShot, rise: RiseShot};
const Tag: React.FC<{y: number; children: React.ReactNode}> = ({y, children}) => (
  <g><rect x={34} y={y} width={190} height={64} rx={10} fill="#16110C" opacity={0.82} /><text x={129} y={y + 46} textAnchor="middle" fontFamily="Arial, sans-serif" fontWeight={800} fontSize={40} fill="#F6E7C4">{children}</text></g>
);
export type PhysicsClipProps = {shot: PhysShot; side: 'both' | Way; label: boolean | 'ab' | 'ba'};
export const PhysicsClip: React.FC<PhysicsClipProps> = ({shot, side, label}) => {
  const frame = useCurrentFrame(), {fps} = useVideoConfig(), t = frame / fps, C = SHOTS[shot];
  const order: Way[] = side !== 'both' ? [side] : label === 'ba' ? ['new', 'old'] : ['old', 'new'];
  return (
    <AbsoluteFill style={{background: '#1B1611'}}>
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {order.map((way, i) => { const y0 = side === 'both' ? i * (H - HALF) : (H - HALF) / 2; return (
          <g key={way}>
            <clipPath id={`pw${i}`}><rect x={0} y={y0} width={W} height={HALF} /></clipPath>
            <g clipPath={`url(#pw${i})`}><g transform={`translate(0 ${y0})`}><C t={t} way={way} /></g></g>
            {label && <Tag y={y0 + 26}>{label === true ? (way === 'old' ? 'OLD' : 'NEW') : i === 0 ? 'A' : 'B'}</Tag>}
          </g>); })}
      </svg>
    </AbsoluteFill>
  );
};
