/* "What happens the moment you die?" — the shots. Stylized toon 3D sets (MomentSets.tsx) with the 2D CharacterRig people in
   them, inside SceneWrapper (handheld drift, grain, vignette, grade, rim light). Christ: `holy` (reverence guard), no halo
   ever; divine light = broad light from behind/above. The crucifixion is shown with reverence: no wounds, no nails in close-up,
   the criminals tied by the arms (icon convention). Word times: momentTimes.ts. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {CharacterRig} from '../engine/CharacterRig';
import {SceneWrapper, GradeName} from '../engine/SceneWrapper';
import {Cam3, Cam3Key, Char3, Stylized3DEnvironment, V3, camAt, makeCamera, project} from '../engine/Stylized3DEnvironment';
import {PaintedPreset, PaintedPresetName, PaintedSky, PaintedWorld, paintedCharLight, paintedRig, PAINTED_PRESETS} from '../engine/PaintedLight';
import {FocusVignette} from '../engine/ViewerFocus';
import {CHRIST} from '../characters/cast';
import {CHRIST_CROSS, THEOTOKOS, JOHN_APOSTLE} from '../god/GodProps';
import {CHRIST_RISEN} from '../god/GodScenes';
import {ROMAN_AUXILIARY} from '../lore/loreCast';
import {PAUL_L} from '../prayer/PrayerScenes';
import {QuillHeld} from '../sack/SackScenes';
import {Look} from '../characters/Person';
import {CROSS, DESK_TOP, GolgothaSet, LAMP_POS, PARADISE, ParadiseSet, PaulDesk, PaulRoomSet, TOMBS, TOMB_Z, DOOR_Z, feetY, golgothaH, paradiseH} from './MomentSets';
import {ShotProps, T, christLip, paulLip, thiefLip} from './momentTimes';
import {DarkeningSky} from './MomentSky';
import {ThumbText} from '../components/ThumbKit';

/* ---------------- helpers ---------------- */
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const ramp = (t: number, a: number, d = 0.35) => smooth((t - a) / d);
const lerp = (a: number, b: number, k: number) => a + (b - a) * clamp(k);
const pop = (t: number, at: number) => {
  const u = (t - at) * 30;
  if (u < 0) return 0;
  if (u < 3) return 0.85 + (u / 3) * 0.2;
  if (u < 6) return 1.05 - ((u - 3) / 3) * 0.05;
  return 1;
};
const FONT = "'Montserrat', 'Arial Black', sans-serif";
const SERIF = "'EB Garamond', 'Times New Roman', serif";
const INK = '#16110C', GOLD_L = '#FFE08A';

const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; t: number; at: number; anchor?: 'start' | 'middle' | 'end'; until?: number}> = ({x, y, text, size = 46, color = '#FFFFFF', t, at, anchor = 'middle', until}) => {
  const s = pop(t, at) * (until !== undefined ? 1 - ramp(t, until, 0.12) : 1);
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <text textAnchor={anchor} fontFamily={FONT} fontWeight={900} fontSize={size} fill={color} stroke={INK} strokeWidth={size * 0.2}
        strokeLinejoin="round" paintOrder="stroke" style={{filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.45))'}}>{text}</text>
    </g>
  );
};
/** Scripture / place stamp (small, top-left, inside the safe area) */
const Stamp: React.FC<{text: string; t: number; at: number; y?: number; until?: number}> = ({text, t, at, y = 300, until}) => (
  <Label x={70} y={y} text={text} size={40} color={GOLD_L} t={t} at={at} anchor="start" until={until} />
);
const svgFull: React.CSSProperties = {position: 'absolute', inset: 0};
const Over: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={svgFull}>{children}</svg>
);
const Wrap: React.FC<{t: number; children: React.ReactNode; grade?: GradeName; seed: string; particles?: 'dust' | 'embers' | null; light?: {color: string; angle: number; strength: number}}> = ({t, children, grade = 'neutral', seed, particles = 'dust', light = {color: '#FFD9A0', angle: 125, strength: 0.7}}) => (
  <SceneWrapper t={t} seed={seed} light={light} grade={grade} particles={particles} vignette={0.2} grain={0.035}>
    {children}
    <FocusVignette strength={0.35} cy={0.42} />
  </SceneWrapper>
);
/** a frame-0 style spring punch-in (1 + a → 1) starting at `at` */
const punchAt = (t: number, at: number, a = 0.1) => (t < at ? 1 : 1 + a * Math.exp(-(t - at) * 7) * Math.cos((t - at) * 9));
/** an impact shake (3–6 px over 5 frames) */
const shakeAt = (t: number, at: number, px = 5) => {
  const u = (t - at) * 30;
  if (u < 0 || u > 5) return [0, 0];
  const k = 1 - u / 5;
  return [Math.sin(u * 7.3) * px * k, Math.cos(u * 6.1) * px * k];
};

/* ---------------- looks ---------------- */
/** the criminal who asked (Luke 23:40–42): never named in Scripture; lean, weathered, short dark hair, short beard */
const THIEF: Look = {...CHRIST_CROSS, skin: '#C9946A', skinShade: '#A9764E', feet: '#C9946A', hair: '#2A1E16', hairStyle: 'short', hairVariant: undefined,
  beard: 'short', beardColor: '#2A1E16', face: {eyeGap: 42, eyeScale: 0.95, eyeShape: 'deep', nose: 'hook', stache: 'thin', lines: false, hollow: true, hollowSoft: true, smile: 0.1, blush: 0}} as Look;
/** the other criminal (Luke 23:39): turned away, in the background only */
const OTHER: Look = {...CHRIST_CROSS, skin: '#B98A62', skinShade: '#9A6E48', feet: '#B98A62', hair: '#1E1610', hairStyle: 'baldSides', hairVariant: undefined,
  beard: 'trimmed', beardColor: '#1E1610', face: {eyeGap: 40, eyeShape: 'almond', nose: 'button', stache: 'droop', lines: true, smile: 0.05, blush: 0}} as Look;
/** the same man in paradise: clothed in white (Rev 6:11), holding his cross as in the old icons of the Good Thief */
const THIEF_WHITE: Look = {...THIEF, kilt: false, loincloth: false, sleeves: 'normal', robe: '#F4EFE2', robeShade: '#DCD3BE', sleeveColor: '#F4EFE2', feet: '#C9946A'} as Look;

const CrossHeld: React.FC = () => (
  <g transform="translate(0 0)">
    <rect x={-11} y={-600} width={22} height={930} rx={3} fill="#6E5238" stroke={INK} strokeWidth={6} />
    <rect x={-92} y={-560} width={184} height={22} rx={3} fill="#5A4230" stroke={INK} strokeWidth={6} />
    <path d="M -6 -590 L -6 310" stroke="#8A6A48" strokeWidth={4} opacity={0.6} />
  </g>
);
/** v3 (owner 2026-12-10): ONE rope LASHING each wrist to the crossbeam — "a replacement to represent the nails".
    Historically right too: Roman authors and the Jehohanan find (no hand-bone trauma) show victims were often TIED. ONE lashing per arm, at the wrist (owner 2026-12-10) = 3 turns around arm + beam, a diagonal binding turn across them, a knot under the beam and a short loose end that sways.
    Drawn over the arm in rig space (the hand is at ±272, −440; the wrist ≈ ±228; the beam is 0.15 m ≈ 60 units tall). */
