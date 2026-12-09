/* "What is the Trinity, in one scene?" — the shots. Stylized toon 3D sets (TrinitySets.tsx) with the 2D CharacterRig people
   standing in them, inside SceneWrapper (handheld drift, grain, vignette, grade, rim light). Christ: `holy` (reverence guard),
   no halo ever — the Father is shown only as a voice of light from above, the Spirit as a dove. Word times: trinityTimes.ts. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import * as THREE from 'three';
import {CharacterRig} from '../engine/CharacterRig';
import {SceneWrapper} from '../engine/SceneWrapper';
import {Cam3, Cam3Key, Char3, Column, Stylized3DEnvironment, V3, camAt, makeCamera, project} from '../engine/Stylized3DEnvironment';
import {PorchSet} from '../engine/Stylized3DDemo';
import {FocusVignette} from '../engine/ViewerFocus';
import {CHRIST} from '../characters/cast';
import {CHRIST_CROSS} from '../god/GodProps';
import {ANDREW, FISHERMAN, GALILEAN_WOMAN, JOHN_APOSTLE, JOHN_BAPTIST, PETER_ICON, PHARISEE, ROMAN_AUXILIARY, SCRIBE} from '../lore/loreCast';
import {HandKind, Look} from '../characters/Person';
import {bounce, RESTITUTION} from '../engine/PhysicsEngine';
import {Dove, GalileeSet, InWater, JordanSet, Rays, SKY_HAZE, Sky, waterLine} from './TrinitySets';
import {ShotProps, T, christLip} from './trinityTimes';

/* ---------------- helpers ---------------- */
const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => { const k = clamp(x); return k * k * (3 - 2 * k); };
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const ramp = (t: number, a: number, d = 0.35) => smooth((t - a) / d);
/** spring-ish pop 0→1 with a small overshoot (labels, badges): 0.85 → 1.05 → 1.0 over ~6 frames */
const pop = (t: number, at: number) => {
  const u = (t - at) * 30;
  if (u < 0) return 0;
  if (u < 3) return 0.85 + (u / 3) * 0.2;
  if (u < 6) return 1.05 - ((u - 3) / 3) * 0.05;
  return 1;
};
const FONT = "'Montserrat', 'Arial Black', sans-serif";
const SERIF = "'Cinzel', 'Times New Roman', serif";
const INK = '#16110C', GOLD = '#F2C230', GOLD_L = '#FFE08A';

/** bold outlined label (no box — CLAUDE.md "no borders/boxes") */
const Label: React.FC<{x: number; y: number; text: string; size?: number; color?: string; t: number; at: number; anchor?: 'start' | 'middle' | 'end'; until?: number; font?: string}> = ({x, y, text, size = 46, color = '#FFFFFF', t, at, anchor = 'middle', until, font = FONT}) => {
  const s = pop(t, at) * (until !== undefined ? 1 - ramp(t, until, 0.12) : 1);
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <text textAnchor={anchor} fontFamily={font} fontWeight={900} fontSize={size} fill={color} stroke={INK} strokeWidth={size * 0.2}
        strokeLinejoin="round" paintOrder="stroke" style={{filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.45))'}}>{text}</text>
    </g>
  );
};

