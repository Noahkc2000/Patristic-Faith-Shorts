/* FIG TREE v2 — every shot is a REAL place: a Blender plate (photoreal Cycles render, Poly Haven scans, HDRI sky) with the
   2D cast standing ON its measured ground (anchors + perspective ground scale), real rigid-body sequences (the table flip,
   the wall and the Temple collapsing) and 2D effects on top. Owner, 2026-12-07: "always make the background accurate in each
   scene … detailed and filled in", "physics of the camera moving past objects", "realistic walking", "temples look good",
   "Jesus doesn't even look angry … objects falling through each other", "fix Jesus's hair".
   Colour script: spring morning (Bethany road) → lamplit parchment (Mark) → bright limestone (Temple) → lamplit scroll
   (Jeremiah) → red night (586 BC) → grey dawn (the dead tree) → sunset smoke (AD 70). */
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {CamKey} from '../components/Cam';
import {Look} from '../characters/Person';
import {CHRIST} from '../characters/cast';
import {ActingPerson} from '../engine/FacialActingController';
import {Cue} from '../engine/FacialActingController';
import {flight, wingFlap, thermalParticles, flameFlicker, rand, randRange} from '../engine/PhysicsEngine';
import {ANDREW, JOHN_APOSTLE, PETER_ICON, HERODIAN, SAMARITAN, LEVITE, GALILEAN_WOMAN, PHARISEE, FISHERMAN, TEMPLE_PRIEST} from '../lore/loreCast';
import {Smoke, Embers} from '../fx/Weather';
import {Label} from '../canon/CanonProps';
import {christLip, ShotProps} from './figTimes';
import {Art, Grade, Panel, Plate, Quad, Screen, Seq, Stage, anchors, groundScale, personAt, plateFile, RIG_H} from './FigStage';
import S7TRACK from '../../public/figtree/s7/s7_track.json';
import {Sheep, Ox, Hurdle, DoveCage} from './FigProps';

const p01 = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const eio = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const eo = (k: number) => 1 - Math.pow(1 - k, 3);
const lin = (a: number, b: number, k: number) => a + (b - a) * k;
const FPS = 30;
/** a short impact shake (CLAUDE.md: 3–6 px decaying over 5 frames) in Cam's [start, amp, duration] form */
const hit = (at: number, amp = 5): [number, number, number] => [at, amp, 5 / FPS];

/* ---------------- the cast ---------------- */
const CHANGER: Look = {...SAMARITAN, robe: '#4E5E7A', robeShade: '#3A475E', sleeveColor: '#4E5E7A', himation: '#B89A6A', stripes: '#2A3448',
  headColor: '#7A5A3A', headShade: '#5E4428', gammadia: undefined, tassels: undefined, beard: 'short', beardColor: '#3A2A1E',
  face: {eyeShape: 'round', eyeGap: 50, nose: 'button', stache: 'thin', brow: 1.0}};
const CHANGER2: Look = {...HERODIAN, robe: '#8A6A3E', robeShade: '#6E5230', sleeveColor: '#8A6A3E', himation: '#5A3A2A', beard: 'medium', beardColor: '#1E1610',
  face: {eyeShape: 'almond', eyeGap: 44, nose: 'long', stache: 'full', brow: 1.05, lines: true}};
const DOVE_SELLER: Look = {...FISHERMAN, short: false, sleeves: 'normal', robe: '#A8905E', robeShade: '#8A7448', sleeveColor: '#A8905E',
  face: {eyeShape: 'deep', eyeGap: 46, nose: 'hook', stache: 'droop', brow: 1.1, lines: true}};
const CROWD: Look[] = [LEVITE, GALILEAN_WOMAN, PHARISEE, SAMARITAN, FISHERMAN, HERODIAN, GALILEAN_WOMAN, LEVITE, TEMPLE_PRIEST];

type CP = {t: number; x: number; y: number; s: number; acting?: Cue[]; pose?: any; poses?: [number, any][]; lookX?: number; lookY?: number; pitch?: number; turn?: number;
  flip?: boolean; hands?: {l: [number, number]; r: [number, number]}; hs?: any; viseme?: string; walking?: boolean; walkSpeed?: number; layer?: 'all' | 'body' | 'arms'; aim?: [number, number]};
/** Christ: ALWAYS holy (reverence guard: zeal, never a snarl); mouth moves only on His own quoted words */
const Christ: React.FC<CP> = ({t, x, y, s, acting = [[-1, 'calm']], pose, poses, lookX, lookY, pitch = 0, turn = 0, flip, hands, hs, viseme = 'X', walking, walkSpeed, layer, aim}) => (
  <ActingPerson look={CHRIST} t={t} x={x} y={y} scale={s} seed={61} holy acting={acting} autoPose={!pose && !poses && !hands} pose={pose} poses={poses}
    lookX={lookX} lookY={lookY} pitch={pitch} turn={turn} flip={flip} hands={hands} handShape={hs} viseme={viseme} walking={walking} walkSpeed={walkSpeed} layer={layer} aim={aim} />
);
const P: React.FC<CP & {look: Look; seed: number; holy?: boolean}> = ({look, seed, holy, acting = [[-1, 'neutral']], ...p}) => (
  <ActingPerson look={look} t={p.t} x={p.x} y={p.y} scale={p.s} seed={seed} holy={holy} acting={acting} autoPose={!p.pose && !p.poses && !p.hands}
    pose={p.pose} poses={p.poses} lookX={p.lookX} lookY={p.lookY} pitch={p.pitch} turn={p.turn} flip={p.flip} hands={p.hands} handShape={p.hs}
    walking={p.walking} walkSpeed={p.walkSpeed} layer={p.layer} aim={p.aim} />
);
/** a person standing on a plate's ground at screen point (x, y): scale from the measured perspective (never guessed) */
const onGround = (plate: string, x: number, y: number, h = 1.72) => ({x, y, s: groundScale(plate, y, h)});

/* ---------------- doves: real flight (banking into turns, fast downstroke / slow upstroke) ---------------- */
const DoveR: React.FC<{x: number; y: number; s: number; heading: number; bank: number; t: number; seed: number}> = ({x, y, s, heading, bank, t, seed}) => {
  const f = wingFlap(t, {hz: 7.5, amp: 60, seed});
  const dir = Math.cos((heading * Math.PI) / 180) >= 0 ? 1 : -1;
  const tilt = Math.max(-35, Math.min(35, heading * (dir > 0 ? 1 : 0) + (dir < 0 ? heading - 180 * Math.sign(heading || 1) : 0)));
  const w = f.wing;
  return (
    <g transform={`translate(${x} ${y + f.bodyDy * s * 0.4}) rotate(${tilt * 0.5 + bank * 0.15}) scale(${s * dir} ${s})`}>
      <path d={`M -4 0 Q -26 ${-w * 0.55} -44 ${-w * 0.8} Q -20 ${-w * 0.2} -4 4 Z`} fill="#D9D6CF" stroke="#4A4640" strokeWidth={2} />
      <ellipse cx={0} cy={2} rx={22} ry={9} fill="#ECEAE4" stroke="#4A4640" strokeWidth={2} />
      <circle cx={19} cy={-3} r={6.5} fill="#ECEAE4" stroke="#4A4640" strokeWidth={2} />
      <path d="M 25 -3 L 31 -1 L 25 0 Z" fill="#C7A07A" />
      <circle cx={21} cy={-4} r={1.4} fill="#1B1611" />
      <path d="M -20 2 L -34 -2 L -34 8 Z" fill="#D9D6CF" stroke="#4A4640" strokeWidth={2} />
      <path d={`M 2 0 Q -14 ${-w * 0.7} -30 ${-w}`} fill="none" stroke="#4A4640" strokeWidth={2} opacity={0.6} />
    </g>
  );
};
/** a flock bursting out of a basket at (x, y) at time t0: each dove climbs and curves away on its own seeded path */
const DoveBurst: React.FC<{t: number; t0: number; x: number; y: number; n?: number; s?: number; seed?: string}> = ({t, t0, x, y, n = 6, s = 1, seed = 'db'}) => {
  if (t < t0) return null;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const vx = randRange(`${seed}${i}vx`, -1, 1) * 420 * s, up = randRange(`${seed}${i}up`, 520, 820) * s, curl = randRange(`${seed}${i}c`, -1, 1) * 240 * s;
        const d = randRange(`${seed}${i}d`, 0, 0.18);
        const path = (tt: number): [number, number] => {
          const u = Math.max(0, tt - t0 - d);
          return [x + vx * u + curl * u * u, y - up * u + 120 * s * u * u * (1 - Math.min(1, u))];
        };
        if (t < t0 + d) return null;
        const fl = flight(path, t);
        return <DoveR key={i} x={fl.x} y={fl.y} s={s * randRange(`${seed}${i}s`, 0.85, 1.1)} heading={fl.heading} bank={fl.bank} t={t} seed={i} />;
      })}
    </g>
  );
};