const ROPE = '#A3845A', ROPE_D = '#6E5536', ROPE_L = '#CDB48A', ROPE_INK = '#24190F';
const Lashing: React.FC<{cx: number; cy: number; s: number; sd: number; turns?: number; t: number; seed: number}> = ({cx, cy, s, sd, turns = 3, t, seed}) => {
  const hT = 26 * s, hB = 15 * s, gap = 11 * s;
  const band = (x: number, tilt: number, key: string) => {
    const d = `M ${x + tilt * s} ${cy - hT} Q ${x + (tilt + 4 * sd) * s} ${cy - (hT - hB) / 2} ${x - tilt * s} ${cy + hB}`;
    return (
      <g key={key}>
        <path d={d} stroke={ROPE_INK} strokeWidth={12 * s} strokeLinecap="round" fill="none" />
        <path d={d} stroke={ROPE} strokeWidth={7.5 * s} strokeLinecap="round" fill="none" />
        <path d={d} stroke={ROPE_D} strokeWidth={7.5 * s} strokeDasharray={`${2.4 * s} ${4.2 * s}`} fill="none" opacity={0.8} />
        <path d={d} stroke={ROPE_L} strokeWidth={2 * s} strokeLinecap="round" fill="none" opacity={0.75} transform={`translate(${-1.6 * s * sd} 0)`} />
      </g>
    );
  };
  const xs = Array.from({length: turns}).map((_, i) => cx + (i - (turns - 1) / 2) * gap * sd);
  const kx = xs[turns - 1] + 3 * s * sd, ky = cy - hT + 2 * s;
  return (
    <g>
      {xs.map((x, i) => band(x, i % 2 ? -2.5 : 2.5, `b${i}`))}
      {/* the diagonal binding turn across the wraps */}
      {band((xs[0] + xs[turns - 1]) / 2, ((turns - 1) * gap / s) * 0.5 * sd, 'd')}
      {/* the knot on top of the beam, with a short tucked end */}
      <path d={`M ${kx} ${ky} q ${7 * s * sd} ${-4 * s} ${12 * s * sd} ${2 * s}`} stroke={ROPE_INK} strokeWidth={8 * s} strokeLinecap="round" fill="none" />
      <path d={`M ${kx} ${ky} q ${7 * s * sd} ${-4 * s} ${12 * s * sd} ${2 * s}`} stroke={ROPE} strokeWidth={4.5 * s} strokeLinecap="round" fill="none" />
      <ellipse cx={kx} cy={ky} rx={7.5 * s} ry={6 * s} fill={ROPE} stroke={ROPE_INK} strokeWidth={3 * s} />
    </g>
  );
};
const Ropes: React.FC<{x: number; y: number; s: number; t: number; seed: number}> = ({x, y, s, t, seed}) => (
  <g>
    {[-1, 1].map((sd) => (
      <g key={sd}>
        <Lashing cx={x + sd * 226 * s} cy={y - 440 * s} s={s} sd={sd} t={t} seed={seed + sd} />
      </g>
    ))}
  </g>
);
/** a warm glow drawn BEHIND a holy figure (broad, never a ring at the head) */
const GlowBehind: React.FC<{x: number; y: number; s: number; o?: number; id: string}> = ({x, y, s, o = 1, id}) => (
  <g style={{mixBlendMode: 'screen'}}>
    <defs><radialGradient id={id}><stop offset="0" stopColor="#FFF4D0" stopOpacity={0.85 * o} /><stop offset="0.5" stopColor="#FFD98A" stopOpacity={0.35 * o} /><stop offset="1" stopColor="#FFD98A" stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={x} cy={y - 330 * s} rx={520 * s} ry={700 * s} fill={`url(#${id})`} />
  </g>
);

/* ---------------- presets (colour keys) ---------------- */
/** the darkened hour (Mark 15:33): a brown-grey gloom, the sun a dull disc */
export const GLOOM: PaintedPreset = {...PAINTED_PRESETS.storm, keyColor: '#D8C8B0', keyI: 1.9, keyDir: [0.45, 0.62, 0.55],
  fog: ['#5E544C', '#6E6258', '#8A7C68'], fogNear: 8, fogFar: 78, bg: '#6E6258', hemiSky: '#7A7068', hemiGround: '#3A3028',
  litTint: [0.98, 0.94, 0.88], shadowTint: [0.74, 0.76, 0.86], termAmt: 0.18, termTint: [1.2, 0.95, 0.8], rim: 0.15};
/** the ninth hour after: low red-gold light breaking under the cloud */
export const EVENING: PaintedPreset = {...PAINTED_PRESETS.golden, keyColor: '#F09A62', keyI: 2.2, keyDir: [-0.8, 0.22, 0.4],
  fog: ['#6A4A40', '#8A5E4C', '#B87A58'], fogNear: 6, fogFar: 44, bg: '#8A5E4C', sky: 'sunset', litTint: [1.05, 0.88, 0.74], rim: 0.6};
export const DAWN: PaintedPreset = {...PAINTED_PRESETS.dawn, keyDir: [-0.7, 0.3, 0.5], fog: ['#8E7680', '#B8887A', '#E2A27A'], fogNear: 9, fogFar: 48,
  heightFog: {amt: 0.18, y0: -0.5, y1: 2.0, color: '#D8A898'}, bg: '#B8887A', shadowVal: 0.42};
const EDEN: PaintedPreset = {...PAINTED_PRESETS.grove, keyColor: '#FFE8B8', keyI: 3.0, keyDir: [-0.2, 0.7, -0.6],
  fog: ['#D8DCA8', '#EAEAC8', '#FFF6DA'], fogNear: 14, fogFar: 150, bg: '#F4EED0', gobo: 0.35, rim: 0.5};
const LAMP: PaintedPreset = {...PAINTED_PRESETS.lamp, keyDir: [-0.55, 0.45, 0.65]};

/** the darkness over the land (Mark 15:33): a low brown-grey overcast, soft drifting cloud masses, no stars, no moon */
const GloomSky: React.FC<{t: number}> = ({t}) => (
  <g>
    <defs>
      <linearGradient id="gloomG" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#2E2924" /><stop offset="0.45" stopColor="#4E453C" /><stop offset="0.62" stopColor="#6E6256" /><stop offset="1" stopColor="#7C6E62" />
      </linearGradient>
      <filter id="gloomBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="38" /></filter>
    </defs>
    <rect width={1080} height={1920} fill="url(#gloomG)" />
    <g filter="url(#gloomBlur)">
      {[[120, 260, 420, 110, '#5A5048', 0.8], [760, 180, 480, 120, '#3A332D', 0.85], [400, 520, 560, 130, '#625649', 0.7],
        [980, 640, 420, 100, '#4A4139', 0.75], [-40, 760, 460, 110, '#5E5348', 0.7], [620, 860, 520, 90, '#776A5C', 0.6]].map(([x, y, rx, ry, c, op], i) => (
        <ellipse key={i} cx={(x as number) + ((t * (8 + i * 3)) % 1400) - 200} cy={y as number} rx={rx as number} ry={ry as number} fill={c as string} opacity={op as number} />
      ))}
    </g>
  </g>
);