/** a numbered gold badge with its name (the "count them" device). `lit` 0..1 brightens it. */
const Badge: React.FC<{x: number; y: number; n: number; name: string; t: number; at: number; lit?: number; side?: 1 | -1; s?: number; until?: number}> = ({x, y, n, name, t, at, lit = 1, side = 1, s: sz = 1, until}) => {
  const s = pop(t, at) * sz * (until !== undefined ? 1 - ramp(t, until, 0.12) : 1);
  if (s <= 0.01) return null;
  const glow = 0.4 + lit * 0.6;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={44} fill={lit > 0.5 ? GOLD : '#C9A227'} stroke={INK} strokeWidth={9} style={{filter: `drop-shadow(0 0 ${18 * glow}px rgba(255,214,120,${0.9 * glow}))`}} />
      <text y={17} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={50} fill={INK}>{n}</text>
      <text x={side * 62} y={16} textAnchor={side > 0 ? 'start' : 'end'} fontFamily={FONT} fontWeight={900} fontSize={42} fill="#FFFFFF"
        stroke={INK} strokeWidth={9} strokeLinejoin="round" paintOrder="stroke">{name}</text>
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

/* ---------------- looks ---------------- */
const CHRIST_BAPT: Look = {...CHRIST_CROSS};                       // bare-chested with the linen wrap (icon; lore 04 §13)
const DISCIPLE_JAMES: Look = {...FISHERMAN, robe: '#6A5A8A', robeShade: '#4E4268', sleeves: 'normal', sleeveColor: '#6A5A8A', short: false,
  face: {eyeShape: 'almond', eyeGap: 40, nose: 'hook', stache: 'thin'}};

/* ---------------- THE JORDAN: one set, many angles ---------------- */
const C_POS = (y: number): V3 => [0.55, y, -1.2];                  // Christ in the river (feet on the riverbed)
const J_POS: V3 = [-1.25, -0.3, -0.75];                           // John in the shallows
const CROWD: {id: string; look: Look; pos: V3; seed: number; flip?: boolean}[] = [
  {id: 'andrew', look: ANDREW, pos: [-4.2, 1.3, -6.5], seed: 11},
  {id: 'woman', look: GALILEAN_WOMAN, pos: [-2.6, 1.3, -6.9], seed: 12},
  {id: 'fisher', look: FISHERMAN, pos: [2.9, 1.3, -6.6], seed: 13, flip: true},
  {id: 'soldier', look: ROMAN_AUXILIARY, pos: [4.6, 1.3, -7.2], seed: 14, flip: true},
  {id: 'pharisee', look: PHARISEE, pos: [6.3, 1.3, -6.8], seed: 15, flip: true},
];

/** Christ's rise: feet from −1.25 (head just under) to −0.55 (waist-deep). `u` = seconds since the rise began. */
export const riseY = (u: number) => -1.25 + 0.7 * easeOut((u + 0.35) / 1.25);
const CY = -0.55;                                                   // standing in the river, water at the waist

type JordanOpts = {
  t: number; keys: Cam3Key[]; christY: number; drip?: number;
  open: number; pulse?: number; dove?: V3 | null; doveGlide?: number;
  christAct?: React.ComponentProps<typeof CharacterRig>['acting']; christPose?: React.ComponentProps<typeof CharacterRig>['pose'];
  christAim?: [number, number]; christPitch?: number; christFlip?: boolean;
  john?: {pose?: React.ComponentProps<typeof CharacterRig>['pose']; acting?: React.ComponentProps<typeof CharacterRig>['acting']; aim?: [number, number]; back?: boolean; pitch?: number} | null;
  crowd?: boolean; crowdAt?: number;
  overlay?: (q: {cam: THREE.PerspectiveCamera; head: {x: number; y: number}; dove: {x: number; y: number; s: number} | null; christ: {x: number; y: number; scale: number}}) => React.ReactNode;
  raysFrom?: number;
};
/** Everything that happens in the river, seen through one camera. */
export const JordanView: React.FC<JordanOpts> = (o) => {
  const {t} = o;
  const cam3: Cam3 = camAt(t, o.keys);
  const cam = makeCamera(cam3);
  const cp = C_POS(o.christY);
  const headW = project(cam, [cp[0], cp[1] + 1.62, cp[2]]);
  const feet = project(cam, cp);
  const top = project(cam, [cp[0], cp[1] + 1.75, cp[2]]);
  const cScale = Math.max(0, feet.y - top.y) / 700;
  let dv: {x: number; y: number; s: number} | null = null;
  if (o.dove) {
    const p = project(cam, o.dove);
    if (p.depth > 0.2) dv = {x: p.x, y: p.y, s: Math.min(2.4, 5.5 / p.depth)};
  }
  const chars: Char3[] = [
    {id: 'christ', pos: cp, render: (p) => (
      <InWater id="cw" wl={waterLine(cam, cp[0], cp[2])} x={p.x} scale={p.scale} t={t} drip={o.drip ?? 0}>
        <CharacterRig look={CHRIST_BAPT} holy x={p.x} y={p.y} scale={p.scale} t={t} seed={61} shadow={false} flip={o.christFlip ?? true}
          acting={o.christAct ?? [[-1, 'calm']]} pose={o.christPose ?? 'idle'} aim={o.christAim ?? [0, -0.7]} pitch={o.christPitch ?? -0.45} />
      </InWater>
    )},
  ];
  if (o.john !== null) {
    const jo = o.john ?? {};
    chars.push({id: 'john', pos: J_POS, render: (p) => (
      <InWater id="jw" wl={waterLine(cam, J_POS[0], J_POS[2])} x={p.x} scale={p.scale} t={t}>
        <CharacterRig look={JOHN_BAPTIST} x={p.x} y={p.y} scale={p.scale} t={t} seed={33} shadow={false} back={jo.back}
          acting={jo.acting ?? [[-1, 'solemn']]} pose={jo.pose ?? 'idle'} aim={jo.aim ?? [0.4, -0.3]} pitch={jo.pitch} />
      </InWater>
    )});
  }
  if (o.crowd) {
    for (const c of CROWD) chars.push({id: c.id, pos: c.pos, render: (p) => (
      <CharacterRig look={c.look} x={p.x} y={p.y} scale={p.scale} t={t} seed={c.seed} flip={c.flip} shadow={false}
        acting={[[-1, 'neutral'], ...(o.crowdAt !== undefined ? [[o.crowdAt + (c.seed % 3) * 0.08, 'shock', 0.7], [o.crowdAt + 1.4, 'awe', 0.9]] as [number, string, number][] : [])] as never}
        aim={[c.flip ? -0.3 : 0.3, 0.25]} />
    )});
  }
  return (
    <AbsoluteFill>
      <Sky t={t} open={o.open} cx={o.raysFrom ?? headW.x} tilt={0} />
      <Stylized3DEnvironment t={t} camera={cam3} transparent set={<JordanSet t={t} />} characters={chars}
        light={{keyDir: [-0.5, 0.75, 0.55], keyColor: '#FFE2B0', keyI: 2.6, sky: '#CFE0EA', ground: '#7A6A50', fillI: 1.7, fog: [SKY_HAZE, 16, 78]}} />
      <Rays tx={headW.x} ty={headW.y} open={o.open} pulse={o.pulse ?? 0} t={t} srcX={o.raysFrom} />
      {dv && <Over><Dove x={dv.x} y={dv.y} s={dv.s * 0.55} t={t} glide={o.doveGlide ?? 0} /></Over>}
      {o.overlay && <Over>{o.overlay({cam, head: headW, dove: dv, christ: {x: feet.x, y: feet.y, scale: cScale}})}</Over>}
    </AbsoluteFill>
  );
};

const Wrap: React.FC<{t: number; children: React.ReactNode; grade?: 'revelation' | 'covenant' | 'neutral'; seed?: string; particles?: 'dust' | null}> = ({t, children, grade = 'revelation', seed = 'tr', particles = 'dust'}) => (
  <SceneWrapper t={t} seed={seed} light={{color: '#FFD9A0', angle: 125, strength: 0.8}} grade={grade} particles={particles} vignette={0.18} grain={0.035}>
    {children}
    <FocusVignette strength={0.35} cy={0.42} />
  </SceneWrapper>
);

/** badge 1 sits beside Christ's chest (never at His head), inside the action zone */
const sonBadge = (head: {x: number; y: number}, sc: number) => ({x: Math.min(660, head.x + 230 * sc + 30), y: Math.min(1100, head.y + 470 * sc)});

/* the dove's path: from high above (out of the opening) down to rest just above Christ's head, a little forward of it */
const dovePath = (t: number, t0: number, t1: number, cy: number): V3 => {
  const k = easeOut((t - t0) / (t1 - t0));
  const hover = Math.sin(t * 2.4) * 0.03;
  return [0.55 + (1 - k) * 0.9, cy + 2.2 + (1 - k) * 4.2 + hover, -1.05 + (1 - k) * 0.3];
};

/* ======================= S1 HOOK (0 → 2.17 s): Christ already rising out of the Jordan, low angle ======================= */
const S1_KEYS: Cam3Key[] = [
  {t: 0, pos: [-0.05, 0.28, 2.3], target: [0.5, 1.42, -1.2], fov: 36},
  {t: 2.4, pos: [0.0, 0.26, 2.55], target: [0.52, 1.46, -1.2], fov: 39},
];
/** frame-1 picture (also the loop's target) */
export const S1Picture: React.FC<{t: number}> = ({t}) => {
  // spring punch-in on frame 0 (1.12 → 1.0 over ~12 frames, Hook Master §2A)
  const punch = 1 + 0.12 * Math.exp(-t * 7) * Math.cos(t * 9);
  return (
    <Wrap t={t} seed="s1">
      <AbsoluteFill style={{transform: `scale(${punch})`, transformOrigin: '52% 46%'}}>
        <JordanView t={t} keys={S1_KEYS} christY={riseY(t)} drip={1 - ramp(t, 1.1, 1.0)} open={ramp(t, 0.85, 0.35)} pulse={0}
          john={null} crowd={false} christAct={[[-1, 'calm']]} christAim={[0, -0.8]} christPitch={-0.55} />
      </AbsoluteFill>
      {/* frame 30: the opening flashes gold (3 frames) */}
      <AbsoluteFill style={{background: '#FFF3C8', mixBlendMode: 'screen', opacity: Math.max(0, 1 - Math.abs(t - 1.0) * 10) * 0.55, pointerEvents: 'none'}} />
    </Wrap>
  );
};
export const S1: React.FC<ShotProps> = ({t}) => <S1Picture t={t} />;

/* ======================= S2 (2.17 → 6.2): POV up into the opened sky; the dove comes down ======================= */
export const S2: React.FC<ShotProps> = ({t}) => {
  const u = t - 2.17;
  const k = easeOut(u / 3.6);
  const dx = 540 + Math.sin(u * 1.4) * 30 * (1 - k), dy = 260 + k * 760;    // from the opening down toward the lens
  const ds = 0.7 + k * 1.6;
  return (
    <Wrap t={t} seed="s2">
      <AbsoluteFill style={{transform: `translateY(${(1 - easeOut(u / 0.4)) * -240}px) scale(${(1 + 0.13 * easeOut((t - 4.62) / 0.24)) * (1 + 0.32 * (1 - easeOut(u / 0.4)))})`, transformOrigin: '540px 900px'}}>
        <Sky t={t} open={1} cx={540} tilt={0.2} />
        <Rays tx={540} ty={1500} open={1} pulse={0.2 + Math.sin(t * 2) * 0.1} t={t} srcX={540} />
        {/* reed tops leaning in at the edges of the view (we look straight up from the water) */}
        <Over>
          {Array.from({length: 14}).map((_, i) => {
            const sd = i % 2 ? 1 : -1, x0 = sd > 0 ? -30 + (i % 7) * 26 : 1110 - (i % 7) * 26;
            const len = 520 + (i * 53) % 260, lean = sd * (14 + (i * 7) % 14 + Math.sin(t * 1.2 + i) * 2);
            return (
              <g key={i} transform={`translate(${x0} 1960) rotate(${lean})`}>
                <path d={`M 0 0 Q ${-sd * 18} ${-len / 2} 0 ${-len}`} fill="none" stroke="#3E4A2C" strokeWidth={13} strokeLinecap="round" />
                <ellipse cx={0} cy={-len - 30} rx={14} ry={46} fill="#8A7A56" stroke={INK} strokeWidth={5} />
              </g>
            );
          })}
          {t >= 3.55 && <Dove x={dx} y={dy} s={ds} t={t} glide={0.2} rot={Math.sin(u * 1.4) * 6} />}
        </Over>
      </AbsoluteFill>
    </Wrap>
  );
};

/* ======================= S3 (6.2 → 9.5): WIDE — the Jordan, John, Christ bowing, the crowd ======================= */
const S3_KEYS: Cam3Key[] = [
  {t: 6.2, pos: [-0.6, 2.4, 7.2], target: [0.0, 1.0, -2.6], fov: 46},
  {t: 9.6, pos: [0.4, 1.9, 6.2], target: [0.1, 0.9, -2.4], fov: 44},
];
export const S3: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="s3">
    <JordanView t={t} keys={S3_KEYS} christY={-0.8} open={0} john={{pose: 'reach', acting: [[-1, 'solemn']], aim: [0.6, 0.2]}} crowd
      christAct={[[-1, 'humility']]} christAim={[0, 0.5]} christPitch={0.4}
      overlay={() => (<>
        <Stamp text="THE JORDAN RIVER" t={t} at={T.jordan} y={300} />
        <Stamp text="MATTHEW 3:16–17" t={t} at={T.baptism} y={360} />
      </>)} />
  </Wrap>
);