/* ---------------- fire light, smoke and embers over a plate (motivated by the fire in the render) ---------------- */
const FireLight: React.FC<{t: number; x: number; y: number; r: number; o?: number; seed?: string}> = ({t, x, y, r, o = 0.5, seed = 'fl'}) => {
  const f = flameFlicker(t, seed, 1.2);
  return <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen', opacity: o * f.bright,
    background: `radial-gradient(circle ${r * f.sy}px at ${x}px ${y}px, rgba(255,150,60,0.55), rgba(255,90,20,0.18) 55%, rgba(0,0,0,0) 100%)`}} />;
};
const SmokeColumn: React.FC<{t: number; x: number; y: number; n?: number; o?: number; size?: number; wind?: number; seed: string; col?: string}> = ({t, x, y, n = 14, o = 0.55, size = 40, wind = 0.6, seed, col = '#2A2420'}) => (
  <g>
    {thermalParticles({seed, t, x, y, count: n, life: 4.5, rise: 160, curl: 60, spread: 60, grow: 4, size, wind}).map((p, i) =>
      <circle key={i} cx={p.x} cy={p.y} r={p.r} fill={col} opacity={p.alpha * o} style={{filter: `blur(${Math.round(p.r * 0.35)}px)`}} />)}
  </g>
);

/* =============================== S1 HOOK "Jesus killed a tree for having no fruit." =============================== */
/* low angle in the real tree's shade; the leaves are ALREADY curling and the tree withers further on "killed" (two renders of
   the same tree, wither 0.30 → 0.62, blended over 0.45 s = a time-lapse, not a crossfade between shots). Christ reaches up. */
export const S1: React.FC<ShotProps> = ({t, T}) => {
  const c = personAt('hook_a', 'christ', 1.78);
  const w = eio(p01(t, T.killed - 0.05, T.killed + 0.4));
  const keys: CamKey[] = [{t: 0, x: 560, y: 1000, z: 1.06}, {t: 1.15, x: 540, y: 980, z: 1.1, ease: 'sine'}, {t: 1.45, x: 470, y: 900, z: 1.26, ease: 'expo'}, {t: T.mark1, x: 460, y: 890, z: 1.3, ease: 'sine'}];
  return (
    <Stage t={t} keys={keys} shake={[hit(T.killed, 4)]}>
      <Plate src="hook_a" />
      <Plate src="hook_b" opacity={w} />
      <Art>
        <Christ t={t} x={c.x} y={c.y} s={c.s} pose="reach" flip turn={0.6} lookX={0.9} lookY={-0.7} pitch={-0.35}
          acting={[[-1, 'calm'], [T.killed, 'conviction'], [T.fruit1, 'humility']]} />
      </Art>
      <Grade sat={1.1} con={1.12} vig={0.36} />   {/* v3: a crisper first frame (feed thumbnail, retention R2) */}
    </Stage>
  );
};

/* =============================== S2 "Mark admits it wasn't even fig season." (the words ON the real parchment) =============================== */
const MARK = ['Seeing in the distance a fig tree in leaf,', 'he went to see if he could find anything', 'on it. When he came to it, he found', 'nothing but leaves,', 'for it was not the season for figs.'];
const PageText: React.FC<{title: string; lines: string[]; hl: number[]; key0: number[]; size?: number; top?: number; gap?: number}> = ({title, lines, hl, key0, size = 25, top = 70, gap = 1.55}) => (
  <div style={{position: 'absolute', inset: 0, padding: '0 38px', fontFamily: "'EB Garamond', serif", color: '#2B1B0E'}}>
    <div style={{position: 'absolute', top: top - 44, left: 38, fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: size * 0.8, color: '#7A1E14', letterSpacing: 2}}>{title}</div>
    {lines.map((ln, i) => {
      const k = key0.indexOf(i);
      const h = k >= 0 ? hl[k] : 0;
      return (
        <div key={i} style={{position: 'absolute', top: top + i * size * gap, left: 38, right: 30, fontSize: size, fontStyle: 'italic', lineHeight: 1.1,
          color: h > 0.5 ? '#8E1F14' : '#2B1B0E', opacity: 0.92}}>
          {ln}
          {k >= 0 && <div style={{position: 'absolute', left: 0, top: size * 1.16, height: 3, width: `${h * 100}%`, background: '#8E1F14', borderRadius: 2, opacity: 0.85}} />}
        </div>
      );
    })}
  </div>
);
/* v3: the Mark page gets the same fix as the Jeremiah pages ("totally cut off" there): the camera squares up to the
   page (plate rotated −7.5° about the page centre and enlarged), the verse is set level and large in ink inside the safe
   band, lit by the lamp, and the two key lines underline as they're spoken. */