/* ================= GOLGOTHA VIEW (one set, many angles) ================= */
type Who = 'thief' | 'christ' | 'other';
const POS = (who: Who): V3 => [who === 'thief' ? CROSS.thiefX : who === 'christ' ? CROSS.christX : CROSS.otherX, feetY(who), CROSS.z];
export const HEAD = (who: Who): V3 => { const p = POS(who); return [p[0], p[1] + 1.5, p[2]]; };
type Crucified = {
  alive?: boolean; acting?: React.ComponentProps<typeof CharacterRig>['acting']; aim?: [number, number]; turn?: number; tilt?: number;
  pitch?: number; eyesClosed?: number; viseme?: string; flip?: boolean;
  /** opt-in (forgive v8, 2026-12-12): a different Look (e.g. CHRIST_CROSS + perizoma); default = the video's own look, unchanged */
  look?: Look;
};
type GolOpts = {
  t: number; keys: Cam3Key[]; preset: PaintedPreset; seed: string; grade?: GradeName;
  thief?: Crucified | null; christ?: Crucified | null; other?: Crucified | null;
  witnesses?: boolean; roll?: number[]; glow?: number[]; risen?: {pos: V3; o: number; door?: number} | null;
  sun?: {x: number; y: number; o: number};
  /** opt-in: where the painted sky puts its sun (screen px); default = the preset's own place */
  skySun?: [number, number];
  /** opt-in: true = no floating dust over the sky (the crucifixion sky rule) */
  noDust?: boolean;
  overlay?: (cam: THREE.PerspectiveCamera) => React.ReactNode;
  under?: (cam: THREE.PerspectiveCamera) => React.ReactNode;
  punch?: number; shake?: [number, number];
  /** opt-in (forgive video, 2026-12-11): extra people on the set (e.g. Christ walking the road); default none = unchanged */
  extra?: (light: {color: string; angle: number; strength: number}) => Char3[];
  /** screen y of the far horizon band in the darkening sky (v3) */
  horizon?: number;
  /** opt-in (assessment 2026-12-09): NatureKit v2 tomb garden */
  v2?: boolean;
};
const crucified = (who: Who, o: Crucified, t: number, light: {color: string; angle: number; strength: number}): Char3 => ({
  id: who, pos: POS(who), noShadow: true, render: (p) => (
    <g>
      <CharacterRig look={o.look ?? (who === 'thief' ? THIEF : who === 'other' ? OTHER : CHRIST_CROSS)} holy={who === 'christ'} x={p.x} y={p.y} scale={p.scale} t={t}
        seed={who === 'thief' ? 71 : who === 'christ' ? 61 : 73} shadow={false} pose="cross" flip={o.flip}
        acting={o.alive === false ? [[-1, 'repose']] : (o.acting ?? [[-1, 'neutral']])} aim={o.aim} turn={o.turn} tilt={o.tilt} pitch={o.pitch}
        eyesClosed={o.eyesClosed} viseme={o.viseme ?? 'X'}
        breathe={o.alive !== false} blinks={o.alive !== false} darts={o.alive !== false} weight={false}
        light={light} formLight bounce="#C8B494" handShape={{l: 'relaxed', r: 'relaxed'}} />
      <Ropes x={p.x} y={p.y} s={p.scale} t={t} seed={who === 'thief' ? 3 : who === 'christ' ? 5 : 7} />
    </g>
  )});
export const GolView: React.FC<GolOpts> = (o) => {
  const {t} = o;
  const cam3: Cam3 = camAt(t, o.keys);
  const cam = makeCamera(cam3);
  const PL = paintedRig(o.preset);
  const cl = paintedCharLight(o.preset, cam3);
  const chars: Char3[] = [];
  if (o.thief !== null && o.thief !== undefined) chars.push(crucified('thief', o.thief, t, cl));
  if (o.christ !== null && o.christ !== undefined) chars.push(crucified('christ', o.christ, t, cl));
  if (o.other !== null && o.other !== undefined) chars.push(crucified('other', o.other, t, cl));
  if (o.witnesses) {
    const W: {id: string; look: Look; x: number; z: number; flip?: boolean; holy?: boolean; seed: number}[] = [
      {id: 'mary', look: THEOTOKOS, x: -1.2, z: 0.75, holy: true, seed: 62},
      {id: 'john', look: JOHN_APOSTLE, x: 1.2, z: 0.8, flip: true, holy: true, seed: 63},
      {id: 'soldier', look: ROMAN_AUXILIARY, x: 3.9, z: 1.7, flip: true, seed: 64},
    ];
    for (const w of W) chars.push({id: w.id, pos: [w.x, golgothaH(w.x, w.z), w.z], render: (p) => (
      <CharacterRig look={w.look} holy={w.holy} x={p.x} y={p.y} scale={p.scale} t={t} seed={w.seed} flip={w.flip}
        acting={[[-1, w.holy ? 'grief' : 'neutral', 0.8]]} aim={[w.flip ? -0.2 : 0.2, -0.8]} pitch={-0.4} light={cl} formLight bounce="#C8B494" />
    )});
  }
  if (o.risen && o.risen.o > 0) {
    const rp = o.risen.pos;
    const di = o.risen.door;
    let clip: React.ReactNode = null;
    if (di !== undefined && rp[2] < DOOR_Z + 0.35) {
      const tb = TOMBS[di], fy = golgothaH(tb.x, TOMB_Z + 0.6);
      const a = project(cam, [tb.x - 0.4, fy + 1.18, DOOR_Z]), b = project(cam, [tb.x + 0.4, fy + 0.1, DOOR_Z]);
      clip = <clipPath id="doorclip"><rect x={a.x} y={a.y} width={b.x - a.x} height={b.y - a.y + 400} /></clipPath>;
    }
    chars.push({id: 'risen', pos: rp, noShadow: !!clip, render: (p) => (
      <g opacity={o.risen!.o} clipPath={clip ? 'url(#doorclip)' : undefined}>
        {clip}
        <GlowBehind x={p.x} y={p.y} s={p.scale} id="rg" />
        <CharacterRig look={CHRIST_RISEN} holy x={p.x} y={p.y} scale={p.scale} t={t} seed={61} acting={[[-1, 'calm']]} pose="idle" handShape={{l: 'relaxed', r: 'relaxed'}}
          aim={[0, 0]} light={{color: '#FFE2A8', angle: 200, strength: 0.9}} formLight bounce="#E8D0A8" />
      </g>
    )});
  }
  if (o.extra) chars.push(...o.extra(cl));
  const [sx, sy] = o.shake ?? [0, 0];
  return (
    <Wrap t={t} seed={o.seed} grade={o.grade ?? 'trial'} light={cl} particles={o.preset === GLOOM || o.noDust ? null : 'dust'}>
      <AbsoluteFill style={{transform: `translate(${sx}px, ${sy}px) scale(${o.punch ?? 1})`, transformOrigin: '50% 45%'}}>
        <Over>
          {o.preset === GLOOM ? <DarkeningSky t={t} dim={0.3 + 0.35 * clamp(t / 15)} sunX={o.sun?.x ?? 840} sunY={o.sun?.y ?? 360} sunO={o.sun?.o ?? 0.7} horizon={o.horizon ?? 1150} />
            : <PaintedSky preset={o.preset} t={t} horizon={1050} sunX={o.skySun?.[0]} sunY={o.skySun?.[1]} />}
          {o.sun && o.preset !== GLOOM && <g style={{mixBlendMode: 'screen'}}><circle cx={o.sun.x} cy={o.sun.y} r={56} fill="#D8C8A8" opacity={0.3 * o.sun.o} style={{filter: 'blur(10px)'}} /><circle cx={o.sun.x} cy={o.sun.y} r={130} fill="#E8D0A0" opacity={0.12 * o.sun.o} /></g>}
          {o.under && o.under(cam)}
        </Over>
        <Stylized3DEnvironment t={t} camera={cam3} transparent light={PL.light}
          set={<PaintedWorld preset={o.preset} t={t}><GolgothaSet t={t} roll={o.roll} glow={o.glow} v2={o.v2 ?? true} /></PaintedWorld>} characters={chars} />
        <Over>
          <g style={{mixBlendMode: 'screen'}}>
            {(o.glow ?? []).map((gl, i) => {
              if (gl <= 0.01) return null;
              const tb = TOMBS[i], fy = golgothaH(tb.x, TOMB_Z + 0.6);
              const c = project(cam, [tb.x, fy + 0.55, TOMB_Z + 0.25]), top = project(cam, [tb.x, fy + 1.1, TOMB_Z + 0.25]);
              const r = Math.max(4, c.y - top.y);
              return <ellipse key={i} cx={c.x} cy={c.y + r * 0.25} rx={r * 0.55} ry={r * 0.6} fill="#FFD898" opacity={0.3 * gl} style={{filter: `blur(${r * 0.3}px)`}} />;
            })}
          </g>
        </Over>
        {o.overlay && <Over>{o.overlay(cam)}</Over>}
      </AbsoluteFill>
    </Wrap>
  );
};