/* ======================= S4 (9.5 → 11.3): OTS past John's back — Christ rises from the water ======================= */
const S4_KEYS: Cam3Key[] = [
  {t: 9.5, pos: [-2.7, 1.15, 1.7], target: [0.5, 0.72, -1.2], fov: 38},
  {t: 11.4, pos: [-2.5, 1.05, 1.35], target: [0.5, 0.78, -1.2], fov: 36},
];
export const S4: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="s4">
    <JordanView t={t} keys={S4_KEYS} christY={riseY(t - T.rises)} drip={ramp(t, T.rises + 0.2, 0.2) * (1 - ramp(t, T.rises + 1.3, 0.6))} open={0}
      john={{back: true, pose: 'idle', acting: [[-1, 'solemn']]}} christFlip christAct={[[-1, 'humility'], [T.water1, 'calm']]}
      christAim={[0.3, -0.2]} christPitch={-0.1} />
  </Wrap>
);

/* ======================= S5 (11.3 → 14.1): low angle — the heavens open, the dove comes down ======================= */
const S5_KEYS: Cam3Key[] = [
  {t: 11.3, pos: [1.6, 0.3, 2.6], target: [0.4, 1.15, -1.4], fov: 44},
  {t: 14.2, pos: [1.4, 0.28, 2.3], target: [0.45, 1.35, -1.4], fov: 42},
];
export const S5: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="s5">
    <JordanView t={t} keys={S5_KEYS} christY={CY} open={ramp(t, T.spirit1, 0.7)} dove={t > T.spirit1 + 0.3 ? dovePath(t, T.spirit1 + 0.3, T.dove2 + 0.4, CY) : null}
      john={{pose: 'idle', acting: [[-1, 'solemn'], [T.spirit1 + 0.3, 'awe', 0.9]], aim: [0.2, -0.9], pitch: -0.5}} christAct={[[-1, 'calm']]}
      christAim={[0.1, -0.9]} christPitch={-0.6} doveGlide={smooth((t - T.dove2) / 0.6)} />
  </Wrap>
);