const MARK_C = {x: 531, y: 1060};
const MLine: React.FC<{text: string; y: number; hl?: number}> = ({text, y, hl = 0}) => (
  <div style={{position: 'absolute', left: 118, right: 80, top: y, fontFamily: "'EB Garamond', serif", fontStyle: 'italic', fontSize: 49, lineHeight: 1.05,
    color: hl > 0.5 ? '#8E1F14' : '#24160B', mixBlendMode: 'multiply', opacity: 0.94, whiteSpace: 'nowrap'}}>
    {text}
    {hl > 0 && <div style={{position: 'absolute', left: 0, top: 54, height: 5, width: `${hl * 100}%`, background: '#8E1F14', borderRadius: 3, opacity: 0.85}} />}
  </div>
);
export const S2: React.FC<ShotProps> = ({t, T}) => {
  const hl = eio(p01(t, T.admits + 0.25, T.season + 0.4));
  const z = lin(1.0, 1.06, eio(p01(t, T.mark1, T.season - 0.3))) * lin(1, 1.07, eo(p01(t, T.season - 0.05, T.season + 0.3)));
  const drift = 0.4 * Math.sin(t * 0.3);
  return (
    <AbsoluteFill style={{background: '#3A1E0C'}}>
      <AbsoluteFill style={{transform: `scale(${z}) rotate(${drift}deg)`, transformOrigin: '540px 1040px'}}>
        <Img src={staticFile(plateFile('desk'))} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${MARK_C.x}px ${MARK_C.y}px`,
          transform: `translate(${540 - MARK_C.x}px, ${1000 - MARK_C.y}px) rotate(-7.5deg) scale(1.45)`}} />
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 72% 40% at 46% 54%, rgba(255,214,150,0.55), rgba(255,190,120,0.18) 60%, rgba(0,0,0,0) 82%)', mixBlendMode: 'screen'}} />
        <div style={{position: 'absolute', left: 118, top: 760, fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: 40, letterSpacing: 3, color: '#7A1E14', mixBlendMode: 'multiply'}}>MARK 11:13</div>
        {MARK.map((ln, i) => <MLine key={i} text={ln} y={822 + i * 80} hl={i >= 3 ? hl : 0} />)}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};

/* =============================== S3 EWS "But it was spring, and the tree was in full leaf." (walking, real parallax) =============================== */
/* Four depth slices of ONE render (near grass < 6 m · the road band < 30 m · our slope < 160 m · valley, Temple, hills).
   The camera tracks the walkers: near grass streams past FASTER than the frame, the far hills barely move (depth ∝ 1/distance
   — the "grass past a car window" physics). Walk = planted feet at 1.3 m/s; the figures move exactly at that speed. */
const ROAD_DEPTH = [1.8, 1.0, 0.5, 0.12];      // near layer 1.8 (not 2.0): at the end of the 330 px track a 2.0 layer showed its right edge
/** SPRING SUN (owner 2026-12-08: "a bit of sun or sunlight on the left to give it that spring feel"): screen-space, added as
 *  LIGHT (screen blend) — a warm morning sun just off the left edge, soft rays fanning across the road and the walkers, a warm
 *  wash fading out by mid-frame, and pollen glinting in the beams. Brightness only (screen) → skin hues stay put. */
const SpringSun: React.FC<{t: number; on: number}> = ({t, on}) => {
  if (on <= 0.01) return null;
  const sx = -70, sy = 720;
  return (
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen', opacity: on}}>
      <defs>
        <radialGradient id="ssSun" cx={sx} cy={sy} r={900} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF4CF" stopOpacity={0.95} />
          <stop offset="0.18" stopColor="#FFE3A0" stopOpacity={0.55} />
          <stop offset="0.5" stopColor="#F7C978" stopOpacity={0.16} />
          <stop offset="1" stopColor="#F7C978" stopOpacity={0} />
        </radialGradient>
        <radialGradient id="ssRay" cx={sx} cy={sy} r={1500} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFEAB4" stopOpacity={0.5} />
          <stop offset="0.55" stopColor="#FFDC96" stopOpacity={0.16} />
          <stop offset="1" stopColor="#FFDC96" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="ssWash" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#FFD58E" stopOpacity={0.2} />
          <stop offset="0.55" stopColor="#FFD58E" stopOpacity={0} />
        </linearGradient>
        <filter id="ssBlur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={16} /></filter>
      </defs>
      <rect width={1080} height={1920} fill="url(#ssWash)" />
      <g filter="url(#ssBlur)">
        {Array.from({length: 7}).map((_, i) => {
          const a = ((4 + i * 8.5 + 1.6 * Math.sin(t * 0.35 + i * 1.9)) * Math.PI) / 180;
          const w = ((1.6 + 2.4 * rand(`ssw${i}`)) * Math.PI) / 180, L = 1500;
          const op = 0.45 + 0.4 * (0.5 + 0.5 * Math.sin(t * 0.6 + i * 2.3));
          return <path key={i} opacity={op} fill="url(#ssRay)" d={`M ${sx} ${sy} L ${sx + Math.cos(a - w) * L} ${sy + Math.sin(a - w) * L} L ${sx + Math.cos(a + w) * L} ${sy + Math.sin(a + w) * L} Z`} />;
        })}
      </g>
      <rect width={1080} height={1920} fill="url(#ssSun)" />
      {Array.from({length: 26}).map((_, i) => {
        const x = ((rand(`ssp${i}`) * 620 + t * (14 + 10 * rand(`ssv${i}`))) % 640);
        const y = 560 + rand(`ssy${i}`) * 900 + 18 * Math.sin(t * 0.8 + i);
        const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.3));
        return <circle key={`p${i}`} cx={x} cy={y} r={1.6 + 2.2 * rand(`ssr${i}`)} fill="#FFF2C8" opacity={tw * (1 - x / 700) * 0.8} />;
      })}
    </svg>
  );
};

export const S3: React.FC<ShotProps> = ({t, T}) => {
  const A = anchors.road ?? {};
  const roadY = (x: number) => {
    const L = A.roadM, R = A.roadR;
    if (!L || !R) return 1125;
    return lin(L.y, R.y, (x + 180 - L.x) / (R.x - L.x));        // world x → plate px (+180)
  };
  const s0 = groundScale('road', roadY(300), 1.76);
  const mps = 1.3, speed = (mps * 740) / 1.76;                       // rig units per second for 1.3 m/s
  const x0 = (A.roadW?.x ?? A.roadM?.x ?? 250) - 180 + 90;          // v3: anchors are plate px; the plate is drawn at x −180
  const lead = (tt: number) => x0 + Math.max(0, tt - T.but1) * speed * s0;
  const camX = (tt: number) => lead(tt) + 60;
  const keys: CamKey[] = [{t: T.but1, x: lead(T.but1) - 40, y: roadY(lead(T.but1)) - 70, z: 1.42}, // v3: on "full leaf" pull back so the tree in full leaf and the walkers heading for it share the frame
    {t: T.full1 - 0.5, x: camX(T.full1 - 0.5) - 40, y: roadY(lead(T.full1)) - 80, z: 1.3, ease: 'sine'},
    {t: T.full1 + 0.35, x: (lead(T.full1) + (A.tree?.x ?? 1100) - 180) / 2, y: 1130, z: 1.12, ease: 'cubic'},
    {t: T.those, x: (lead(T.those) + (A.tree?.x ?? 1100) - 180) / 2 + 8, y: 1124, z: 1.14, ease: 'sine'}];
  const walkers: [Look, number, number, number][] = [[JOHN_APOSTLE, 13, -150, -6], [ANDREW, 23, -100, -2], [PETER_ICON, 33, -52, 3]];
  return (
    <Stage t={t} keys={keys}>
      {[3, 2, 1].map((k) => <Plate key={k} src={`road_L${k}`} depth={ROAD_DEPTH[k]} w={1440} x={-180} />)}
      <Art>
        {walkers.map(([lk, sd, dx, dy]) => {
          const x = lead(t) + dx * s0 * 3.2, y = roadY(x) + dy;
          return <P key={sd} look={lk} seed={sd} t={t} x={x} y={y} s={groundScale('road', y, 1.72)} walking walkSpeed={speed} turn={0.35} lookX={0.5} acting={[[-1, 'calm']]} />;
        })}
        {(() => { const x = lead(t) + 20, y = roadY(x) + 6; return <Christ t={t} x={x} y={y} s={groundScale('road', y, 1.78)} walking walkSpeed={speed} turn={0.4} lookX={0.7} lookY={-0.25} acting={[[-1, 'calm']]} />; })()}
      </Art>
      <Plate src="road_L0" depth={ROAD_DEPTH[0]} w={1440} x={-180} />
      <SpringSun t={t} on={eio(p01(t, T.spring - 0.15, T.spring + 0.6))} />
      <Grade sat={1.1} con={1.05} vig={0.26} />
      <Screen><Label x={470} y={360} text="SPRING · PASSOVER WEEK" t={t} at={T.spring} until={T.those} size={44} col="#F2D27A" /></Screen>
    </Stage>
  );
};

/* =============================== S4 macro "Those leaves come with little early figs." (paggim pop in the leaf bases) =============================== */
export const S4: React.FC<ShotProps> = ({t, T}) => {
  const A = anchors.macro ?? {};
  const figs = Object.keys(A).filter((k) => k.startsWith('fig')).sort();
  const keys: CamKey[] = [{t: T.those, x: 540, y: 960, z: 1.05}, {t: T.little, x: 560, y: 980, z: 1.1, ease: 'sine'}, {t: T.figs1 + 0.15, x: 580, y: 1000, z: 1.24, ease: 'expo'}, {t: T.this, x: 584, y: 1004, z: 1.26, ease: 'sine'}];
  return (
    <Stage t={t} keys={keys}>
      <Plate src="macro" />
      {figs.map((k, i) => {
        const a = A[k];
        const at = lin(T.little - 0.05, T.figs1 + 0.1, i / Math.max(1, figs.length - 1));
        const u = p01(t, at, at + 0.22);
        if (u <= 0) return null;
        // the fig swells into view from its own spot (a spring: quick overshoot of the reveal radius, then settles)
        const r = 70 * (u >= 1 ? 1 : eo(u) * (1 + 0.25 * Math.sin(u * Math.PI) * (1 - u)));
        return <Plate key={k} src="macro_figs" style={{clipPath: `circle(${Math.max(1, r)}px at ${a.x}px ${a.y}px)`}} />;
      })}
      <Grade sat={1.12} con={1.05} vig={0.3} />
    </Stage>
  );
};

/* =============================== S4b "The leaves were a promise." (v4) — hard cut back to the hook's tree in full leaf, a slow
   push into the sunlit crown; the Temple sits small on the horizon to the right (the link is planted before it is said) =============================== */
export const S4b: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.leaves2 - 0.03, x: 600, y: 990, z: 1.3}, {t: T.promise + 0.12, x: 596, y: 930, z: 1.42, ease: 'expo'}, {t: T.this, x: 594, y: 922, z: 1.45, ease: 'sine'}];
  return (
    <Stage t={t} keys={keys}>
      <Plate src="hook_a" />
      <SpringSun t={t} on={0.85} />
      <Grade sat={1.12} con={1.05} vig={0.26} />
    </Stage>
  );
};

/* =============================== S5a "This tree was all leaves…" (He looks up into the leaves) =============================== */
export const S5a: React.FC<ShotProps> = ({t, T}) => {
  const c = personAt('leafy', 'christ', 1.78);
  const keys: CamKey[] = [{t: T.this, x: 560, y: 1000, z: 1.12}, {t: T.nothing, x: 540, y: 950, z: 1.2, ease: 'sine'}];
  return (
    <Stage t={t} keys={keys}>
      <Plate src="leafy" />
      <Art>
        <Christ t={t} x={c.x} y={c.y} s={c.s} turn={-0.35} lookX={-0.6} lookY={-1} pitch={-0.55} acting={[[-1, 'calm'], [T.all, 'conviction', 0.6]]} />
      </Art>
      <Grade sat={1.1} con={1.05} vig={0.28} />
    </Stage>
  );
};

/* =============================== S5b POV up into the crown: "…and nothing to eat." =============================== */
export const S5b: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.nothing - 0.2, x: 540, y: 960, z: 1.12, r: -3}, {t: T.then, x: 540, y: 900, z: 1.22, r: 2, ease: 'sine'}];
  return (
    <Stage t={t} keys={keys}>
      <Plate src="crown" />
      <Grade sat={1.08} con={1.06} vig={0.3} />
    </Stage>
  );
};

/* =============================== S6 THE SPLIT: "Then Mark cuts the story in half." =============================== */
const TreePanel: React.FC<{t: number}> = ({t}) => {
  const c = personAt('leafy', 'christ', 1.78);
  return (
    <Stage t={t} keys={[{t: 0, x: 540, y: 960, z: 1}]}>
      <Plate src="leafy" />
      <Art><Christ t={t} x={c.x} y={c.y} s={c.s} turn={-0.35} lookX={-0.6} lookY={-1} pitch={-0.5} acting={[[-1, 'calm']]} /></Art>
    </Stage>
  );
};
const CourtCrowd: React.FC<{t: number; n?: number; busy?: boolean}> = ({t, n = 12, busy = true}) => {
  const spots = Array.from({length: n}).map((_, i) => {
    const y = lin(1300, 1640, rand(`cc${i}y`) ** 0.8);
    const x = lin(-40, 1120, rand(`cc${i}x`));
    return {x, y, i};
  }).sort((a, b) => a.y - b.y);
  return (
    <g>
      {spots.map(({x, y, i}) => {
        const s = groundScale('courtwide', y, 1.7);
        const walking = i % 3 === 0;
        const dir = i % 2 ? 1 : -1;
        const sp = 1.1 * 740 / 1.7;
        const xx = walking ? x + dir * (t % 30) * sp * s : x;
        return <P key={i} look={CROWD[i % CROWD.length]} seed={100 + i} t={t} x={xx} y={y} s={s} walking={walking} walkSpeed={sp} flip={dir < 0 && walking}
          turn={walking ? 0.35 : (i % 2 ? 0.3 : -0.3)} pose={busy && !walking && i % 4 === 1 ? 'explain' : undefined} lookX={i % 2 ? 0.5 : -0.5} acting={[[-1, 'neutral']]} />;
      })}
    </g>
  );
};
const TemplePanel: React.FC<{t: number; n?: number}> = ({t, n}) => (
  <Stage t={t} keys={[{t: 0, x: 540, y: 960, z: 1}]}>
    <Plate src="courtwide" />
    <Art><CourtCrowd t={t} n={n} /></Art>
  </Stage>
);
export const S6: React.FC<ShotProps> = ({t, T}) => {
  const K = 0.46, PW = 1080 * K, top = 640;   // v3: bigger panels — the two halves + Temple fill the width
  const slash = p01(t, T.cuts - 0.02, T.cuts + 0.16);
  const part = eio(p01(t, T.cuts + 0.18, T.half + 0.25));
  const grow = eo(p01(t, T.cuts + 0.4, T.half + 0.45));
  const gap = part * (PW / 2 + 14);
  const cx = 540 - PW / 2;
  const zoom = lin(1.6, 1.0, eio(p01(t, T.then, T.then + 0.8))) * (1 + 0.03 * p01(t, T.then + 0.8, T.in));
  const gk = K * lin(0.55, 1, grow);
  return (
    <AbsoluteFill style={{background: '#1A120A'}}>
      <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `540px ${top + 960 * K}px`}}>
        {/* Mark's page: the real parchment, out of focus behind the two stories */}
        <Img src={staticFile(plateFile('desk'))} style={{position: 'absolute', inset: 0, width: 1080, height: 1920, filter: 'blur(10px) brightness(0.85)'}} />
        {grow > 0 && <Panel x={540 - (1080 * gk) / 2} y={top + 960 * K - 960 * gk} k={gk}><TemplePanel t={t} n={9} /></Panel>}
        <Panel x={cx - gap} y={top} k={K} x0={0} x1={540}><TreePanel t={t} /></Panel>
        <Panel x={cx + gap} y={top} k={K} x0={540} x1={1080}><TreePanel t={t} /></Panel>
        <Screen>
          {slash > 0 && slash < 1 && <path d={`M 540 ${top - 30} L 540 ${top - 30 + (1920 * K + 60) * slash}`} stroke="#FFE07A" strokeWidth={10} strokeLinecap="round" />}
          <Label x={540} y={top + 1920 * K - 70} text="MARK 11" t={t} at={T.then + 0.1} until={T.half + 0.3} size={64} col="#F2D27A" />
          <Label x={cx - gap + PW / 4} y={top + 1920 * K - 80} text={'FIG TREE\n11:12–14'} t={t} at={T.half} size={38} col="#CFE3A0" />
          <Label x={cx + gap + (PW * 3) / 4} y={top + 1920 * K - 80} text={'FIG TREE\n11:20–21'} t={t} at={T.half + 0.1} size={38} col="#CFE3A0" />
          {grow > 0.8 && <Label x={540} y={top + 1920 * K - 80} text={'TEMPLE\n11:15–19'} t={t} at={T.half + 0.25} size={38} col="#F2D27A" />}
        </Screen>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ---------------- S7 MARKET (owner 2026-12-08: "show more people … the place actually got turned into a marketplace") ----------------
   Mark 11:15–16 + John 2:14: sellers and buyers, money-changers' tables, dove sellers, oxen and sheep, people carrying goods
   through the court. Everyone stands on the measured court floor (groundScale), sorted far → near; they haggle, walk and
   graze until the crash, then react with a distance delay: heads and eyes turn to Christ (eyes first), the nearest recoil,
   walkers stop, the sheep jump, the ox steps back, a cage bursts. Kept clear of the space right behind Christ's head. */
type MP = {look: Look; seed: number; x: number; y: number; pose?: string; turn?: number; flip?: boolean; walk?: number; react?: string; mood?: string};
const COURT_PPM = (y: number) => groundScale('court', y, 1) * RIG_H;
const MARKET: MP[] = [
  // far stalls along both colonnades (y 1085–1140)
  {look: CHANGER2, seed: 201, x: 300, y: 1100, pose: 'explain', turn: 0.4},
  {look: GALILEAN_WOMAN, seed: 202, x: 365, y: 1112, turn: -0.4, flip: true},
  {look: TEMPLE_PRIEST, seed: 203, x: 820, y: 1098, pose: 'explain', turn: -0.4, flip: true},
  {look: LEVITE, seed: 204, x: 760, y: 1110, turn: 0.4},
  {look: HERODIAN, seed: 205, x: 690, y: 1088, turn: 0.2},
  {look: SAMARITAN, seed: 206, x: 430, y: 1094, walk: 0.9},
  {look: FISHERMAN, seed: 207, x: 905, y: 1122, turn: -0.3, flip: true},
  // the money-changer's table in the aisle (customer + changer), the dove seller, walkers carrying goods (y 1130–1200)
  {look: CHANGER, seed: 208, x: 690, y: 1150, pose: 'explain', turn: -0.35, flip: true, react: 'recoil'},
  {look: PHARISEE, seed: 209, x: 625, y: 1162, turn: 0.35},
  {look: DOVE_SELLER, seed: 210, x: 260, y: 1150, pose: 'explain', turn: 0.4},
  {look: GALILEAN_WOMAN, seed: 211, x: 1000, y: 1214, walk: -0.6, flip: true},
  {look: LEVITE, seed: 212, x: 120, y: 1190, walk: 0.8},
  {look: HERODIAN, seed: 213, x: 1010, y: 1132, turn: -0.4, flip: true},
  // nearer buyers between the changer and Christ, and at the right edge (y 1240–1330): the strongest reactions
  {look: GALILEAN_WOMAN, seed: 214, x: 330, y: 1262, turn: 0.4, react: 'handsToCheeks', mood: 'fear'},
  {look: SAMARITAN, seed: 215, x: 405, y: 1236, turn: 0.3, react: 'recoil'},
  {look: FISHERMAN, seed: 216, x: 1010, y: 1318, turn: -0.4, flip: true, react: 'recoil'},
];
const Market: React.FC<{t: number; t0: number; tR: number; cx: number}> = ({t, t0, tR, cx}) => {
  const nodes: {y: number; el: React.ReactNode}[] = [];
  MARKET.forEach((m) => {
    const ppm = COURT_PPM(m.y), s = groundScale('court', m.y, 1.72);
    const delay = 0.1 + Math.abs(m.x - cx) * 0.00025 + (1500 - m.y) * 0.0006 + rand(`mk${m.seed}`) * 0.12;
    const tr = tR + delay;
    const tStop = tr + 0.25;
    const walking = !!m.walk && t < tStop;
    const x = m.walk ? m.x + m.walk * ppm * (Math.min(t, tStop) - t0) : m.x;
    const dirS = Math.sign(cx - x) || 1, fl = m.flip ? -1 : 1;
    const u = eo(p01(t, tr - 0.06, tr + 0.14)), uh = eo(p01(t, tr + 0.02, tr + 0.24));     // eyes lead, the head follows
    const lookX = lin(m.walk ? 0.4 * Math.sign(m.walk) * fl : (m.turn ?? 0) * 1.2, dirS * fl * 0.85, u);
    const turn = lin(m.walk ? 0.35 : m.turn ?? 0, dirS * fl * 0.45, uh);
    const poses: [number, any][] = [[-1, m.pose ?? 'idle'], ...(m.react ? [[tr, m.react] as [number, any]] : [[tr, 'idle'] as [number, any]])];
    nodes.push({y: m.y, el: <P key={m.seed} look={m.look} seed={m.seed} t={t} x={x} y={m.y} s={s} flip={m.flip} walking={walking} walkSpeed={Math.abs(m.walk ?? 0) * 740 / 1.72}
      poses={walking ? undefined : poses} turn={turn} lookX={lookX} acting={[[-1, m.pose === 'explain' ? 'conviction' : 'neutral', 0.4], [tr, 'shock'], [tr + 0.9, (m.mood ?? 'confusion') as any, 0.8]] as Cue[]} />});
  });
  // the sheep pen at the far left (the hurdle in front of them) and a tethered ox at the far right
  // the pen stands in the open floor right of Christ, behind the dove bench (the bench, a sim layer, is drawn over it)
  const yPen = 1192, pp = COURT_PPM(yPen);
  [[728, 1180, false, true], [800, 1176, true, false], [872, 1182, false, false], [762, 1186, true, true], [840, 1188, false, true]].forEach(([sx, sy, fl, gz], i) =>
    nodes.push({y: (sy as number) - 0.5, el: <Sheep key={`sh${i}`} x={sx as number} y={sy as number} ppm={COURT_PPM(sy as number)} t={t} seed={i + 3} flip={fl as boolean} graze={gz as boolean} startle={tR + 0.25 + i * 0.05} />}));
  nodes.push({y: yPen + 0.1, el: <Hurdle key="hurdle" x={800} y={yPen + 4} ppm={pp} w={230} />});
  nodes.push({y: 1124, el: <Ox key="ox" x={940} y={1124} ppm={COURT_PPM(1124)} t={t} flip startle={tR + 0.35} />});
  nodes.push({y: 1104, el: <DoveCage key="cage" x={385} y={1104} s={COURT_PPM(1104) / 330} t={t} openAt={tR + 0.3} n={4} />});
  return <g>{nodes.sort((a, b) => a.y - b.y).map((n) => n.el)}</g>;
};

/* =============================== S7 "In the middle, Jesus overturns the Temple tables:" =============================== */
/* The table, the coins and the dove bench are a REAL Bullet simulation rendered in the same camera as the court plate
   (fig_table_flip.py): Christ stands BEHIND the money table facing us, His two hands follow the table's far edge exactly
   (the track), heave it up and over TOWARD the camera, let go, and follow through. Layering = real depth: His body is
   behind the table, His arms and hands on top of it; the money-changer recoils, doves burst from the baskets on the crash. */
type Tr = {T0: number; fps: number; events: Record<string, number>; frames: Record<string, {gripNear: number[]; gripFar: number[]; tableA: number[]; tableA_rot: number[]}>};
const TR = S7TRACK as unknown as Tr;
const trF = (t: number) => Math.max(1, Math.round((t - TR.T0) * TR.fps) + 1);
const LAST7 = Math.max(...Object.keys(TR.frames).map(Number));
// He keeps hold of the edge until the table passes its balance point (~75° of tip; v2 review: letting go at the sim's 'go'
// frame, ~20°, left His hands floating in the air while the table went over on its own = "he's not flipping tables")
const HOLD7 = (() => { for (let f = TR.events.go; f <= LAST7; f++) if (Math.abs(TR.frames[f]?.tableA_rot?.[0] ?? 0) > 75) return f; return TR.events.go + 4; })();
const LAND7 = (() => { for (let f = TR.events.go; f <= LAST7; f++) if (Math.abs(TR.frames[f]?.tableA_rot?.[0] ?? 0) > 172) return f; return TR.events.go + 12; })();
export const S7: React.FC<ShotProps> = ({t, T}) => {
  const f = Math.min(LAST7, trF(t));
  const fr = TR.frames[f] ?? TR.frames[1];
  const ev = TR.events;
  const tAt = (ff: number) => TR.T0 + (ff - 1) / TR.fps;
  const tLand = tAt(LAND7);
  // Christ behind the table (0.66 m behind its centre), on the floor; scale from the measured court perspective
  const t1 = TR.frames[1];
  const cx = t1.tableA[0];
  const cy = 1472;
  const s = groundScale('court', cy, 1.78);
  const g0 = [fr.gripNear, fr.gripFar].sort((a, b) => a[0] - b[0]);
  const toRig = (p: number[]): [number, number] => [(p[0] - cx) / s, (p[1] - cy) / s];
  const holding = f >= ev.grip && f <= HOLD7;
  // v3 (owner 2026-12-08): He STARTS with both hands resting flat on the middle of the table top, then moves them lower —
  // back to the edge and down under its lip while His knees bend — then grips and flips it.
  const reachIn = p01(t, tAt(ev.grip) - 0.6, tAt(ev.grip));
  const rest: {l: [number, number]; r: [number, number]} = {l: [-104, -218], r: [104, -218]};
  const g1 = TR.frames[ev.grip];
  const gs = [g1.gripNear, g1.gripFar].sort((a, b) => a[0] - b[0]);
  // after letting go: the SHOVE — hands drive on forward and down after the edge (follow-through, arms extending toward
  // us), then settle into the open "stop" of His rebuke
  const after = p01(t, tAt(HOLD7), tAt(HOLD7) + 0.45);
  const gl = [g0[0], g0[1]].map(toRig);
  let hands: {l: [number, number]; r: [number, number]} | undefined;
  // on the top: a little in from the far edge toward the middle of the surface (screen-down = nearer us on the top)
  const onTop = (p: number[], side: number): [number, number] => toRig([p[0] - side * 34, p[1] + 52]);
  const press = Math.sin(t * 2.1) * 1.5;                                   // weight resting on the palms (breathing)
  if (f < ev.grip) {
    const k = eio(reachIn), under = Math.sin(Math.PI * k) * 16;           // arc: lifts off the top, comes back and DOWN under the lip
    const A = [onTop(gs[0], -1), onTop(gs[1], 1)], B = [toRig(gs[0]), toRig(gs[1])];
    hands = {l: [lin(A[0][0], B[0][0], k), lin(A[0][1] + press, B[0][1], k) - under * (1 - k) * 0.6 + under * k * 0.4],
             r: [lin(A[1][0], B[1][0], k), lin(A[1][1] + press, B[1][1], k) - under * (1 - k) * 0.6 + under * k * 0.4]};
  }
  else if (holding) hands = {l: gl[0], r: gl[1]};
  else if (after < 1) {
    const goF = TR.frames[HOLD7];
    const gg = [goF.gripNear, goF.gripFar].sort((a, b) => a[0] - b[0]).map(toRig);
    const push = Math.sin(Math.PI * Math.min(1, after * 1.4)) ;          // out to full extension, then easing back
    hands = {l: [gg[0][0] - 18 * push, gg[0][1] + 34 * push], r: [gg[1][0] + 18 * push, gg[1][1] + 34 * push]};
  }
  // knees bend as the hands go down to the lip (stays low), then the anticipation dip before the heave and the rise
  const lower = eio(p01(t, tAt(ev.grip) - 0.45, tAt(ev.grip))) * (1 - eio(p01(t, tAt(ev.heave), tAt(ev.heave) + 0.25)));
  const dip = lower * 9 + Math.sin(Math.PI * p01(t, tAt(ev.heave) - 0.18, tAt(ev.heave) + 0.05)) * 8;     // anticipation: dip before the heave
  const keys: CamKey[] = [{t: T.in, x: 560, y: 1180, z: 1.08}, {t: tAt(ev.heave), x: 552, y: 1240, z: 1.14, ease: 'sine'}, {t: tAt(ev.go) + 0.1, x: 548, y: 1290, z: 1.24, r: 2, ease: 'expo'},
    {t: tLand + 0.2, x: 546, y: 1320, z: 1.22, r: 2.5, ease: 'sine'}, {t: T.my, x: 544, y: 1318, z: 1.23, r: 2.5, ease: 'sine'}];
  const ch = onGround('court', 150, 1500, 1.7);
  const acting: Cue[] = [[-1, 'conviction'], [tAt(ev.grip) - 0.25, 'righteousAnger'], [tLand + 0.6, 'righteousAnger', 0.8]];
  const christ = (layer: 'body' | 'arms') => (
    <Christ t={t} x={cx} y={cy + dip} s={s} turn={0} lookX={0} lookY={0.35} pitch={0.15} hands={hands} layer={layer}
      hs={holding || (f < ev.grip && reachIn > 0.6) ? {l: 'grip', r: 'grip'} : (f < ev.grip || after < 1) ? {l: 'open', r: 'open'} : undefined} pose={hands ? undefined : 'stop'} acting={acting} />
  );
  return (
    <Stage t={t} keys={keys} shake={[hit(tLand, 6), hit(tLand + 0.2, 3)]}>
      <Plate src="court" />
      <Art>
        <Market t={t} t0={T.in} tR={tAt(ev.heave)} cx={cx} />
        <P look={CHANGER} seed={73} t={t} x={ch.x} y={ch.y} s={ch.s} poses={[[-1, 'explain'], [tAt(ev.heave), 'recoil']]} turn={0.4} lookX={0.6}
          acting={[[-1, 'neutral'], [tAt(ev.heave), 'shock'], [tLand + 0.3, 'fear']]} />
        {christ('body')}
      </Art>
      <Seq dir="s7" f={f} first={1} last={LAST7} hold={TR.events.heave - 2} />
      <Art>
        {christ('arms')}
        <DoveBurst t={t} t0={tLand - 0.02} x={840} y={1250} n={7} s={0.9} seed="s7" />
      </Art>
      <Grade sat={1.08} con={1.06} vig={0.3} />
      <Screen><Label x={470} y={360} text="MARK 11:15" t={t} at={T.overturns} until={T.my} size={50} col="#F2D27A" /></Screen>
    </Stage>
  );
};

/* =============================== S8a "My house shall be called a house of prayer…" (low angle MCU under the Royal Stoa) =============================== */
export const S8a: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.my, x: 560, y: 1000, z: 1.1}, {t: T.prayer1 + 0.2, x: 556, y: 980, z: 1.17, ease: 'sine'}, {t: T.but2, x: 554, y: 976, z: 1.18, ease: 'sine'}];
  return (
    <Stage t={t} keys={keys}>
      <Plate src="courtside" depth={0.85} />
      <Art>
        <DoveBurst t={t} t0={T.my - 0.4} x={-60} y={980} n={4} s={0.75} seed="s8" />
        <Christ t={t} x={560} y={2060} s={1.22} poses={[[-1, 'stop'], [T.house1, 'explain']]} turn={-0.12} lookX={-0.15} lookY={-0.1} pitch={-0.12}
          acting={[[-1, 'righteousAnger'], [T.house1 + 0.2, 'conviction']]} viseme={christLip(t)} />
      </Art>
      <Grade sat={1.06} con={1.06} vig={0.3} />
      <Screen><Label x={470} y={360} text="MARK 11:17" t={t} at={T.my} until={T.a1} size={50} col="#F2D27A" /></Screen>
    </Stage>
  );
};

/* =============================== S8b "…but you have made it a den of robbers." (He points at the traders) =============================== */
export const S8b: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = [{t: T.but2, x: 540, y: 1180, z: 1.08}, {t: T.den1 - 0.05, x: 560, y: 1190, z: 1.12, ease: 'sine'}, {t: T.robbers1 + 0.15, x: 610, y: 1220, z: 1.26, ease: 'expo'}, {t: T.a1, x: 614, y: 1222, z: 1.27, ease: 'sine'}];
  const c = onGround('courtwide', 250, 1760, 1.78);
  const a = onGround('courtwide', 760, 1560, 1.72), b = onGround('courtwide', 930, 1600, 1.72);
  return (
    <Stage t={t} keys={keys}>
      <Plate src="courtwide" />
      <Art>
        <CourtCrowd t={t} n={12} busy={false} />
        <P look={CHANGER2} seed={71} t={t} x={a.x} y={a.y} s={a.s} pose="recoil" flip turn={0.35} lookX={0.7} acting={[[-1, 'shock'], [T.robbers1, 'fear']]} />
        <P look={DOVE_SELLER} seed={74} t={t} x={b.x} y={b.y} s={b.s} pose="handsToCheeks" flip turn={0.35} lookX={0.7} acting={[[-1, 'fear']]} />
        <Christ t={t} x={c.x} y={c.y} s={c.s} poses={[[-1, 'idle'], [T.made - 0.15, 'pointing']]} turn={0.35} lookX={0.7} acting={[[-1, 'righteousAnger']]} viseme={christLip(t)} />
      </Art>
      <Grade sat={1.06} con={1.06} vig={0.28} />
    </Stage>
  );
};

/* =============================== S9 SPLIT SCREEN: "A tree full of leaves, with no fruit. A Temple full of people, with no prayer." =============================== */
export const S9: React.FC<ShotProps> = ({t, T}) => {
  // v4 "The tree was a warning.": the split closes onto the tree alone (crown at screen ≈ 540,773) … then a MATCH CUT on
  // "warning" to the Temple's sanctuary in the SAME spot of the frame — the tree IS the Temple, shown, not explained
  if (t >= T.tree2 - 0.03 && t < T.warning - 0.03) {
    return (
      <Stage t={t} keys={[{t: T.tree2 - 0.03, x: 540, y: 900, z: 1.2}, {t: T.warning, x: 540, y: 880, z: 1.28, ease: 'sine'}]}>
        <Plate src="leafy" />
        <Grade sat={1.08} con={1.05} vig={0.28} />
      </Stage>
    );
  }
  if (t >= T.warning - 0.03) {
    return (
      <Stage t={t} keys={[{t: T.warning - 0.03, x: 454, y: 946, z: 1.5}, {t: T.den2, x: 456, y: 936, z: 1.6, ease: 'sine'}]}>
        <Plate src="courtwide" />
        <Grade sat={0.9} con={1.08} vig={0.36} />
      </Stage>
    );
  }
  const w = eio(p01(t, T.a2 - 0.12, T.a2 + 0.22));
  const zl = 1 + 0.05 * p01(t, T.a1, T.den2), zr = 1 + 0.06 * p01(t, T.a2, T.den2);
  const lw = lin(1080, 540, w);
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: lw, height: 1920, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: lin(0, -270, w), top: 0, width: 1080, height: 1920, transform: `scale(${zl})`, transformOrigin: '540px 900px'}}>
          <Stage t={t} keys={[{t: 0, x: 540, y: 960, z: 1}]}><Plate src="leafy" /></Stage>
        </div>
      </div>
      {w > 0 && <div style={{position: 'absolute', left: lw, top: 0, width: 1080 - lw, height: 1920, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: -270, top: 0, width: 1080, height: 1920, transform: `scale(${zr})`, transformOrigin: '540px 1300px'}}>
          <TemplePanel t={t} n={16} />
        </div>
      </div>}
      {w > 0 && <Screen><path d={`M ${lw} 0 L ${lw} 1920`} stroke="#F2D27A" strokeWidth={8} /></Screen>}
      <Grade sat={1.08} con={1.05} vig={0.25} />
    </AbsoluteFill>
  );
};

/* =============================== S10/S11 Jeremiah 7:11 and 8:13 ON the real scroll sheet (lamplight) =============================== */
const JER = ['“Has this house, which is called', 'by my name, become', 'a den of robbers in your eyes?”', '', '“When I would gather them,', 'declares the LORD, there are', 'no grapes on the vine,', 'no figs on the fig tree;', 'even the leaves are withered.”'];
const JerPage: React.FC<{h7: number; h8a: number; h8b: number}> = ({h7, h8a, h8b}) => (
  <div style={{position: 'absolute', inset: 0}}>
    <PageText title="JEREMIAH 7:11" lines={JER.slice(0, 3)} hl={[h7]} key0={[2]} size={24} top={64} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 250, bottom: 0}}>
      <PageText title="JEREMIAH 8:13" lines={JER.slice(4)} hl={[h8a, h8b]} key0={[3, 4]} size={24} top={64} />
    </div>
  </div>
);
/* v3 (owner 2026-12-08: "at 37 seconds you can't even see where it says what Jeremiah said … totally cut off"): the page lies
   at 39° across the desk2 plate, so the old text ran diagonally out of the frame. Now the camera is TURNED square to the page
   (the plate rotated 38.8° and enlarged around the page centre — still the same lamplit parchment) and both verses sit level,
   large and inside the safe area, printed in ink (multiply) in the pool of lamplight. S10 reads 7:11; S11 glides down to 8:13
   and pushes in on "leaves". */
const PAGE_C = {x: 592, y: 1399};
const VLine: React.FC<{text: string; y: number; hl?: number; size?: number}> = ({text, y, hl = 0, size = 54}) => (
  <div style={{position: 'absolute', left: 150, right: 120, top: y, fontFamily: "'EB Garamond', serif", fontStyle: 'italic', fontSize: size, lineHeight: 1.05,
    color: hl > 0.5 ? '#8E1F14' : '#24160B', mixBlendMode: 'multiply', opacity: 0.94}}>
    {text}
    {hl > 0 && <div style={{position: 'absolute', left: 0, top: size * 1.1, height: 5, width: `${hl * 100}%`, background: '#8E1F14', borderRadius: 3, opacity: 0.85}} />}
  </div>
);
const VersePage: React.FC<{t: number; pan: number; z: number; ox?: number; oy?: number; h7: number; h8a: number; h8b: number; o7?: number}> = ({t, pan, z, ox = 540, oy = 960, h7, h8a, h8b, o7 = 1}) => {
  const drift = 0.4 * Math.sin(t * 0.3);
  return (
    <AbsoluteFill style={{background: '#3A1E0C'}}>
      <AbsoluteFill style={{transform: `translateY(${-pan}px) scale(${z}) rotate(${drift}deg)`, transformOrigin: `${ox}px ${oy + pan}px`}}>
        <Img src={staticFile(plateFile('desk2'))} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transformOrigin: `${PAGE_C.x}px ${PAGE_C.y}px`,
          transform: `translate(${540 - PAGE_C.x}px, ${700 - PAGE_C.y}px) rotate(38.8deg) scale(2.3)`}} />
        {/* the lamp's pool of light on the page (added as light), the far edges falling off */}
        <AbsoluteFill style={{background: 'radial-gradient(ellipse 70% 42% at 42% 50%, rgba(255,214,150,0.55), rgba(255,190,120,0.18) 60%, rgba(0,0,0,0) 80%)', mixBlendMode: 'screen'}} />
        <div style={{opacity: o7}}><div style={{position: 'absolute', left: 150, top: 670, fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: 40, letterSpacing: 3, color: '#7A1E14', mixBlendMode: 'multiply'}}>JEREMIAH 7:11</div>
        <VLine text="“Has this house, which is called" y={732} />
        <VLine text="by my name, become" y={810} />
        <VLine text="a den of robbers in your eyes?”" y={888} hl={h7} /></div>
        <div style={{position: 'absolute', left: 150, top: 1040, fontFamily: "'Cinzel', serif", fontWeight: 700, fontSize: 40, letterSpacing: 3, color: '#7A1E14', mixBlendMode: 'multiply'}}>JEREMIAH 8:13</div>
        <VLine text="“When I would gather them," y={1102} />
        <VLine text="declares the LORD, there are" y={1180} />
        <VLine text="no grapes on the vine," y={1258} />
        <VLine text="no figs on the fig tree;" y={1336} hl={h8a} />
        <VLine text="even the leaves are withered.”" y={1414} hl={h8b} />
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse 85% 70% at 50% 50%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
    </AbsoluteFill>
  );
};
export const S10: React.FC<ShotProps> = ({t, T}) => {
  const h7 = eio(p01(t, T.den2 - 0.05, T.jeremiahs + 0.2));
  // v4 "…to the Temple of his day: trust the building instead of God, and it will fall." → hard cut to Solomon's Temple STILL
  // STANDING (the same plate that burns in S12, graded cold and grey, no fire yet), tight on the porch columns, punch on "fall"
  if (t >= T.temple5 - 0.03) {
    // porch view on "to the Temple of his day" → hard CUT-IN up the great bronze columns on "Trust the building" → punch on "fall"
    const keys: CamKey[] = t < T.trust - 0.03
      ? [{t: T.temple5 - 0.03, x: 760, y: 1240, z: 1.34, r: -1.5}, {t: T.trust, x: 758, y: 1225, z: 1.4, r: -1.5, ease: 'sine'}]
      : [{t: T.trust - 0.03, x: 760, y: 1080, z: 1.52, r: -2}, {t: T.fall - 0.08, x: 758, y: 1068, z: 1.58, r: -2, ease: 'sine'},
        {t: T.fall2 + 0.14, x: 756, y: 1058, z: 1.74, r: -3, ease: 'expo'}, {t: T.jer2, x: 755, y: 1056, z: 1.76, r: -3.1, ease: 'sine'}];
    return (
      <Stage t={t} keys={keys}>
        <Plate src="solomon" style={{filter: 'saturate(0.28) brightness(0.78) contrast(1.08)'}} />
        <AbsoluteFill style={{background: 'linear-gradient(rgba(40,52,72,0.35), rgba(20,24,32,0.15))', mixBlendMode: 'multiply'}} />
        <Grade sat={0.9} con={1.06} vig={0.42} />
        <Screen><Label x={470} y={360} text="JEREMIAH 7 · c. 600 BC" t={t} at={T.temple5} size={44} col="#F2D27A" /></Screen>
      </Stage>
    );
  }
  const z = lin(1.0, 1.08, eio(p01(t, T.den2, T.temple5)));
  return <VersePage t={t} pan={-40} z={z} oy={680} h7={h7} h8a={0} h8b={0} />;
};
export const S11: React.FC<ShotProps> = ({t, T}) => {
  const h8a = eio(p01(t, T.nofigs - 0.05, T.figTree + 0.45)), h8b = eio(p01(t, T.even - 0.05, T.withered + 0.5));
  // glide down from 7:11 to 8:13 (the 8:13 block centred by "no figs"), then the punch-in lands on "leaves"
  // hard cut to the 8:13 block on "Jeremiah also" (no glide = no blended frames), a slow push, a CUT-IN on "No figs",
  // then the punch-in lands on "leaves"
  const pan = 400, o7 = 0;
  const cutIn = t >= T.nofigs - 0.03 ? 1.14 : 1;
  const z = lin(1.0, 1.04, p01(t, T.jer2, T.nofigs)) * cutIn * lin(1, 1.06, eo(p01(t, T.even - 0.05, T.even + 0.3)));
  // "even the leaves are withered" → hard cut to the fig tree's own curled, browning leaves (the hook's tree): Jeremiah's
  // words land on Jesus's tree (callback, new framing: a close push into the crown)
  if (t >= T.even - 0.03) {
    const k = [{t: T.even - 0.03, x: 520, y: 860, z: 1.55}, {t: T.even + 1.6, x: 530, y: 850, z: 1.68, ease: 'sine' as const}];
    return (
      <Stage t={t} keys={k}>
        <Plate src="hook_b" />
        <Grade sat={0.95} con={1.08} vig={0.4} />
        <Screen><Label x={470} y={360} text="JEREMIAH 8:13" t={t} at={T.even} size={44} col="#F2D27A" /></Screen>
      </Stage>
    );
  }
  return <VersePage t={t} pan={pan} z={z} ox={560} oy={640} h7={1} o7={o7} h8a={h8a} h8b={h8b} />;
};


/* =============================== S12 SMASH CUT: "And that Temple burned." (Solomon's Temple, 586 BC, 1 Kings 6–7) =============================== */
export const S12: React.FC<ShotProps> = ({t, T}) => {
  const A = anchors.solomon ?? {};
  const keys: CamKey[] = [{t: T.and3, x: 540, y: 980, z: 1.12, r: 4}, {t: T.burned, x: 540, y: 960, z: 1.2, r: 5, ease: 'sine'}, {t: T.by, x: 540, y: 950, z: 1.24, r: 5.5, ease: 'sine'}];
  const px = A.porch?.x ?? 540, py = A.porch?.y ?? 1100, ry = A.roof?.y ?? 700;
  return (
    <Stage t={t} keys={keys} shake={[hit(T.and3, 6), hit(T.burned, 5)]}>
      <Plate src="solomon" />
      {/* the real volumetric flames (Blender, own layer, 64 frames = the whole 2.1 s shot, rendered at half size) */}
      <Seq dir="s12" f={(t - T.and3) * FPS + 1} first={1} last={64} screen />
      <Art>
        {[-260, -90, 80, 240].map((dx, i) => <SmokeColumn key={i} t={t} x={px + dx} y={ry + 40} n={12} o={0.5} size={46} wind={0.5} seed={`sol${i}`} />)}
        <Embers t={t} x={px} y={py} spread={420} height={1100} n={70} wind={50} seed="b586" />
      </Art>
      <FireLight t={t} x={px} y={py - 200} r={700} o={0.45} seed="sol" />
      <Grade sat={1.12} con={1.08} vig={0.45} />
      <Screen><Label x={470} y={360} text="BABYLON · 586 BC" t={t} at={T.temple3} until={T.by} size={50} col="#F2D27A" /></Screen>
    </Stage>
  );
};

/* =============================== S13 grey dawn: "By morning, the tree was dead from the roots." (Mark 11:20–21) =============================== */
export const S13: React.FC<ShotProps> = ({t, T}) => {
  const c = personAt('dead', 'christ', 1.78), pe = personAt('dead', 'peter', 1.74), an = personAt('dead', 'andrew', 1.72), jo = personAt('dead', 'john', 1.7);
  const tree = anchors.dead?.tree;
  // v3: tighter — the v2 frame was half grass with small figures (the anchors put the group at y ≈ 1050)
  const keys: CamKey[] = [{t: T.by, x: 560, y: 1000, z: 1.2}, {t: T.dead, x: 550, y: 1020, z: 1.26, ease: 'sine'}, {t: T.roots + 0.3, x: tree?.x ?? 480, y: (tree?.y ?? 1500) - 120, z: 1.42, ease: 'cubic'}, {t: T.within, x: tree?.x ?? 480, y: (tree?.y ?? 1500) - 116, z: 1.45, ease: 'sine'}];
  return (
    <Stage t={t} keys={keys}>
      <Plate src="dead" />
      <Art>
        <P look={JOHN_APOSTLE} seed={13} t={t} x={jo.x} y={jo.y} s={jo.s} flip turn={0.4} lookX={0.7} acting={[[-1, 'curious', 0.5], [T.dead, 'awe', 0.7]]} />
        <P look={ANDREW} seed={23} t={t} x={an.x} y={an.y} s={an.s} flip turn={0.4} lookX={0.7} acting={[[-1, 'awe', 0.6]]} />
        <Christ t={t} x={c.x} y={c.y} s={c.s} turn={0.4} lookX={0.7} lookY={0.2} acting={[[-1, 'calm'], [T.dead, 'humility']]} />
        <P look={PETER_ICON} seed={33} t={t} x={pe.x} y={pe.y} s={pe.s} poses={[[-1, 'idle'], [T.dead - 0.3, 'pointing']]} turn={0.5} lookX={0.8} lookY={0.3}
          acting={[[-1, 'calm'], [T.dead, 'shock', 0.7], [T.roots, 'awe']]} />
      </Art>
      <Grade sat={0.92} con={1.04} vig={0.3} />
      <Screen><Label x={470} y={360} text="MARK 11:20" t={t} at={T.morning} until={T.within} size={50} col="#F2D27A" /></Screen>
    </Stage>
  );
};

/** limestone DUST from a collapsing front (real collapses throw a pale cloud that pours down the face and rolls out at the
 *  foot). Seeded puffs: born where the courses break (upper face, in the order of the release wave: top-centre first), each
 *  grows ∝ √age, sinks with the falling stone, spreads sideways; a second band rolls out along the base. Lit warm by the sun. */
const DustBillow: React.FC<{t: number; t0: number; x: number; top: number; w: number; h: number; o?: number; seed: string}> = ({t, t0, x, top, w, h, o = 0.42, seed}) => {
  if (t < t0) return null;
  const puffs: React.ReactNode[] = [];
  for (let i = 0; i < 34; i++) {
    const base = i >= 22;                                   // the last 12 roll out along the foot
    const u = rand(`${seed}u${i}`) * 2 - 1;
    const born = t0 + (base ? 0.6 + 0.05 * (i - 22) : 0.12 + Math.abs(u) * 0.45 + rand(`${seed}b${i}`) * 0.25);
    const age = t - born;
    if (age <= 0) continue;
    const r = (base ? 22 : 14) + (base ? 50 : 34) * Math.sqrt(age);
    const px = x + u * w * (base ? 0.8 : 0.55) + Math.sign(u) * (base ? 70 : 30) * age;
    const py = base ? top + h - 10 - 18 * age : top + rand(`${seed}y${i}`) * h * 0.25 + 120 * age * age + 30 * age;
    const a = Math.min(1, age / 0.18) * (base ? 0.55 : 0.5) * o;
    const lit = rand(`${seed}c${i}`) < 0.5 ? '#D9CCB3' : '#BFAF94';
    puffs.push(<circle key={i} cx={px} cy={py} r={r} fill={lit} opacity={a} style={{filter: `blur(${Math.round(r * 0.45)}px)`}} />);
  }
  return <g>{puffs}</g>;
};

/* =============================== S14 "Within forty years, the Temple fell," (85 mm across the Kidron, past the dead tree) =============================== */
export const Counter: React.FC<{t: number; a: number; b: number}> = ({t, a, b}) => {
  if (t < a) return null;
  const k = eio(p01(t, a, b));
  const yr = Math.round(lin(30, 70, k));
  const pop = 0.9 + 0.1 * eo(Math.min(1, (t - a) / 0.1));
  return (
    <g transform={`translate(690 1420) scale(${pop})`}>
      <text x={4} y={6} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={120} fill="#000" opacity={0.35} stroke="#000" strokeWidth={18} strokeLinejoin="round">AD {yr}</text>
      <text x={0} y={0} textAnchor="middle" fontFamily="'Cinzel', serif" fontWeight={900} fontSize={120} fill={k >= 1 ? '#FF9A4A' : '#F2D27A'} stroke="#1B1611" strokeWidth={18} strokeLinejoin="round" paintOrder="stroke">AD {yr}</text>
    </g>
  );
};
const S14_T0 = (T: Record<string, number>) => T.fell - 0.8;   // fig_temple_fall v2: T0 = T_COLL − 0.2, T_COLL = fell − 0.6
export const S14: React.FC<ShotProps> = ({t, T}) => {
  const A = anchors.olives14 ?? {};
  const top: {x: number; y: number; pxPerM?: number} = A.sanctuary_top ?? {x: 600, y: 900}, porch = A.porch ?? {x: 600, y: 1100};
  const f = Math.round((t - S14_T0(T)) * FPS) + 1;
  const fire = eio(p01(t, T.years, T.fell + 0.2));
  const keys: CamKey[] = [{t: T.within, x: 560, y: 990, z: 1.06}, {t: T.fell - 0.65, x: porch.x, y: porch.y - 120, z: 1.18, ease: 'sine'}, {t: T.fell + 0.12, x: porch.x, y: porch.y - 150, z: 1.34, ease: 'expo'}, {t: T.not + 0.15, x: porch.x, y: porch.y - 150, z: 1.38, ease: 'sine'}];
  return (
    <Stage t={t} keys={keys} shake={[hit(T.fell - 0.2, 4), hit(T.fell + 0.15, 6), hit(T.fell + 0.5, 4)]}>
      <Plate src="olives14_bg" />
      <Seq dir="s14" f={f} first={1} last={48} hold={3} />   {/* fig_temple_fall v2: break = frame 7 (motion from 4), fell = 25, END = 48 */}
      <Art>
        {fire > 0.05 && [-140, 0, 150].map((dx, i) => <SmokeColumn key={i} t={t} x={top.x + dx} y={top.y + 80} n={12} o={0.55 * fire} size={38} wind={0.7} seed={`s70${i}`} />)}
        {fire > 0.05 && <Embers t={t} x={porch.x} y={porch.y} spread={300} height={900} n={40} wind={40} seed="e70" o={fire} />}
        <DustBillow t={t} t0={T.fell - 0.5} x={top.x} top={top.y} w={(top.pxPerM ?? 5.4) * 50} h={(top.pxPerM ?? 5.4) * 50} seed="d70" />
      </Art>
      <FireLight t={t} x={porch.x} y={porch.y} r={520} o={0.4 * fire} seed="s14" />
      <Grade sat={1.1} con={1.06} warm={0.03} vig={0.32} />
      <Screen><Counter t={t} a={T.forty - 0.05} b={T.years + 0.5} /><Label x={470} y={360} text="JOSEPHUS · JEWISH WAR 6" t={t} at={T.temple4} until={T.not} size={40} col="#F2D27A" /></Screen>
    </Stage>
  );
};

/* =============================== S15 PAYOFF: "not one stone left on another." (the real limestone wall collapses — cut mid-fall) =============================== */
const S15_T0 = (T: Record<string, number>) => T.not - 0.6;
export const S15: React.FC<ShotProps> = ({t, T}) => {
  const f = Math.round((t - S15_T0(T)) * FPS) + 1;
  const keys: CamKey[] = [{t: T.not, x: 540, y: 960, z: 1.04, r: -1.5}, {t: T.another, x: 556, y: 1000, z: 1.1, r: 1, ease: 'cubic'}, {t: T.another + 1.2, x: 570, y: 1040, z: 1.14, r: 2, ease: 'sine'}];
  return (
    <Stage t={t} keys={keys} shake={[hit(T.not + 0.3, 4), hit(T.stone + 0.3, 5), hit(T.another + 0.25, 6)]} bg="#2A1A14">
      {/* the burning city's sky behind the wall (smoke lit from below) */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, #1E1412 0%, #5A2A18 38%, #B85A24 66%, #4A2A1A 100%)'}} />
      <Art depth={0.4}>
        {[160, 520, 880].map((sx, i) => <Smoke key={i} t={t} x={sx} y={1100} height={1100} o={0.6} wind={70} width={120} seed={`s15${i}`} />)}
      </Art>
      <Seq dir="s15" f={f} first={17} last={83} />
      <Art><Embers t={t} x={540} y={1900} spread={500} height={1500} n={40} wind={60} seed="e15" /></Art>
      <Grade sat={1.08} con={1.07} vig={0.34} />
      <Screen><Label x={470} y={360} text="MARK 13:2" t={t} at={T.not} until={99} size={50} col="#F2D27A" /></Screen>
    </Stage>
  );
};