/* camera helpers around a head */
const near = (h: V3, dx: number, dy: number, dz: number): V3 => [h[0] + dx, h[1] + dy, h[2] + dz];
const TH = HEAD('thief'), CH = HEAD('christ');
/** frame a face: `H` = metres of picture height, the face centre lands at screen y `faceY`, the camera sits `yaw`° around
    (from +z toward +x) and `elev`° up (negative = low angle, looking up) */
const fr = (t: number, h: V3, H: number, faceY: number, yaw: number, elev: number, fov = 34): Cam3Key => {
  const d = H / (2 * Math.tan((fov * Math.PI) / 360));
  const y = (yaw * Math.PI) / 180, e = (elev * Math.PI) / 180;
  const tg: V3 = [h[0], h[1] + ((faceY - 960) / 1920) * H, h[2]];
  return {t, pos: [tg[0] + d * Math.sin(y) * Math.cos(e), tg[1] + d * Math.sin(e), tg[2] + d * Math.cos(y) * Math.cos(e)], target: tg, fov};
};

/* ======================= S1 HOOK (0 → 2.17 s): CU — the criminal turns to Jesus: "Jesus, remember me." ======================= */
const S1_KEYS: Cam3Key[] = [
  fr(0, TH, 2.1, 1190, 24, -8, 32),
  fr(2.3, TH, 1.9, 1170, 20, -7, 32),
];
export const S1Picture: React.FC<{t: number}> = ({t}) => (
  <GolView t={t} keys={S1_KEYS} preset={GLOOM} seed="m1" punch={punchAt(t, 0, 0.12) * (1 + 0.05 * easeOut((t - 0.95) / 0.25))}
    sun={{x: 860, y: 420, o: 1 - 0.6 * ramp(t, 0.9, 0.2)}}
    thief={{acting: [[-1, 'plea', 0.7], [0.85, 'plea', 1]], aim: [0.75, -0.55], turn: 0.5, pitch: lerp(0.15, -0.35, ramp(t, 0.85, 0.25)), viseme: thiefLip(t)}}
    christ={null} other={null}
    overlay={() => (
      <g>
        <defs><radialGradient id="s1v" cx="540" cy="1230" r="760" gradientUnits="userSpaceOnUse">
          <stop offset="0.42" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#0C0907" stopOpacity={0.72} /></radialGradient></defs>
        <rect width={1080} height={1920} fill="url(#s1v)" />
      </g>
    )} />
);
export const S1: React.FC<ShotProps> = ({t}) => <S1Picture t={t} />;

/* ======================= S2 (2.17 → 5.94): WIDE low angle — three crosses against the gloom ======================= */
const S2_KEYS: Cam3Key[] = [
  {t: 2.17, pos: [1.4, 1.5, 14.5], target: [-0.3, 2.3, 0], fov: 40},
  {t: T.jesus2 - 0.05, pos: [1.2, 1.5, 13.4], target: [-0.3, 2.35, 0], fov: 40},
  {t: T.jesus2 + 0.25, pos: [0.6, 1.6, 10.8], target: [-0.9, 2.6, 0], fov: 36},
  {t: 6.2, pos: [0.5, 1.6, 10.4], target: [-0.9, 2.6, 0], fov: 36},
];
export const S2: React.FC<ShotProps> = ({t}) => (
  <GolView t={t} keys={S2_KEYS} preset={GLOOM} seed="m2" sun={{x: 820, y: 360, o: 0.9}} witnesses
    thief={{acting: [[-1, 'plea', 0.6]], aim: [0.7, -0.5], turn: 0.4, pitch: -0.2}}
    christ={{acting: [[-1, 'calm']], turn: -0.3, tilt: -8, aim: [-0.5, 0.2], pitch: 0.2, flip: true}}
    other={{acting: [[-1, 'contempt', 0.6]], turn: 0.5, aim: [0.6, 0], tilt: 6}}
    overlay={() => (<>
      <Stamp text="GOLGOTHA · JERUSALEM" t={t} at={2.3} y={300} />
      <Stamp text="LUKE 23:39–43" t={t} at={T.dying} y={360} />
    </>)} />
);

/* ======================= S3 (5.94 → 7.22): "Hours to live." — MS low, he sags, exhausted ======================= */
const S3_KEYS: Cam3Key[] = [
  fr(5.94, TH, 3.0, 760, 30, -16, 36),
  fr(7.3, TH, 2.75, 770, 27, -15, 36),
];
export const S3: React.FC<ShotProps> = ({t}) => (
  <GolView t={t} keys={S3_KEYS} preset={GLOOM} seed="m3" sun={{x: 300, y: 380, o: 1 - ramp(t, 6.3, 0.8)}}
    thief={{acting: [[-1, 'exhaustion', 0.9]], aim: [0.2, 0.5], turn: 0.25, pitch: 0.45, eyesClosed: 0.35, tilt: 8}}
    christ={{acting: [[-1, 'calm']], turn: -0.3, tilt: -8, aim: [-0.5, 0.2], pitch: 0.2, flip: true}} other={null} />
);

/* ======================= S4 (7.22 → 9.76): "What happens to him the moment he dies?" — slow push into his eyes ======================= */
const S4_KEYS: Cam3Key[] = [
  fr(7.22, TH, 1.9, 860, 22, -4, 30),
  fr(9.9, TH, 1.5, 860, 18, -3, 30),
];
export const S4: React.FC<ShotProps> = ({t}) => {
  const dark = ramp(t, T.dies, 0.5) * 0.35;
  return (
    <>
      <GolView t={t} keys={S4_KEYS} preset={GLOOM} seed="m4"
        thief={{acting: [[-1, 'fear', 0.55], [T.moment1, 'humility', 0.9]], aim: [0.8, -0.7], turn: 0.45, pitch: lerp(0.2, -0.4, ramp(t, T.moment1 - 0.3, 0.6))}}
        christ={null} other={null} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 52% 42%, transparent 35%, rgba(0,0,0,0.9) 100%)', opacity: dark, pointerEvents: 'none'}} />
    </>
  );
};