/* ======================= S6 (14.1 → 17.7): "This is my beloved Son" — 3/4 MS, the crowd behind reacts ======================= */
const S6_KEYS: Cam3Key[] = [
  {t: 14.1, pos: [2.6, 1.2, 3.1], target: [0.3, 0.85, -1.8], fov: 46},
  {t: 16.9, pos: [2.35, 1.15, 2.7], target: [0.35, 0.85, -1.7], fov: 44},
  {t: 17.25, pos: [2.0, 1.1, 1.9], target: [0.45, 0.9, -1.4], fov: 40},       // punch-in on "Son"
];
const voicePulse = (t: number) => {
  const ws = [T.quote, T.quote + 0.98, T.quote + 1.14, T.beloved, T.son1];
  return Math.max(0, ...ws.map((w) => Math.exp(-Math.max(0, t - w) * 4) * (t >= w ? 1 : 0)));
};
export const S6: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="s6">
    <JordanView t={t} keys={S6_KEYS} christY={CY} open={1} pulse={voicePulse(t)} dove={dovePath(t, 0, 1, CY)} doveGlide={1}
      john={{pose: 'idle', acting: [[-1, 'awe', 0.8]], aim: [0.2, -0.8], pitch: -0.4}} crowd crowdAt={T.quote}
      christAct={[[-1, 'calm']]} christAim={[0, -0.9]} christPitch={-0.6}
      overlay={() => <Stamp text="MATTHEW 3:17" t={t} at={T.quote} y={300} />} />
  </Wrap>
);

/* ======================= S7 (17.7 → 25.9): COUNT THEM — one frame, three highlights ======================= */
const S7_KEYS: Cam3Key[] = [
  {t: 17.7, pos: [0.55, 1.0, 5.0], target: [0.55, 0.5, -1.2], fov: 52},
  {t: 18.9, pos: [0.55, 0.95, 3.9], target: [0.55, 0.3, -1.2], fov: 48},     // the Son
  {t: 20.6, pos: [0.6, 1.1, 4.0], target: [0.55, 0.65, -1.2], fov: 48},       // the dove
  {t: 22.4, pos: [0.6, 1.1, 4.3], target: [0.55, 1.1, -1.2], fov: 50},       // the voice
  {t: 24.2, pos: [0.55, 1.0, 5.4], target: [0.55, 0.5, -1.2], fov: 54},      // all three
  {t: 26, pos: [0.55, 1.0, 5.6], target: [0.55, 0.5, -1.2], fov: 55},
];
export const S7: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="s7">
    <JordanView t={t} keys={S7_KEYS} christY={CY} open={1} pulse={t > T.father1 ? 0.5 : 0.1} dove={dovePath(t, 0, 1, CY)} doveGlide={1}
      john={{pose: 'idle', acting: [[-1, 'awe', 0.6]], aim: [0.3, -0.6]}} christAct={[[-1, 'calm']]} christAim={[0, -0.8]} christPitch={-0.5}
      overlay={({head, christ, dove}) => {
        const lit = t >= T.all ? 1 : 0;
        const b1 = sonBadge(head, christ.scale);
        return (<>
          <Badge x={b1.x} y={b1.y} n={1} name="THE SON" t={t} at={T.son2} lit={lit || (t < T.spirit2 ? 1 : 0)} side={1} />
          {dove && <Badge x={Math.max(130, dove.x - 120)} y={dove.y - 20} n={2} name="THE SPIRIT" t={t} at={T.spirit2} lit={lit || (t >= T.spirit2 && t < T.father1 ? 1 : 0)} side={-1} />}
          <Badge x={330} y={430} n={3} name="THE FATHER" t={t} at={T.father1} lit={lit || (t >= T.father1 && t < T.all ? 1 : 0)} side={1} />
        </>);
      }} />
  </Wrap>
);