/* ======================= S5 (9.76 → 14.04): Christ answers — low angle MCU, turned to him ======================= */
const S5_KEYS: Cam3Key[] = [
  fr(9.76, CH, 2.5, 820, 26, -18, 34),
  fr(T.paradise1 - 0.1, CH, 2.3, 820, 24, -17, 34),
  fr(T.paradise1 + 0.2, CH, 1.95, 830, 22, -15, 34),
  fr(14.2, CH, 1.9, 830, 22, -15, 34),
];
export const S5: React.FC<ShotProps> = ({t}) => {
  const warm = ramp(t, T.paradise1 - 0.2, 0.6);
  return (
    <GolView t={t} keys={S5_KEYS} preset={GLOOM} seed="m5" sun={{x: 860, y: 360, o: 0.6 + 0.4 * warm}}
      christ={{acting: [[-1, 'calm'], [T.today1, 'serene']], turn: -0.45, tilt: -9, aim: [0.75, 0.15], pitch: 0.1, flip: true, viseme: christLip(t)}}
      thief={null} other={null}
      under={() => warm > 0 ? (
        <g style={{mixBlendMode: 'screen'}} opacity={warm}>
          {[-2, -1, 0, 1, 2].map((i) => <path key={i} d={`M ${900 + i * 30} -100 L ${520 + i * 160} 1500 L ${600 + i * 160} 1500 Z`} fill="#FFE6A8" opacity={0.12} />)}
        </g>
      ) : null}
      overlay={() => <Stamp text="LUKE 23:43" t={t} at={T.today1} y={300} />} />
  );
};

/* ======================= S6 (14.04 → 15.08): CU in the gloom — his eyes close in peace ======================= */
const MATCH_KEYS = (t0: number): Cam3Key[] => [
  fr(t0, TH, 1.75, 840, 20, -4, 30),
  fr(t0 + 2.2, TH, 1.6, 840, 18, -4, 30),
];
export const S6: React.FC<ShotProps> = ({t}) => (
  <GolView t={t} keys={MATCH_KEYS(T.not1)} preset={GLOOM} seed="m6"
    thief={{acting: [[-1, 'humility', 0.9], [T.someday, 'calm']], aim: [0.6, -0.4], turn: 0.4, pitch: lerp(-0.2, 0.15, ramp(t, T.someday, 0.6)), eyesClosed: ramp(t, T.someday + 0.1, 0.5)}}
    christ={null} other={null} />
);

/* ================= PARADISE VIEW ================= */
type ParOpts = {
  t: number; keys: Cam3Key[]; seed: string; gate: number;
  thief?: {look?: Look; pos: V3; acting: React.ComponentProps<typeof CharacterRig>['acting']; aim?: [number, number]; turn?: number; pitch?: number; back?: boolean; walk?: boolean; eyesClosed?: number; flip?: boolean} | null;
  christ?: {pos: V3; pose?: 'idle' | 'welcome'; turn?: number; aim?: [number, number]; flip?: boolean;
    acting?: React.ComponentProps<typeof CharacterRig>['acting']; look?: Look;
    hands?: {l: [number, number]; r: [number, number]}; handShape?: React.ComponentProps<typeof CharacterRig>['handShape']} | null;
  beam?: number; overlay?: (cam: THREE.PerspectiveCamera) => React.ReactNode; punch?: number;
};
const ParView: React.FC<ParOpts> = (o) => {
  const {t} = o;
  const cam3 = camAt(t, o.keys);
  const cam = makeCamera(cam3);
  const PL = paintedRig(EDEN);
  const cl = paintedCharLight(EDEN, cam3);
  const chars: Char3[] = [];
  if (o.christ) {
    const c = o.christ;
    chars.push({id: 'christ', pos: c.pos, render: (p) => (
      <g>
        <GlowBehind x={p.x} y={p.y} s={p.scale} id="pg" />
        <CharacterRig look={c.look ?? CHRIST} holy x={p.x} y={p.y} scale={p.scale} t={t} seed={61} acting={c.acting ?? [[-1, 'calm'], [T.with2, 'serene']]}
          pose={c.pose ?? 'idle'} turn={c.turn} aim={c.aim} flip={c.flip} hands={c.hands} handShape={c.handShape ?? {l: 'relaxed', r: 'relaxed'}} light={cl} formLight bounce="#C8D8A0" />
      </g>
    )});
  }
  if (o.thief) {
    const h = o.thief;
    chars.push({id: 'thief', pos: h.pos, render: (p) => (
      <CharacterRig look={h.look ?? THIEF_WHITE} x={p.x} y={p.y} scale={p.scale} t={t} seed={71} acting={h.acting} aim={h.aim} turn={h.turn}
        pitch={h.pitch} back={h.back} flip={h.flip} eyesClosed={h.eyesClosed} pose={h.walk ? 'walk' : 'staff'} hold={h.walk ? undefined : {r: <CrossHeld />}}
        hands={h.walk ? undefined : {l: [-104, -218], r: [172, -308]}} handShape={h.walk ? {l: 'relaxed', r: 'relaxed'} : {l: 'relaxed', r: 'grip'}}
        light={cl} formLight bounce="#C8D8A0" />
    )});
  }
  return (
    <Wrap t={t} seed={o.seed} grade="revelation" light={cl}>
      <AbsoluteFill style={{transform: `scale(${o.punch ?? 1})`, transformOrigin: '50% 45%'}}>
        <Over>
          <PaintedSky preset={EDEN} t={t} horizon={1000} sunX={560} sunY={520} />
          <g style={{mixBlendMode: 'screen'}}>
            <radialGradient id="edenSun"><stop offset="0" stopColor="#FFFBEA" stopOpacity={0.95} /><stop offset="0.4" stopColor="#FFE9B0" stopOpacity={0.45} /><stop offset="1" stopColor="#FFE9B0" stopOpacity={0} /></radialGradient>
            <ellipse cx={560} cy={640} rx={720} ry={620} fill="url(#edenSun)" />
          </g>
        </Over>
        <Stylized3DEnvironment t={t} camera={cam3} transparent light={PL.light}
          set={<PaintedWorld preset={EDEN} t={t}><ParadiseSet t={t} gate={o.gate} /></PaintedWorld>} characters={chars} />
        <Over>
          {(o.beam ?? 0) > 0 && (
            <g style={{mixBlendMode: 'screen'}} opacity={o.beam}>
              <path d={`M 470 600 L 610 600 L ${760 + 200 * (o.beam ?? 0)} 1950 L ${320 - 200 * (o.beam ?? 0)} 1950 Z`} fill="#FFF0C0" opacity={0.42} />
            </g>
          )}
          {o.overlay && o.overlay(cam)}
        </Over>
      </AbsoluteFill>
    </Wrap>
  );
};

/* ======================= S7 (15.08 → 16.10): MATCH CUT — the same face, in paradise: "today." ======================= */
const PT: V3 = [0.2, 0, -1.2];                                           // where he stands in the garden (feet)
const PTH: V3 = [PT[0], PT[1] + 1.5, PT[2]];
export const S7: React.FC<ShotProps> = ({t}) => (
  <ParView t={t} seed="m7" gate={1} punch={punchAt(t, T.today2 - 0.08, 0.06)}
    keys={[fr(T.today2 - 0.1, PTH, 1.75, 840, 20, -4, 30), fr(T.paul + 0.1, PTH, 1.6, 840, 18, -4, 30)]}
    thief={{pos: PT, acting: [[-1, 'calm'], [T.today2 + 0.05, 'awe', 0.9]], aim: [0.5, -0.6], turn: 0.4, pitch: lerp(0.15, -0.35, ramp(t, T.today2 - 0.05, 0.4)),
      eyesClosed: 1 - ramp(t, T.today2 - 0.05, 0.25)}} />
);

/* ================= PAUL ================= */
const PAUL_POS: V3 = [0.0, 0, -0.9];
const PaulView: React.FC<{t: number; keys: Cam3Key[]; seed: string; page?: number; overlay?: () => React.ReactNode}> = ({t, keys, seed, overlay}) => {
  const cam3 = camAt(t, keys);
  const cam = makeCamera(cam3);
  const PL = paintedRig(LAMP);
  const cl = paintedCharLight(LAMP, cam3);
  // project Paul once so his ARMS can be drawn over the desk (canvas order: room → body → desk → arms)
  const feet = project(cam, PAUL_POS), head = project(cam, [PAUL_POS[0], PAUL_POS[1] + 1.75, PAUL_POS[2]]);
  const sc = Math.max(0, feet.y - head.y) / 700;
  const writing = Math.sin(t * 7) * 6 + Math.sin(t * 2.3) * 10;
  const common = {look: PAUL_L, x: feet.x, y: feet.y, scale: sc, t, seed: 81, acting: [[-1, 'calm'], [T.away, 'conviction', 0.6]] as never,
    aim: [0.15, 0.7] as [number, number], pitch: 0.45, turn: 0.2, viseme: paulLip(t), hands: {l: [-76, -232] as [number, number], r: [66 + writing * 0.6, -236 + writing * 0.25] as [number, number]},
    handShape: {l: 'open' as const, r: 'pinch' as const}, light: cl, formLight: true as const, bounce: '#8A6A48'};
  const lamp = project(cam, LAMP_POS(PAUL_POS[0], PAUL_POS[2]));
  const flick = 0.85 + Math.sin(t * 17) * 0.06 + Math.sin(t * 31) * 0.04;
  return (
    <Wrap t={t} seed={seed} grade="covenant" particles="dust" light={cl}>
      <Stylized3DEnvironment t={t} camera={cam3} light={PL.light} set={<PaintedWorld preset={LAMP} t={t}><PaulRoomSet /></PaintedWorld>}
        characters={[{id: 'paul', pos: PAUL_POS, noShadow: true, render: () => <CharacterRig {...common} layer="body" />}]}
        foreground={<PaintedWorld preset={LAMP} t={t}><PaulDesk px={PAUL_POS[0]} pz={PAUL_POS[2]} /></PaintedWorld>} />
      <Over>
        <CharacterRig {...common} layer="arms" hold={{r: <QuillHeld split={0} />}} />
        {/* the lamp flame and its glow */}
        <g style={{mixBlendMode: 'screen'}}>
          <circle cx={lamp.x} cy={lamp.y - 10 * sc} r={340 * sc * flick} fill="#FFB060" opacity={0.18} />
        </g>
        <path d={`M ${lamp.x - 9 * sc} ${lamp.y} Q ${lamp.x} ${lamp.y - 50 * sc * flick} ${lamp.x + 9 * sc} ${lamp.y} Z`} fill="#FFD27A" stroke="#E07A2A" strokeWidth={3 * sc} />
        {overlay && overlay()}
      </Over>
    </Wrap>
  );
};
const PH: V3 = [0.0, 1.45, -0.9];
/* S8 (16.10 → 18.12): Paul writing by lamplight */
export const S8: React.FC<ShotProps> = ({t}) => (
  <PaulView t={t} seed="m8" keys={[fr(16.1, PH, 3.0, 640, 24, 20, 36), fr(18.2, PH, 2.8, 650, 20, 19, 36)]}
    overlay={() => <Stamp text="PAUL · APOSTLE" t={t} at={T.paul + 0.05} y={300} />} />
);
/* S9 (18.12 → 21.70): closer on Paul as the words appear on the page (squared to camera, large, in the action band) */
const PAGE_WORDS: {txt: string; at: number}[] = [
  {txt: 'away', at: T.away}, {txt: 'from', at: T.away + 0.95}, {txt: 'the', at: T.body1 - 0.12}, {txt: 'body', at: T.body1},
  {txt: 'and at', at: T.home - 0.25}, {txt: 'home', at: T.home}, {txt: 'with the', at: T.home + 0.3}, {txt: 'Lord', at: T.lord},
];
export const S9: React.FC<ShotProps> = ({t}) => {
  const k = easeOut((t - T.away) / 0.35);
  return (
    <PaulView t={t} seed="m9" keys={[fr(18.12, PH, 2.6, 960, 14, 18, 34), fr(21.8, PH, 2.4, 970, 10, 17, 34)]}
      overlay={() => (
        <g transform={`translate(540 ${lerp(-300, 480, k)}) rotate(${lerp(-4, -1.5, k)})`}>
          <rect x={-380} y={-230} width={760} height={400} rx={10} fill="#EFE2C2" stroke={INK} strokeWidth={8} />
          <rect x={-380} y={-230} width={760} height={400} rx={10} fill="none" stroke="#C9A86A" strokeWidth={3} opacity={0.6} transform="translate(0 0) scale(0.96)" />
          <text x={0} y={-150} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={30} fill="#8A3A24" letterSpacing={3}>2 CORINTHIANS 5:8</text>
          {[PAGE_WORDS.slice(0, 4), PAGE_WORDS.slice(4)].map((line, li) => (
            <text key={li} x={0} y={-55 + li * 110} textAnchor="middle" fontFamily={SERIF} fontStyle="italic" fontWeight={700} fontSize={76} fill="#2A1E14">
              {line.map((w, wi) => <tspan key={wi} opacity={ramp(t, w.at - 0.05, 0.18)}>{(wi ? ' ' : '') + w.txt}</tspan>)}
            </text>
          ))}
        </g>
      )} />
  );
};

/* ======================= S10 (21.70 → 25.40): the gate opens; he walks through to Christ ======================= */
/** v3 (owner 2026-12-10: "fix Jesus's hands at the gate … what is he doing?"): He RECEIVES the man — the arm toward him (screen
    right) rises from rest to an open palm-up hand held low and forward ("come"), the other arm stays relaxed at His side, the
    elbow down (ikLimited-safe: abduction ≈ 30°). Eased in over 0.8 s with a small overshoot, keyed to the man's approach. */
const gateHands = (t: number): {l: [number, number]; r: [number, number]} => {
  const u = clamp((t - (T.moment2 + 0.9)) / 0.8), k = u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * 2.2) : 1;
  const ex = Math.min(1.06, k);
  return {l: [-102, -220], r: [lerp(104, 182, ex), lerp(-218, -332, ex)]};
};
const walkZ = (t: number) => lerp(0.4, -5.9, smooth((t - (T.moment2 + 0.3)) / 2.6));
export const S10: React.FC<ShotProps> = ({t}) => (
  <ParView t={t} seed="m10" gate={ramp(t, T.moment2 - 0.1, 0.9)}
    keys={[{t: 21.7, pos: [1.0, 2.1, 4.6], target: [-0.1, 1.2, -4], fov: 46}, {t: 25.5, pos: [0.8, 2.6, 3.4], target: [-0.2, 1.0, -5.5], fov: 44}]}
    thief={{pos: [0.45, paradiseH(0.45, walkZ(t)), walkZ(t)], acting: [[-1, 'awe', 0.8]], back: true, walk: t > T.moment2 + 0.3 && t < T.moment2 + 2.9}}
    christ={{pos: [-0.45, paradiseH(-0.45, PARADISE.christ[2]), PARADISE.christ[2]], pose: 'idle', turn: 0.15, aim: [0.3, 0.15],
      hands: gateHands(t), handShape: {l: 'relaxed', r: t > T.moment2 + 1.2 ? 'palmUp' : 'relaxed'}}} />
);