/* ======================= S8 (25.9 → 29.5): from above — the Father speaking to the Son ======================= */
const S8_KEYS: Cam3Key[] = [
  {t: 25.9, pos: [0.9, 4.4, 1.1], target: [0.55, 0.2, -1.4], fov: 44},
  {t: 27.45, pos: [0.87, 4.25, 0.98], target: [0.55, 0.22, -1.38], fov: 42.8},
  {t: 27.75, pos: [0.84, 4.05, 0.85], target: [0.55, 0.25, -1.36], fov: 35},   // punch-in landing on "Father"
  {t: 29.6, pos: [0.8, 3.9, 0.7], target: [0.55, 0.25, -1.35], fov: 33},
];
export const S8: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="s8">
    <JordanView t={t} keys={S8_KEYS} christY={CY} open={1} pulse={0.3} dove={dovePath(t, 0, 1, CY)} doveGlide={1} raysFrom={560}
      john={{pose: 'idle', acting: [[-1, 'awe', 0.5]], aim: [0.3, -0.8], pitch: -0.6}} christAct={[[-1, 'calm']]} christAim={[0, -1]} christPitch={-0.9}
      overlay={({head}) => {
        const k = smooth((t - T.father2) / 0.5);
        const y0 = 360, y1 = head.y - 120;
        return (<>
          {k > 0 && <g>
            <line x1={540} y1={y0} x2={540 + (head.x - 540) * k} y2={y0 + (y1 - y0) * k} stroke={GOLD} strokeWidth={14} strokeLinecap="round"
              style={{filter: 'drop-shadow(0 0 10px rgba(255,214,120,0.9))'}} />
            {k > 0.95 && <polygon points={`${head.x - 30},${y1 - 34} ${head.x + 30},${y1 - 34} ${head.x},${y1 + 8}`} fill={GOLD} stroke={INK} strokeWidth={5} />}
          </g>}
          <Label x={540} y={310} text="THE FATHER" size={54} color={GOLD_L} t={t} at={T.father2} />
        </>);
      }} />
  </Wrap>
);