/* ======================= S11 (25.40 → 28.12): "But the thief's body stayed on that cross" ======================= */
export const S11: React.FC<ShotProps> = ({t}) => (
  <GolView t={t} preset={EVENING} seed="m11" grade="grief"
    keys={[{t: 25.4, pos: near(TH, -2.4, -1.9, 5.4), target: near(TH, 0.6, -0.4, 0), fov: 38}, {t: 28.2, pos: near(TH, -2.1, -1.8, 4.8), target: near(TH, 0.6, -0.42, 0), fov: 37}]}
    thief={{alive: false, eyesClosed: 1, tilt: 20, pitch: 0.55, turn: 0.2}}
    christ={{alive: false, eyesClosed: 1, tilt: 16, pitch: 0.5, turn: -0.1, flip: true}} other={null} />
);

/* ======================= S12 (28.12 → 29.94): "and God isn't done with it." — his still face; a gold light begins ======================= */
export const S12: React.FC<ShotProps> = ({t}) => {
  const gold = ramp(t, T.god, 1.2);
  return (
    <GolView t={t} preset={EVENING} seed="m12" grade="grief"
      keys={[fr(28.12, TH, 1.9, 840, -28, -6, 30), fr(30.0, TH, 1.7, 840, -24, -5, 30)]}
      thief={{alive: false, eyesClosed: 1, tilt: 20, pitch: 0.55, turn: -0.2}} christ={null} other={null}
      under={() => <g style={{mixBlendMode: 'screen'}}><rect x={0} y={900} width={1080} height={260} fill="#FFD27A" opacity={0.35 * gold} style={{filter: 'blur(40px)'}} /></g>}
      overlay={() => <g style={{mixBlendMode: 'screen'}}><ellipse cx={240} cy={820} rx={420} ry={520} fill="#FFD98A" opacity={0.18 * gold} /></g>} />
  );
};

/* ======================= S13 (29.94 → 34.26): THREE DAYS LATER — the stone rolls; Christ walks out ======================= */
const T0 = TOMBS[0];
const tombFeet = golgothaH(T0.x, TOMB_Z + 0.6);
export const S13: React.FC<ShotProps> = ({t}) => {
  const roll = easeOut((t - (T.three + 0.1)) / 1.0);
  const glow = ramp(t, T.later, 0.8);
  const out = smooth((t - (T.walked - 0.25)) / 1.5);
  const z = lerp(TOMB_Z + 0.4, TOMB_Z + 1.9, out);
  const bloom = Math.max(0, 1 - Math.abs(t - (T.walked - 0.22)) / 0.3);
  return (
    <GolView t={t} preset={DAWN} seed="m13" grade="revelation" thief={null} christ={null} other={null}
      roll={[roll, 0, 0, 0, 0]} glow={[glow, 0, 0, 0, 0]} shake={shakeAt(t, T.three + 1.05, 6) as [number, number]}
      risen={t > T.walked - 0.3 ? {pos: [T0.x - 0.05, golgothaH(T0.x, Math.max(z, TOMB_Z + 0.6)) + (z < TOMB_Z + 0.6 ? 0 : 0), z], o: 1} : null}
      keys={[{t: 29.94, pos: [T0.x + 1.6, tombFeet + 1.0, 4.8], target: [T0.x - 0.1, tombFeet + 0.9, TOMB_Z], fov: 42},
        {t: T.walked, pos: [T0.x + 1.0, tombFeet + 0.85, 3.4], target: [T0.x - 0.05, tombFeet + 0.95, TOMB_Z], fov: 40},
        {t: 34.4, pos: [T0.x + 0.6, tombFeet + 0.6, 2.4], target: [T0.x - 0.05, tombFeet + 1.15, TOMB_Z + 1], fov: 40}]}
      overlay={(cam) => {
        const fy = golgothaH(T0.x, TOMB_Z + 0.6), c = project(cam, [T0.x, fy + 0.9, TOMB_Z + 0.4]), top = project(cam, [T0.x, fy + 1.9, TOMB_Z + 0.4]);
        const r = Math.max(10, c.y - top.y);
        return (<>
          {bloom > 0 && <g style={{mixBlendMode: 'screen'}}><ellipse cx={c.x} cy={c.y} rx={r * 1.0} ry={r * 1.25} fill="#FFF0C8" opacity={0.95 * bloom} style={{filter: `blur(${r * 0.3}px)`}} /></g>}
          <Stamp text="3 DAYS LATER" t={t} at={T.three} y={300} />
        </>);
      }} />
  );
};

/* ======================= S14 (34.26 → 36.30): "He promised ours would follow." — the light runs from tomb to tomb ======================= */
export const S14: React.FC<ShotProps> = ({t}) => {
  const g = TOMBS.map((_, i) => (i === 0 ? 1 : ramp(t, T.ours + (i - 1) * 0.28, 0.3) * 0.75));
  return (
    <GolView t={t} preset={DAWN} seed="m14" grade="revelation" thief={null} christ={null} other={null}
      roll={[1, 0, 0, 0, 0]} glow={g}
      keys={[{t: 34.26, pos: [10.5, 3.1, 7.6], target: [14.4, 0.75, TOMB_Z], fov: 46}, {t: 36.4, pos: [11.6, 2.9, 6.7], target: [15.0, 0.8, TOMB_Z], fov: 44}]}
      overlay={() => <Stamp text="JOHN 5:28–29" t={t} at={T.he + 0.05} y={300} />} />
  );
};

/* ======================= S15 (36.30 → 38.38): "Paradise is not the end." — together in the garden; the light streams down ======================= */
/** the ending only: let the smile show (THIEF's face.smile 0.1 and Christ's 0.25 scale every mouth upturn down); still a small, adult smile */
const THIEF_SMILE: Look = {...THIEF_WHITE, face: {...THIEF_WHITE.face, smile: 0.75}} as Look;
const CHRIST_SMILE: Look = {...CHRIST, face: {...CHRIST.face, smile: 0.7}} as Look;
/* v3.1 (owner 2026-12-10: "a slight smile at the end … happy, so viewers feel relief and comfort … they'll be with Jesus"): the
   two turn to each other and share a normal, subtle smile (`smile` at 0.85: mouth gently up, closed, lower lids barely lifted — never a grin); the man's
   head lifts from the bowed look, Christ looks to him. Keyed to the line: the smile grows from "Paradise" and is full by "end". */
export const S15: React.FC<ShotProps> = ({t}) => (
  <ParView t={t} seed="m15" gate={1} beam={ramp(t, T.end1 - 0.4, 0.6)}
    keys={[{t: 36.3, pos: [0.3, 1.4, 2.2], target: [-0.05, 1.25, -4.4], fov: 42}, {t: 38.5, pos: [0.2, 1.4, 1.6], target: [-0.1, 1.35, -4.4], fov: 42}]}
    thief={{look: THIEF_SMILE, pos: [0.5, paradiseH(0.5, -4.3), -4.3], acting: [[-1, 'calm', 1], [T.paradise2 + 0.25, 'smile', 0.85]], aim: [-0.35, lerp(0.5, 0.05, ramp(t, T.paradise2 + 0.1, 0.6))],
      pitch: lerp(0.35, 0.0, ramp(t, T.paradise2 + 0.1, 0.6)), turn: -0.2, flip: true}}
    christ={{pos: [-0.85, paradiseH(-0.85, -4.6), -4.6], pose: 'idle', turn: lerp(0.1, 0.3, ramp(t, T.paradise2, 0.5)), aim: [0.45, 0.1],
      look: CHRIST_SMILE, acting: [[-1, 'calm'], [T.paradise2 + 0.15, 'smile', 0.85]]}} />
);