/* ======================= S9 (29.5 → 32.96): "water, ice and steam" doesn't fit — one thing taking turns ======================= */
const Glass: React.FC = () => (
  <g>
    <path d="M -60 -90 L 60 -90 L 48 90 L -48 90 Z" fill="#DDEEF6" opacity={0.55} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -54 -20 L 54 -20 L 48 90 L -48 90 Z" fill="#4E9BD0" stroke={INK} strokeWidth={0} />
    <path d="M -54 -20 Q 0 -8 54 -20" fill="none" stroke="#BFE3F7" strokeWidth={6} />
  </g>
);
const Ice: React.FC = () => (
  <g>
    <path d="M -70 -40 L 0 -80 L 70 -40 L 70 50 L 0 90 L -70 50 Z" fill="#D9F1FA" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -70 -40 L 0 0 L 70 -40 M 0 0 L 0 90" fill="none" stroke={INK} strokeWidth={6} />
    <path d="M -40 -30 L -10 -46" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
  </g>
);
const Steam: React.FC<{t: number}> = ({t}) => (
  <g>
    {[-40, 0, 40].map((x, i) => (
      <path key={i} d={`M ${x} 80 C ${x - 30} 40 ${x + 30} 10 ${x} -30 C ${x - 30} -60 ${x + 20} -80 ${x} -100`} fill="none" stroke="#F4F7FA"
        strokeWidth={22} strokeLinecap="round" opacity={0.9} transform={`translate(${Math.sin(t * 3 + i) * 6} 0)`} style={{filter: 'drop-shadow(0 0 2px #16110C)'}} />
    ))}
  </g>
);
export const S9: React.FC<ShotProps> = ({t}) => {
  const items = [{at: T.water2, C: <Glass />, name: 'WATER'}, {at: T.ice, C: <Ice />, name: 'ICE'}, {at: T.steam, C: <Steam t={t} />, name: 'STEAM'}];
  // one spotlight that moves from one form to the next: ONE thing, taking turns
  const cycleT = Math.max(0, t - (T.steam + 0.45));
  const turn = Math.floor(cycleT / 0.3) % 3;
  const cycling = t > T.steam + 0.45;
  const cross = pop(t, T.fit);
  return (
    <Wrap t={t} seed="s9" particles={null}>
      {/* the river scene behind, out of focus (rack focus to the idea in front) */}
      <AbsoluteFill style={{filter: 'blur(14px) brightness(0.55) saturate(0.7)', transform: 'scale(1.06)'}}>
        <JordanView t={t} keys={S7_KEYS.slice(-2).map((k) => ({...k, t: k.t + 4}))} christY={CY} open={1} dove={dovePath(t, 0, 1, CY)} doveGlide={1}
          john={{pose: 'idle', acting: [[-1, 'awe', 0.5]]}} />
      </AbsoluteFill>
      <Over>
        {items.map((it, i) => {
          const x = 200 + i * 340, y = 760;
          const s = pop(t, it.at);
          if (s <= 0) return null;
          const on = !cycling || turn === i;
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(${s * 1.25})`} opacity={cycling && !on ? 0.28 : 1}>
              {cycling && on && <ellipse cx={0} cy={0} rx={150} ry={150} fill="#FFE9A8" opacity={0.25} />}
              {it.C}
              <text y={170} textAnchor="middle" fontFamily={FONT} fontWeight={900} fontSize={46} fill="#FFFFFF" stroke={INK} strokeWidth={9} paintOrder="stroke">{it.name}</text>
            </g>
          );
        })}
        <Label x={540} y={470} text="ONE THING, TAKING TURNS" size={50} color={GOLD_L} t={t} at={T.steam + 0.45} />
        {cross > 0 && (
          <g transform={`translate(540 760) scale(${cross}) rotate(-8)`} opacity={0.92}>
            <path d="M -380 -170 L 380 170 M -380 170 L 380 -170" stroke="#D3222A" strokeWidth={34} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 3px #16110C)'}} />
          </g>
        )}
        {cross > 0 && <Label x={540} y={1060} text="DOESN'T FIT" size={64} color="#FF5A5F" t={t} at={T.fit} />}
      </Over>
    </Wrap>
  );
};

/* ======================= S10 (32.96 → 35.2): back in the river — all three, nobody takes turns ======================= */
const S10_KEYS: Cam3Key[] = [
  {t: 32.96, pos: [-1.9, 0.5, 3.7], target: [0.5, 0.6, -1.3], fov: 52},
  {t: 35.3, pos: [-1.6, 0.45, 3.2], target: [0.5, 0.65, -1.3], fov: 50},
];
export const S10: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="s10">
    <JordanView t={t} keys={S10_KEYS} christY={CY} open={1} pulse={0.4} dove={dovePath(t, 0, 1, CY)} doveGlide={1}
      john={{pose: 'idle', acting: [[-1, 'awe', 0.7]], aim: [0.5, -0.7], pitch: -0.4}} christAct={[[-1, 'calm']]} christAim={[0, -0.8]} christPitch={-0.5}
      overlay={({head, christ, dove}) => (<>
        <Badge x={sonBadge(head, christ.scale).x} y={sonBadge(head, christ.scale).y} n={1} name="SON" t={t} at={T.here} side={1} s={0.9} />
        {dove && <Badge x={Math.max(130, dove.x - 120)} y={dove.y - 20} n={2} name="SPIRIT" t={t} at={T.here} side={-1} s={0.9} />}
        <Badge x={330} y={450} n={3} name="FATHER" t={t} at={T.here} side={1} s={0.9} />
        <Label x={540} y={330} text="SAME MOMENT" size={58} color={GOLD_L} t={t} at={T.nobody} />
      </>)} />
  </Wrap>
);

/* ======================= S11 (35.2 → 38.16): the Temple — "the Lord is one" (Mark 12:29) ======================= */
const S11_FOCUS: V3 = [0, 1.25, -1.2];
const S11_KEYS: Cam3Key[] = [
  {t: 35.2, pos: [2.6, 1.5, 5.6], target: [0.1, 1.45, -1.4], fov: 40},
  {t: 38.2, pos: [1.9, 1.35, 4.4], target: [0.15, 1.5, -1.3], fov: 38},
];
const ScrollCard: React.FC<{t: number; at: number}> = ({t, at}) => {
  const s = pop(t, at);
  if (s <= 0) return null;
  const hi = smooth((t - (at + 0.5)) / 0.4);
  return (
    <g transform={`translate(540 520) scale(${s})`}>
      <rect x={-400} y={-120} width={800} height={240} rx={18} fill="#EADBB8" stroke={INK} strokeWidth={8} />
      <rect x={-430} y={-140} width={40} height={280} rx={18} fill="#8A6A44" stroke={INK} strokeWidth={7} />
      <rect x={390} y={-140} width={40} height={280} rx={18} fill="#8A6A44" stroke={INK} strokeWidth={7} />
      <text y={-40} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={36} fill="#3A2A1A">“HEAR, O ISRAEL:</text>
      <rect x={-330} y={-6} width={660 * hi} height={58} fill="#F6D86A" opacity={0.8} />
      <text y={38} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={38} fill="#2A1A0A">THE LORD OUR GOD,</text>
      <text y={92} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={44} fill="#2A1A0A">THE LORD IS ONE.”</text>
    </g>
  );
};
export const S11: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="s11" grade="covenant">
    <AbsoluteFill style={{background: '#D8C4A2'}}>
      <Stylized3DEnvironment t={t} camera={camAt(t, S11_KEYS)}
        light={{keyDir: [-0.6, 0.55, 0.5], fog: ['#D8C4A2', 12, 35], bg: '#D8C4A2'}}
        set={<PorchSet />}
        foreground={<Column pos={[2.4, 0, 1.6]} h={4.2} color="#D8C8A2" />}
        characters={[
          {id: 'scribe', pos: [-1.2, 0, -0.8], render: (p) => <CharacterRig {...p} look={SCRIBE} t={t} seed={77} shadow={false}
            acting={[[-1, 'curious', 0.8], [T.one1, 'thinking']]} aim={[0.5, -0.05]} />},
          {id: 'pharisee', pos: [-2.4, 0, -2.2], render: (p) => <CharacterRig {...p} look={PHARISEE} t={t} seed={78} shadow={false}
            acting={[[-1, 'neutral'], [T.one1 + 0.1, 'thinking']]} aim={[0.6, 0]} />},
          {id: 'christ', pos: [0.7, 0, -1.4], render: (p) => <CharacterRig {...p} look={CHRIST} t={t} seed={61} holy flip shadow={false}
            acting={[[-1, 'conviction', 0.6]]} poses={[[-1, 'idle'], [T.taught - 0.15, 'explain']]} aim={[0.5, 0]} />},
        ]} />
    </AbsoluteFill>
    <Over>
      <Stamp text="THE TEMPLE, JERUSALEM" t={t} at={T.but + 0.05} y={300} />
      <ScrollCard t={t} at={T.taught} />
      <Label x={540} y={720} text="MARK 12:29" size={42} color={GOLD_L} t={t} at={T.taught + 0.2} />
    </Over>
  </Wrap>
);

/* ======================= S12 (38.16 → 40.66): "So… are these three gods?" — the frame splits into three ======================= */
export const S12: React.FC<ShotProps> = ({t}) => {
  const k = easeOut((t - (T.so2 + 0.1)) / 1.2);
  const panel = (i: number) => {
    const x0 = i * 360, gap = 46 * k;
    const dx = (i - 1) * gap, dy = (i - 1) * 30 * k;
    return (
      <AbsoluteFill key={i} style={{clipPath: `inset(0px ${1080 - x0 - 360}px 0px ${x0}px)`, transform: `translate(${dx}px, ${dy}px) rotate(${(i - 1) * 1.6 * k}deg)`}}>
        <JordanView t={t} keys={[{t: 0, pos: [0.55, 1.0, 5.4], target: [0.55, 0.5, -1.2], fov: 54}]} christY={CY} open={1} pulse={0.3}
          dove={dovePath(t, 0, 1, CY)} doveGlide={1} john={null} crowd={false} christAct={[[-1, 'calm']]} christAim={[0, -0.8]} christPitch={-0.5} />
      </AbsoluteFill>
    );
  };
  return (
    <Wrap t={t} seed="s12" particles={null}>
      <AbsoluteFill style={{background: '#120E0A'}} />
      {[0, 1, 2].map(panel)}
      <Over>
        <Label x={540} y={1060} text="3 GODS?" size={96} color="#FFFFFF" t={t} at={T.three2} />
      </Over>
    </Wrap>
  );
};

/* ======================= S13 (40.66 → 47.2): a mountain in Galilee — "in the name…" (Matthew 28:19) ======================= */
const S13_KEYS: Cam3Key[] = [
  {t: 40.66, pos: [-1.4, 1.35, 5.4], target: [0.5, 1.35, -1.8], fov: 44},
  {t: 43.6, pos: [-1.0, 1.25, 4.4], target: [0.55, 1.5, -1.8], fov: 40},
  {t: 44.1, pos: [-0.6, 1.25, 3.4], target: [0.6, 1.6, -1.9], fov: 36},     // push-in on "name"
  {t: 47.3, pos: [-0.5, 1.2, 3.1], target: [0.6, 1.62, -1.9], fov: 35},
];
/* Christ's hands in S13, keyed to the words (owner 2026-12-09: the hands were "flipped upside down … you can see the top of his
   hands"; "make the gesture how it would look in real life"). Real-life teaching gestures: palms UP (palmUp hand), elbows down,
   hands at waist-to-chest height, the two hands doing DIFFERENT jobs once He gives the command:
   "he tells his followers" → both hands open toward them, palms up (an invitation);
   "to baptize" → the right hand comes up to chest height, palm up, offering the command; the left settles to rest;
   "name" / "Father" / "Son" / "Holy" → a small down-beat of the open hand on each stressed word, then it recovers. */
type HP = [number, number];
const backOut = (k: number) => { const c1 = 1.2, c3 = c1 + 1, x = Math.min(1, Math.max(0, k)); return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2; };
const lerpP = (a: HP, b: HP, k: number): HP => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
const S13_REST = {l: [-92, -217] as HP, r: [92, -217] as HP};
const S13_OPEN = {l: [-205, -298] as HP, r: [205, -298] as HP};
const S13_CMD = {l: [-100, -230] as HP, r: [186, -342] as HP};
const s13Hands = (t: number) => {
  const tOpen = T.later + 0.62, tCmd = T.baptize - 0.06;
  const kO = backOut((t - tOpen) / 0.5), kC = backOut((t - tCmd) / 0.48);
  let l = lerpP(S13_REST.l, S13_OPEN.l, kO), r = lerpP(S13_REST.r, S13_OPEN.r, kO);
  if (t > tCmd) { l = lerpP(l, S13_CMD.l, kC); r = lerpP(r, S13_CMD.r, kC); }
  // anticipation: a small dip just before the arms open
  const dip = t > tOpen - 0.14 && t < tOpen ? Math.sin(((t - tOpen + 0.14) / 0.14) * Math.PI) * 10 : 0;
  l = [l[0], l[1] + dip]; r = [r[0], r[1] + dip];
  // down-beats on the stressed words (fast down, slower recovery)
  for (const w of [T.name1, T.fatherQ, T.sonQ, T.holy]) {
    const u = t - (w - 0.06);
    if (u > 0 && u < 0.42) r = [r[0], r[1] + (u < 0.1 ? u / 0.1 : Math.max(0, 1 - (u - 0.1) / 0.32)) * 20];
  }
  const cmd = t > tCmd + 0.05;
  return {
    pose: (t > tOpen - 0.2 && !cmd ? 'welcome' : cmd ? 'explain' : 'idle') as 'welcome' | 'explain' | 'idle',
    hands: {l, r},
    handShape: {l: (t > tOpen - 0.05 && !cmd ? 'palmUp' : 'relaxed') as HandKind, r: (t > tOpen - 0.05 ? 'palmUp' : 'relaxed') as HandKind},
  };
};
export const S13: React.FC<ShotProps> = ({t}) => (
  <Wrap t={t} seed="s13" grade="covenant">
    <AbsoluteFill style={{background: '#E3CFA6'}}>
      <Sky t={t} open={0} cx={540} />
      <Stylized3DEnvironment t={t} camera={camAt(t, S13_KEYS)} transparent
        light={{keyDir: [-0.7, 0.45, 0.45], keyColor: '#FFD49A', keyI: 2.7, fog: ['#DCE0D6', 30, 170]}}
        set={<GalileeSet t={t} />}
        characters={[
          {id: 'christ', pos: [0.6, 0.3, -2.2], render: (p) => <CharacterRig {...p} look={CHRIST} t={t} seed={61} holy flip shadow={false}
            acting={[[-1, 'calm'], [T.baptize, 'conviction', 0.5]]} {...s13Hands(t)}
            aim={[0.4, 0.15]} viseme={christLip(t)} />},
          {id: 'john', pos: [2.2, 0, -1.2], render: (p) => <CharacterRig {...p} look={JOHN_APOSTLE} t={t} seed={21} flip shadow={false} acting={[[-1, 'awe', 0.6]]} aim={[-0.5, -0.2]} />},
          {id: 'james', pos: [-1.6, 0, -1.4], render: (p) => <CharacterRig {...p} look={DISCIPLE_JAMES} t={t} seed={22} shadow={false} acting={[[-1, 'awe', 0.5]]} aim={[0.5, -0.2]} />},
          {id: 'peter', pos: [-0.9, 0, 0.6], render: (p) => <CharacterRig {...p} look={PETER_ICON} t={t} seed={204} back shadow={false} acting={[[-1, 'neutral']]} />},
          {id: 'andrew', pos: [1.5, 0, 0.9], render: (p) => <CharacterRig {...p} look={ANDREW} t={t} seed={23} back shadow={false} acting={[[-1, 'neutral']]} />},
        ]} />
    </AbsoluteFill>
    <Over>
      <Stamp text="A MOUNTAIN IN GALILEE" t={t} at={T.later + 0.05} y={300} until={T.baptize} />
      <Stamp text="MATTHEW 28:19" t={t} at={T.baptize} y={300} />
      <Badge x={250} y={460} n={1} name="" t={t} at={T.fatherQ} s={0.75} />
      <Badge x={540} y={460} n={2} name="" t={t} at={T.sonQ} s={0.75} />
      <Badge x={830} y={460} n={3} name="" t={t} at={T.holy} s={0.75} />
    </Over>
  </Wrap>
);

/* ======================= S14 (47.2 → 49.8): NAMES → NAME ======================= */
export const S14: React.FC<ShotProps> = ({t}) => {
  const tDrop = T.one2;
  const b = bounce({t: t - tDrop, h0: 760, e: RESTITUTION.stone, g: 2600});   // the S drops 760 px onto the ground and settles
  const sy = t > tDrop ? 760 - b.h : 0;
  const sRot = t > tDrop ? Math.min(70, (t - tDrop) * 160) : 0;
  const crack = t > tDrop - 0.12 && t < tDrop ? 1 : 0;
  const glow = smooth((t - tDrop) / 0.3);
  return (
    <Wrap t={t} seed="s14" grade="covenant" particles={null}>
      <AbsoluteFill style={{filter: 'blur(12px) brightness(0.5) saturate(0.7)', transform: 'scale(1.06)'}}>
        <S13Back t={t} />
      </AbsoluteFill>
      <Over>
        <g transform={`translate(540 760) scale(${pop(t, T.not - 0.25)})`}>
          <rect x={-470} y={-130} width={940} height={240} rx={22} fill="#EADBB8" stroke={INK} strokeWidth={9} />
          <text x={-60} y={58} textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={170} fill="#2A1A0A"
            style={{filter: glow > 0 ? `drop-shadow(0 0 ${18 * glow}px rgba(242,194,48,0.95))` : undefined}}>NAME</text>
          {/* the S: cracks on "one", drops off and lands (gravity + a small stone bounce) */}
          <g transform={`translate(${290 + (t > tDrop ? Math.min(0.55, t - tDrop) * 90 : 0)} ${58 + sy}) rotate(${sRot})`}>
            <text textAnchor="middle" fontFamily={SERIF} fontWeight={900} fontSize={170} fill={t > tDrop ? '#8A1A1A' : '#2A1A0A'} y={0}>S</text>
            {crack > 0 && <path d="M -30 -120 L 0 -60 L -20 -20 L 10 20" fill="none" stroke="#D3222A" strokeWidth={6} />}
          </g>
        </g>
        <Label x={540} y={530} text="NOT “NAMES”" size={60} color="#FFFFFF" t={t} at={T.not} until={T.one2} />
        <Label x={540} y={530} text="“NAME” = SINGULAR" size={58} color={GOLD_L} t={t} at={T.one2} />
        <Label x={540} y={1060} text="MATTHEW 28:19" size={42} color={GOLD_L} t={t} at={T.not} />
      </Over>
    </Wrap>
  );
};
const S13Back: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill style={{background: '#E3CFA6'}}>
    <Sky t={t} open={0} cx={540} />
    <Stylized3DEnvironment t={t} camera={camAt(47.3, S13_KEYS)} transparent
      light={{keyDir: [-0.7, 0.45, 0.45], keyColor: '#FFD49A', keyI: 2.7, fog: ['#DCE0D6', 30, 170]}}
      set={<GalileeSet t={t} />}
      characters={[{id: 'christ', pos: [0.6, 0.3, -2.2], render: (p) => <CharacterRig {...p} look={CHRIST} t={t} seed={61} holy flip shadow={false} acting={[[-1, 'calm']]} aim={[0.4, 0.15]} />}]} />
  </AbsoluteFill>
);

/* ======================= S15 (49.8 → end): back to the river — one name, three — the camera returns to frame 1 ======================= */
export const S15: React.FC<ShotProps> = ({t}) => {
  const end = T.end;
  // the camera starts wide and arrives EXACTLY at the frame-1 camera on the last frame; Christ rises again (riseY(0) = frame 1)
  const kk: Cam3Key[] = [
    {t: T.because, pos: [0.55, 1.0, 5.2], target: [0.55, 0.5, -1.2], fov: 52},
    {t: T.one3 - 0.1, pos: [0.3, 0.6, 3.6], target: [0.52, 0.85, -1.2], fov: 42},
    {...S1_KEYS[0], t: end},
  ];
  const cy = riseY(t - end);
  const out = T.end - 0.32;
  return (
    <Wrap t={t} seed="s15">
      <JordanView t={t} keys={kk} christY={Math.min(CY, cy)} drip={ramp(t, end - 0.9, 0.3)} open={1 - ramp(t, end - 0.6, 0.5) * 0.0} pulse={0.4}
        dove={t < out ? dovePath(t, 0, 1, Math.min(CY, cy)) : null} doveGlide={1} john={null}
        christAct={[[-1, 'calm']]} christAim={[0, -0.8]} christPitch={-0.55}
        overlay={({head, christ, dove}) => (<>
          <Badge x={sonBadge(head, christ.scale).x} y={sonBadge(head, christ.scale).y} n={1} name="" t={t} at={T.because} s={0.8} until={out} />
          {dove && <Badge x={Math.max(130, dove.x - 110)} y={dove.y - 20} n={2} name="" t={t} at={T.because + 0.1} s={0.8} until={out} />}
          <Badge x={330} y={450} n={3} name="" t={t} at={T.because + 0.2} s={0.8} until={out} />
        </>)} />
    </Wrap>
  );
};