/* ======================= S16 (38.38 → end): "The body you leave behind is coming back." — the row of tombs at dawn: the
   stones tremble on "leave behind", then roll open one after another on "coming back", light and dust from every door ======================= */
export const S16: React.FC<ShotProps & {v2?: boolean}> = ({t, v2}) => {
  const open = (i: number) => easeOut((t - (T.coming + 0.02 + (i - 1) * 0.07)) / 0.55);
  const trem = (i: number) => ramp(t, T.leave + (i - 1) * 0.12, 0.3) * (1 - open(i)) * 0.035 * Math.sin(t * 46 + i * 1.7);
  const r = TOMBS.map((_, i) => (i === 0 ? 1 : Math.max(0, trem(i)) + open(i) * 0.9));
  const g = TOMBS.map((_, i) => (i === 0 ? 1 : 0.15 * ramp(t, T.leave, 0.6) + 0.85 * open(i)));
  const flash = Math.max(0, 1 - Math.abs(t - (T.coming + 0.06)) * 10);
  return (
    <>
      <GolView t={t} preset={DAWN} seed="m16" grade="revelation" thief={null} christ={null} other={null} roll={r} glow={g} v2={v2}
        shake={(t < T.coming ? shakeAt(t, T.leave, 3) : shakeAt(t, T.coming, 6)) as [number, number]}
        keys={[{t: 38.38, pos: [10.2, 3.2, 7.2], target: [15.4, 0.7, TOMB_Z], fov: 46}, {t: 41.3, pos: [11.2, 2.9, 6.1], target: [15.9, 0.8, TOMB_Z], fov: 44}]}
        under={() => <g style={{mixBlendMode: 'screen'}}><path d="M 300 -100 L 640 -100 L 1100 1900 L -60 1900 Z" fill="#FFE6B8" opacity={0.14} /></g>}
        overlay={(cam) => (
          <g>
            {TOMBS.slice(1).map((tb, k) => {
              const i = k + 1, o = open(i);
              if (o <= 0.01) return null;
              const fy = golgothaH(tb.x, TOMB_Z + 0.6);
              const d = project(cam, [tb.x, fy + 0.55, TOMB_Z + 0.3]);
              const sc = Math.max(0.2, (d.y - project(cam, [tb.x, fy + 1.55, TOMB_Z + 0.3]).y) / 100);
              return (
                <g key={i}>
                  <g style={{mixBlendMode: 'screen'}}>
                    <ellipse cx={d.x} cy={d.y} rx={Math.abs(sc) * 90} ry={Math.abs(sc) * 110} fill="#FFE2A0" opacity={0.35 * o} style={{filter: 'blur(18px)'}} />
                  </g>
                  {Array.from({length: 9}).map((_, j) => {
                    const a = (j / 9) * Math.PI + 0.15, u = clamp((t - (T.coming + (i - 1) * 0.07)) / 0.9);
                    const px = d.x + Math.cos(a) * u * Math.abs(sc) * (70 + j * 9), py = d.y + Math.abs(sc) * 40 - Math.sin(a) * u * Math.abs(sc) * 45;
                    return <circle key={j} cx={px} cy={py} r={Math.abs(sc) * (10 + j % 3 * 5) * (0.6 + u)} fill="#D8C4A0" opacity={0.4 * (1 - u)} style={{filter: 'blur(4px)'}} />;
                  })}
                </g>
              );
            })}
            <Stamp text="1 CORINTHIANS 15" t={t} at={T.the + 0.05} y={300} />
          </g>
        )} />
      <AbsoluteFill style={{background: '#FFF4D0', opacity: flash * 0.45, mixBlendMode: 'screen', pointerEvents: 'none'}} />
    </>
  );
};

/* ======================= THUMBNAIL (owner 2026-12-10: "an engaging thumbnail … everyone would want to click") =======================
   THUMBNAILS.md: the video's paradox in ONE image — the SAME man twice: dying on the cross in the midday darkness (top, pleading,
   looking up toward the light), and — across a seam of gold light — in white in the garden of paradise (bottom, at peace, eyes to
   the viewer). Words (≤ 3, add to the title "What Happens the Moment You Die?" and are answered in the video, Luke 23:43):
   NOT SOMEDAY. / TODAY.  No cross mark, no arrows, no shock face. */
export const MomentThumb: React.FC<{H?: number; faceY?: number; yaw?: number; elev?: number; LX?: number; LY?: number}> = ({H = 2.9, faceY = 1230, yaw = 40, elev = -20, LX = 900, LY = 690}) => (
  <AbsoluteFill style={{background: '#000'}}>
    <GolView t={1.2} keys={[fr(0, TH, H, faceY, yaw, elev, 32)]} preset={GLOOM} seed="thA" sun={{x: LX, y: LY, o: 1}}
      thief={{acting: [[-1, 'plea', 1]], aim: [0.8, -0.6], turn: 0.5, pitch: -0.4}} christ={null} other={null}
      overlay={() => (
        <g>
          <defs>
            <radialGradient id="thv" cx="540" cy="1250" r="820" gradientUnits="userSpaceOnUse">
              <stop offset="0.45" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#080605" stopOpacity={0.7} /></radialGradient>
            <linearGradient id="thTop" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity={0.55} /><stop offset="1" stopColor="#000" stopOpacity={0} /></linearGradient>
          </defs>
          <rect width={1080} height={1920} fill="url(#thv)" />
          <rect width={1080} height={600} fill="url(#thTop)" />
          {/* the light breaking through the midday darkness, where he is looking: a warm gap in the clouds with soft rays */}
          <defs>
            <linearGradient id="thSkyG" x1="0" y1="0" x2="0" y2="1920" gradientUnits="userSpaceOnUse">
              <stop offset="0" stopColor="#fff" /><stop offset="0.36" stopColor="#fff" /><stop offset="0.47" stopColor="#000" /></linearGradient>
            <mask id="thSky" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}><rect width={1080} height={1920} fill="url(#thSkyG)" /></mask>
          </defs>
          <g style={{mixBlendMode: 'screen'}} mask="url(#thSky)">
            <ellipse cx={LX} cy={LY} rx={460} ry={300} fill="#E8922E" opacity={0.42} style={{filter: 'blur(80px)'}} />
            <ellipse cx={LX} cy={LY} rx={230} ry={150} fill="#FFC060" opacity={0.6} style={{filter: 'blur(40px)'}} />
            {[-62, -40, -20, 0, 18, 38].map((a, k) => {
              const r1 = (a * Math.PI) / 180, w = 0.07 + (k % 2) * 0.04, L = 1300;
              const p1 = [LX + Math.sin(r1 - w) * L * -1, LY + Math.cos(r1 - w) * L], p2 = [LX + Math.sin(r1 + w) * L * -1, LY + Math.cos(r1 + w) * L];
              return <path key={k} d={`M ${LX} ${LY} L ${p1[0]} ${p1[1]} L ${p2[0]} ${p2[1]} Z`} fill="#FFD48A" opacity={0.2} style={{filter: 'blur(10px)'}} />;
            })}
            <ellipse cx={LX} cy={LY} rx={110} ry={90} fill="#FFF3D2" opacity={0.95} style={{filter: 'blur(24px)'}} />
          </g>
        </g>
      )} />
    <ThumbText lead="NOT SOMEDAY." keyWord="TODAY." leadSize={108} keySize={236} top={170} />
  </AbsoluteFill>
);
