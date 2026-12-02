import React from 'react';
import {Img, OffthreadVideo, Sequence, random, staticFile} from 'remotion';
import {C, FPS} from '../theme';
import {ramp} from '../lib/anim';
import {Cam, CamKey} from '../components/Cam';
import {uidOf} from '../props/Nature';
import {Person} from '../characters/Person';
import {CHRIST, MONK} from '../characters/cast';
import {Camera3D} from '../lib/camera3d';
import {useSetCamera} from '../sets/SetShot';
import {Dim} from '../sets/SetTests';
import {crowdLook, Flame} from '../moral/MoralProps';
import {GospelHeld} from '../moral/MoralV2Scenes';
import {Lamplit} from '../ark/Signature';
import {CHRIST_CROSS, DivineLight, GOLD_LIGHT, JOHN_DAMASCENE, THEOTOKOS, JOHN_APOSTLE, WrappedBody} from '../god/GodProps';
import {Crucifixion} from '../god/GodScenes';
import mouthJson from '../data/god2_mouth.json';

/* "Can God Die?" v5 — the owner's Mark voiceover, rebuilt with the pack-2 tools: Blender sets (church crane, monastery cell,
   rock tomb, Paschal church) composited with the 2D rig through the SAME camera; the nature engine's storm sky over Golgotha
   and the hinged falling olive in sunbeams for St. John of Damascus. Every shot is keyed to the word timings. */
const INK = C.ink;
export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
const pad = (n: number) => String(n).padStart(4, '0');
const lin = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));

/* ---------- lip sync: the monk speaks the narration only while he is on screen; St. John only during his quote ---------- */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
export const cueAt = (t: number) => {
  let lo = 0, hi = CUES.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (t < CUES[m].start) hi = m - 1; else if (t >= CUES[m].end) lo = m + 1; else return CUES[m].value;
  }
  return 'X';
};

/** Who moves their mouth: the monk speaks the narration (only in shots where he is on screen); St. John of Damascus only
 *  during his quote ("Chop down a tree … never cut."); everyone else stays closed. */
export const lip = (t: number, T: Times, who: 'narrator' | 'damascene') => {
  const inQuote = t >= T.chop - 0.05 && t <= T.cut + 0.3;
  if (who === 'damascene') return inQuote ? cueAt(t) : 'X';
  return inQuote ? 'X' : cueAt(t);
};

/* ---------- media layers inside the SVG camera (so a 2D camera move carries the picture AND the characters) ---------- */
export const BgVideo: React.FC<{src: string; from: number}> = ({src, from}) => (
  <foreignObject x={0} y={0} width={1080} height={1920}>
    <Sequence from={Math.round(from * FPS)} layout="none">
      <OffthreadVideo src={staticFile(src)} muted style={{width: 1080, height: 1920, display: 'block'}} />
    </Sequence>
  </foreignObject>
);
export const BgImg: React.FC<{src: string}> = ({src}) => (
  <foreignObject x={0} y={0} width={1080} height={1920}>
    <Img src={staticFile(src)} style={{width: 1080, height: 1920, display: 'block'}} />
  </foreignObject>
);
/** Hue-neutral black darkening with soft holes at the light sources (skin colours never shift). */
export const Shade: React.FC<{lights: {x: number; y: number; r: number}[]; dark: number}> = ({lights, dark}) => {
  const id = uidOf();
  return (
    <g style={{pointerEvents: 'none'}}>
      <defs>
        <radialGradient id={`${id}h`}><stop offset="0" stopColor="#000" /><stop offset="0.5" stopColor="#000" stopOpacity={0.8} /><stop offset="1" stopColor="#000" stopOpacity={0} /></radialGradient>
        <mask id={`${id}m`}><rect x={-600} y={-600} width={2280} height={3120} fill="#fff" />{lights.map((l, i) => <circle key={i} cx={l.x} cy={l.y} r={Math.max(1, l.r)} fill={`url(#${id}h)`} />)}</mask>
      </defs>
      <rect x={-600} y={-600} width={2280} height={3120} fill="#000" opacity={dark} mask={`url(#${id}m)`} />
    </g>
  );
};
export const Glow: React.FC<{x: number; y: number; r: number; o?: number; col?: string}> = ({x, y, r, o = 1, col = '#FFC56A'}) => {
  const id = uidOf();
  return (
    <g>
      <defs><radialGradient id={`${id}g`}><stop offset="0" stopColor={col} stopOpacity={0.55} /><stop offset="1" stopColor={col} stopOpacity={0} /></radialGradient></defs>
      <circle cx={x} cy={y} r={r} fill={`url(#${id}g)`} opacity={o} />
    </g>
  );
};
/** Incense haze drifting through a church (slow, soft, rising). */
const Incense: React.FC<{t: number; o?: number; seed?: string}> = ({t, o = 1, seed = 'in'}) => (
  <g style={{mixBlendMode: 'screen'}}>
    {Array.from({length: 9}).map((_, i) => {
      const life = (t * 0.06 + random(`${seed}l${i}`)) % 1;
      return <ellipse key={i} cx={random(`${seed}x${i}`) * 1080 + Math.sin(t * 0.4 + i) * 60} cy={1700 - life * 1500} rx={220 + 160 * life} ry={90 + 60 * life}
        fill="#E8DCC8" opacity={o * 0.07 * Math.sin(life * Math.PI)} />;
    })}
  </g>
);
/** A thin beeswax candle held in the hand (flame flickers, warm glow). */
const HeldCandle: React.FC<{t: number; seed?: number}> = ({t, seed = 0}) => (
  <g transform="translate(0 -8)">
    <rect x={-6} y={-92} width={12} height={110} rx={3} fill="#E9C77A" stroke={INK} strokeWidth={3} />
    <Flame x={0} y={-94} s={0.42} t={t} seed={seed} />
  </g>
);
/** Black shadow-play silhouette (style F) for the darkest beats. */
const Sil: React.FC<{id: string; children: React.ReactNode; col?: string}> = ({id, children, col = '#120E0C'}) => (
  <g>
    <defs><filter id={id}><feFlood floodColor={col} /><feComposite in2="SourceAlpha" operator="in" /></filter></defs>
    <g filter={`url(#${id})`}>{children}</g>
  </g>
);

/* ======================= S1 hook: crane down from Christ Pantocrator in the dome to the Sunday congregation ======================= */
const CONGREGATION: [number, number][] = [[-1.4, 8.5], [0.95, 8.8], [-0.25, 10.0], [1.75, 10.5], [-1.95, 10.9], [0.55, 11.7], [-1.0, 12.3]];
export const S1: React.FC<ShotProps> = ({t}) => {
  const cj = useSetCamera('god_crane');
  if (!cj) return null;
  const f = Math.min(cj.frames.length - 1, Math.max(0, Math.round(t * FPS)));
  const cam = Camera3D.fromBlender(cj, f);
  const ppl = CONGREGATION.map(([x, y], i) => ({i, p: cam.placePerson([x, y])})).filter((q) => q.p.visible && q.p.y < 2400 && q.p.y > 700).sort((a, b) => b.p.depth - a.p.depth);
  return (
    <g>
      <foreignObject x={0} y={0} width={1080} height={1920}><Img src={staticFile(`sets/god_crane/bg/${pad(f + 1)}.png`)} style={{width: 1080, height: 1920, display: 'block'}} /></foreignObject>
      <Dim id="s1dim" k={0.9}>
        {ppl.map(({i, p}) => <Person key={i} look={crowdLook(i + 1)} back x={p.x} y={p.y} scale={p.scale} t={t + i} seed={140 + i} pose="idle" />)}
      </Dim>
      <Incense t={t} o={1.2} />
    </g>
  );
};

/* ======================= S2 Golgotha in shadow play under the storm sky (+ the Trinity insert between) ======================= */
const Hill: React.FC<{y?: number}> = ({y = 0}) => (
  <g transform={`translate(0 ${y})`}>
    <path d="M -300 1600 Q 120 1400 540 1360 Q 960 1400 1380 1600 L 1380 2400 L -300 2400 Z" fill="#1E1A16" />
    <path d="M -300 1600 Q 120 1400 540 1360 Q 960 1400 1380 1600" fill="none" stroke="#C99A5A" strokeWidth={4} opacity={0.5} />
    {[[160, 1520, 40], [880, 1500, 34], [700, 1440, 22], [330, 1450, 26]].map(([x, yy, r], i) => <path key={i} d={`M ${x - r} ${yy} Q ${x} ${yy - r * 1.1} ${x + r} ${yy} Z`} fill="#16120F" />)}
  </g>
);
const GolgothaSil: React.FC<{t: number; s?: number}> = ({t, s = 0.42}) => (
  <Sil id={`gsil${Math.round(s * 100)}`}>
    {/* the two thieves' crosses (Mark 15:27), smaller, either side */}
    {[-1, 1].map((sd) => (
      <g key={sd} transform={`translate(${540 + sd * 330} 1420) scale(${s * 0.7})`}>
        <rect x={-14} y={-760} width={28} height={760} /><rect x={-150} y={-640} width={300} height={26} />
      </g>
    ))}
    <g transform={`translate(540 1370) scale(${s})`}>
      <rect x={-16} y={-1000} width={32} height={1000} /><rect x={-230} y={-820} width={460} height={30} /><rect x={-70} y={-940} width={140} height={22} />
      <rect x={-90} y={-300} width={180} height={22} transform="rotate(-14 0 -290)" />
      <Person look={CHRIST_CROSS} x={0} y={-430} scale={1.25} t={t} seed={61} pose="cross" eyesClosed={1} tilt={14} expression="repose" />
    </g>
    <Person look={THEOTOKOS} x={430} y={1400} scale={0.3} t={t} seed={62} turn={0.45} lookY={-0.6} pose="idle" />
    <Person look={JOHN_APOSTLE} x={655} y={1400} scale={0.3} t={t} seed={63} turn={-0.45} lookY={-0.6} pose="idle" />
  </Sil>
);
export const S2a: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.that, x: 540, y: 1100, z: 1.02}, {t: T.one, x: 540, y: 1080, z: 1.1, ease: 'sine'}]}>
    <BgVideo src="god2/bg/golgotha_s2.mp4" from={T.that} />
    <Hill />
    <GolgothaSil t={t} />
  </Cam>
);
export const S2c: React.FC<ShotProps> = ({t, T}) => (
  <Cam t={t} keys={[{t: T.was, x: 540, y: 980, z: 1.15, r: -6}, {t: T.crucified - 0.05, x: 540, y: 960, z: 1.2, r: -6, ease: 'sine'}, {t: T.crucified + 0.25, x: 540, y: 850, z: 1.45, r: -4, ease: 'expo'}, {t: T.so1, z: 1.5, ease: 'sine'}]}
    shake={[[T.crucified, 14, 0.4]]}>
    <BgVideo src="god2/bg/golgotha_s2.mp4" from={T.that} />
    <path d="M -300 2000 Q 160 1760 540 1730 Q 920 1760 1380 2000 L 1380 2400 L -300 2400 Z" fill="#221C17" />
    <Crucifixion t={t} light={0.6} noBg />
    {t > T.crucified && t < T.crucified + 0.35 && <rect x={-400} y={-400} width={1880} height={2720} fill="#E6ECFF" opacity={0.35 * (1 - (t - T.crucified) / 0.35)} />}
  </Cam>
);

/* ======================= S3 the storyteller in his cell asks the question ======================= */
export const S3: React.FC<ShotProps> = ({t, T}) => {
  const cj = useSetCamera('cell_corner');
  if (!cj) return null;
  const f = Math.min(cj.frames.length - 1, Math.max(0, Math.round((t - T.so1) * FPS) + 20));
  const cam = Camera3D.fromBlender(cj, f);
  const p = cam.placePerson([1.35, 2.15]);
  const keys: CamKey[] = [{t: T.so1, x: p.x + 40, y: p.y - 560 * p.scale - 110, z: 1.55}, {t: T.die1 - 0.1, z: 1.62, ease: 'sine'}, {t: T.die1 + 0.2, y: p.y - 620 * p.scale - 110, z: 1.85, ease: 'expo'}, {t: T.if1, z: 1.88, ease: 'sine'}];
  return (
    <Cam t={t} keys={keys}>
      <foreignObject x={0} y={0} width={1080} height={1920}><Img src={staticFile(`sets/cell_corner/bg/${pad(f + 1)}.png`)} style={{width: 1080, height: 1920, display: 'block'}} /></foreignObject>
      <Glow x={p.x + 160} y={p.y - 520 * p.scale} r={520 * p.scale} o={0.5} />
      <Dim id="s3dim" k={0.9}>
        <Person look={MONK} x={p.x} y={p.y} scale={p.scale} t={t} seed={21} viseme={lip(t, T, 'narrator')} turn={-0.15} lookX={-0.15} lookY={0}
          expressions={[[-1, 'curious'], [T.die1 - 0.25, 'stern']]} poses={[[-1, 'thinkChin'], [T.die1 - 0.45, 'explain']]} />
      </Dim>
    </Cam>
  );
};

/* ======================= S6 Christ: one person, the eternal Son (low, symmetric, broad light behind the whole figure) ======================= */
export const S6: React.FC<ShotProps> = ({t, T}) => {
  const id = uidOf();
  const stars = ramp(t, T.eternal - 0.2, T.eternal + 0.6);
  const glow = Math.min(1.4, 0.8 + 0.6 * ramp(t, T.fullyGod - 0.1, T.fullyGod + 0.4) - 0.4 * ramp(t, T.fullyMan - 0.1, T.fullyMan + 0.4));
  const keys: CamKey[] = [
    {t: T.christ2, x: 540, y: 1350, z: 1.0}, {t: T.eternal - 0.1, z: 1.05, ease: 'sine'}, {t: T.eternal + 0.6, x: 540, y: 1150, z: 1.12},
    {t: T.two - 0.05, z: 1.16, ease: 'sine'}, {t: T.two + 0.4, x: 540, y: 1010, z: 1.85, ease: 'expo'},
    {t: T.fullyGod + 0.2, x: 540, y: 1000, z: 1.95, ease: 'sine'}, {t: T.fullyMan + 0.25, x: 600, y: 1110, z: 2.1, ease: 'expo'}, {t: T.united, z: 2.15, ease: 'sine'},
  ];
  return (
    <Cam t={t} keys={keys}>
      <defs><linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0E1A3A" /><stop offset="1" stopColor="#2A1E2A" /></linearGradient></defs>
      <rect x={-200} y={-200} width={1480} height={2400} fill={`url(#${id}a)`} />
      {Array.from({length: 80}).map((_, i) => <circle key={i} cx={random(`cs${i}`) * 1080} cy={random(`ct${i}`) * 1500} r={1.5 + random(`cu${i}`) * 3} fill="#FFF4CC" opacity={stars * (0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i)))} />)}
      <path d="M 40 1800 L 40 820 Q 40 360 540 360 Q 1040 360 1040 820 L 1040 1800" fill="none" stroke="#C9A24A" strokeWidth={16} opacity={0.5} />
      <rect x={-200} y={1680} width={1480} height={600} fill="#3A2A22" />
      <DivineLight x={540} y={1250} s={1.0} o={glow} t={t} />
      <Person look={CHRIST} x={540} y={1880} scale={1.22} t={t} seed={61} lookY={0.15} expression="serene" pose="blessing" hold={{l: <GospelHeld />}} />
      <Lamplit lights={[{x: 540, y: 1150, r: 900}]} darkness={0.3} warmth={0.3} />
    </Cam>
  );
};

/* ======================= S8–S9 the Cross under the storm sky: the light behind never goes out ======================= */
const CrossScene: React.FC<{t: number; T: Times; light?: number}> = ({t, T, light = 1}) => (
  <g>
    <BgVideo src="god2/bg/golgotha_s8.mp4" from={T.so2} />
    <path d="M -300 2000 Q 160 1760 540 1730 Q 920 1760 1380 2000 L 1380 2400 L -300 2400 Z" fill="#2A231C" />
    <path d="M -300 2000 Q 160 1760 540 1730 Q 920 1760 1380 2000" fill="none" stroke="#D9A86A" strokeWidth={5} opacity={0.45} />
    <Crucifixion t={t} light={light} noBg />
  </g>
);
export const S8: React.FC<ShotProps> = ({t, T}) => {
  const keys: CamKey[] = t < T.but2
    ? [{t: T.so2, x: 540, y: 960, z: 1.3, r: 0}, {t: T.truly - 0.1, x: 540, y: 920, z: 1.4, ease: 'sine'}, {t: T.truly + 0.2, x: 540, y: 830, z: 1.6, ease: 'expo'}, {t: T.but2, z: 1.62, ease: 'sine'}]
    : [{t: T.but2, x: 540, y: 860, z: 2.3}, {t: T.not - 0.05, z: 2.4, ease: 'sine'}, {t: T.not + 0.5, x: 540, y: 720, z: 1.7}, {t: T.god3 - 0.05, z: 1.75, ease: 'sine'},
       {t: T.god3 + 0.6, x: 540, y: 620, z: 1.45}, {t: T.he - 0.05, z: 1.47, ease: 'sine'}, {t: T.he + 0.5, x: 540, y: 860, z: 2.4}, {t: T.stJohn, z: 2.5, ease: 'sine'}];
  const light = t < T.but2 ? 1 : Math.min(1.4, 1 + 0.4 * ramp(t, T.not, T.god3 + 0.6));
  return <Cam t={t} keys={keys}><CrossScene t={t} T={T} light={light} /></Cam>;
};

/* ======================= S10 St. John of Damascus: chop down a tree while the sun shines on it ======================= */
const CHOPS = [1.76, 2.62, 3.48];
const IMPACT = 4.55;
/** Two-handed axe swing: hand targets (rig units) + the axe drawn along the handle beyond the hands. */
const swing = (r: number, back = false) => {
  // r: 0 = raised high over the right shoulder, 1 = struck into the trunk at the left (waist height)
  const a = (back ? lin(-8, 168, r) : lin(-8, -192, r)) * (Math.PI / 180);   // the recovery swings LOW (down past the hip), never back over the face
  //             // cocked at the right shoulder → over the top → struck to the left
  const sx = 0, sy = -520, R = 245;
  const hx = sx + Math.cos(a) * R, hy = sy + Math.sin(a) * R * 0.85;
  const d = a + lin(-95, 0, Math.min(1, r * 1.25)) * (Math.PI / 180);   // the axe points UP behind him when cocked, along the arms at the blow
  return {l: [hx - Math.cos(a) * 40, hy - Math.sin(a) * 34] as [number, number], r: [hx + Math.cos(a) * 30, hy + Math.sin(a) * 26] as [number, number], a: d};
};
export const S10: React.FC<ShotProps> = ({t, T}) => {
  const rel = t - T.stJohn;
  let r = 0, back = false;
  for (const c of CHOPS) {
    if (rel >= c - 0.45 && rel < c) r = ((rel - (c - 0.45)) / 0.45) ** 2.2;          // accelerate into the blow
    else if (rel >= c && rel < c + 0.5) { r = 1 - Math.min(1, (rel - c) / 0.5); back = true; }  // lower the axe, bring it back up the right side
  }
  if (rel < CHOPS[0] - 0.45) r = 0.05 * (1 - Math.cos(Math.min(1, rel / 1.2) * Math.PI)); // a small anticipation wind-up
  const away = ramp(rel, 3.9, 4.6);                                          // he steps back as it goes
  const sw = swing(r, back);
  const wx = 672 + away * 70, wy = 1592, ws = 0.42;
  const keys: CamKey[] = [
    {t: T.stJohn, x: 720, y: 1520, z: 1.4}, {t: T.chop - 0.15, x: 700, y: 1500, z: 1.46, ease: 'sine'},
    {t: T.chop + 0.35, x: 600, y: 1320, z: 1.12}, {t: T.falls - 0.2, x: 590, y: 1300, z: 1.16, ease: 'sine'},
    {t: T.sunlight - 0.1, x: 560, y: 1080, z: 1.0}, {t: T.and3, x: 560, y: 1060, z: 1.03, ease: 'sine'},
  ];
  const shakes: [number, number, number][] = [...CHOPS.map((c) => [T.stJohn + c, 5, 0.18] as [number, number, number]), [T.stJohn + IMPACT, 14, 0.45]];
  // axe geometry in rig units (relative to the woodcutter's feet)
  const hx = (sw.l[0] + sw.r[0]) / 2, hy = (sw.l[1] + sw.r[1]) / 2;
  const ex = hx + Math.cos(sw.a) * 250, ey = hy + Math.sin(sw.a) * 212;
  return (
    <Cam t={t} keys={keys} shake={shakes}>
      <BgVideo src="god2/bg/tree.mp4" from={T.stJohn} />
      {/* the woodcutter (an ordinary man, simple tunic), right of the trunk, chopping toward the left */}
      <g>
        <Person look={crowdLook(3)} x={wx} y={wy} scale={ws} t={t} seed={151} turn={-0.6} lookX={-0.7} lookY={0.3} expression="determined" hands={{l: sw.l, r: sw.r}} handShape={{l: 'grip', r: 'grip'}} />
        <g transform={`translate(${wx} ${wy}) scale(${ws})`}>
          <line x1={hx - Math.cos(sw.a) * 60} y1={hy - Math.sin(sw.a) * 52} x2={ex} y2={ey} stroke="#6A4A2A" strokeWidth={16} strokeLinecap="round" />
          <line x1={hx - Math.cos(sw.a) * 60} y1={hy - Math.sin(sw.a) * 52} x2={ex} y2={ey} stroke={INK} strokeWidth={22} strokeLinecap="round" opacity={0.35} />
          <g transform={`translate(${ex} ${ey}) rotate(${(sw.a * 180) / Math.PI + 90})`}>
            <path d="M -14 -10 L 46 -34 Q 62 0 46 34 L -14 10 Z" fill="#9AA0A6" stroke={INK} strokeWidth={7} strokeLinejoin="round" />
            <path d="M 40 -30 Q 54 0 40 30" stroke="#E6ECF0" strokeWidth={5} fill="none" />
          </g>
        </g>
      </g>
      {/* St. John of Damascus tells it (foreground right, waist-up); his mouth moves only during his quote */}
      <Person look={JOHN_DAMASCENE} x={950} y={2060} scale={0.92} t={t} seed={131} viseme={lip(t, T, 'damascene')} turn={-0.45} lookX={-0.65} lookY={-0.05}
        expressions={[[-1, 'serene'], [T.sunlight - 0.2, 'warm']]} poses={[[-1, 'idle'], [T.chop - 0.4, 'explain'], [T.falls + 0.3, 'idle'], [T.sunlight - 0.4, 'pointing']]} />
    </Cam>
  );
};

/* ======================= S11 the tomb: the body on the bench, the soul goes down — the divinity never leaves either ======================= */
export const S11: React.FC<ShotProps> = ({t, T}) => {
  const cj = useSetCamera('tomb_glow');
  if (!cj) return null;
  const cam = Camera3D.fromBlender(cj, 0);
  const head = cam.project([1.87, 1.45, 0.66]), feet = cam.project([1.87, 2.75, 0.66]);
  const bx = (head.x + feet.x) / 2, by = (head.y + feet.y) / 2;
  const ang = (Math.atan2(feet.y - head.y, feet.x - head.x) * 180) / Math.PI;
  const len = Math.hypot(feet.x - head.x, feet.y - head.y);
  const go = ramp(t, T.soul - 0.1, T.left + 1.1, (x) => x * x * (3 - 2 * x));      // the soul descends
  const both = ramp(t, T.divinity2 - 0.2, T.divinity2 + 0.5);
  // world below the tomb image: the way down into the dark (Hades), so the camera can follow the soul
  const W = 1 - 0.2 * ramp(t, T.left, T.divinity2 + 0.6);                      // 1.25 → 1.0: never past the picture edges
  const cy = lin(by, by + 680, ramp(t, T.left, T.divinity2 + 0.6));
  const tf = `translate(540 ${960}) scale(${1.25 * W}) translate(${-lin(Math.min(Math.max(bx, 432), 648), 540, ramp(t, T.left, T.divinity2 + 0.6))} ${-cy})`;
  const sx = lin(bx, 540, go), sy = lin(by + 60, by + 1300, go);
  return (
    <g>
      <rect x={0} y={0} width={1080} height={1920} fill="#050403" />
      <g transform={tf}>
        <BgImg src="sets/tomb_glow/bg/0001.png" />
        <Shade lights={[{x: bx, y: by, r: 520}]} dark={0.55} />
        {/* below the chamber floor: rock going down into darkness */}
        <defs><linearGradient id="s11down" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2A2018" /><stop offset="1" stopColor="#050403" /></linearGradient></defs>
        <rect x={-600} y={1915} width={2280} height={1600} fill="url(#s11down)" />
        {[[-200, 2050, 260], [900, 2150, 300], [120, 2500, 200], [1000, 2700, 240]].map(([x, y, r], i) => <path key={i} d={`M ${x - r} ${y} Q ${x} ${y - r * 0.6} ${x + r} ${y} Q ${x} ${y + r * 0.3} ${x - r} ${y} Z`} fill="#1A140F" stroke="#3A2C20" strokeWidth={4} />)}
        {/* divinity with the body: a gentle gold light that stays on it */}
        <DivineLight x={bx} y={by - 20} s={0.55} o={0.75} t={t} rays={false} />
        <g transform={`translate(${bx} ${by}) rotate(${ang}) scale(${Math.max(0.95, len / 420)})`}><WrappedBody x={0} y={0} s={1} /></g>
        {/* divinity with the soul: the same light goes down with Him */}
        {go > 0 && (
          <g>
            <DivineLight x={sx} y={sy - 300} s={0.7} o={Math.min(1, go * 3) * (0.7 + 0.4 * both)} t={t} rays={false} />
            <Person look={CHRIST} x={sx} y={sy} scale={0.62} t={t} seed={65} expression="serene" pose="idle" lookY={0.5} pitch={0.2} />
          </g>
        )}
        {/* "never left either one": one thread of gold joins the body and the soul */}
        {both > 0 && <path d={`M ${bx} ${by} L ${sx} ${sy - 300}`} stroke={GOLD_LIGHT} strokeWidth={30} opacity={0.35 * both} strokeLinecap="round" style={{mixBlendMode: 'screen'}} />}
      </g>
    </g>
  );
};

/* ======================= S12a "As the Church sings": down the nave toward the iconostasis ======================= */
export const S12a: React.FC<ShotProps> = ({t, T}) => {
  const cj = useSetCamera('church_dolly');
  if (!cj) return null;
  const f = Math.min(cj.frames.length - 1, Math.max(0, Math.round((t - T.as1) * FPS * 1.6) + 70));
  const cam = Camera3D.fromBlender(cj, f);
  const ppl = CONGREGATION.map(([x, y], i) => ({i, p: cam.placePerson([x * 1.1, y + 0.6])})).filter((q) => q.p.visible && q.p.depth > 1.2).sort((a, b) => b.p.depth - a.p.depth);
  return (
    <g>
      <foreignObject x={0} y={0} width={1080} height={1920}><Img src={staticFile(`sets/church_dolly/bg/${pad(f + 1)}.png`)} style={{width: 1080, height: 1920, display: 'block'}} /></foreignObject>
      <Dim id="s12dim" k={0.88}>{ppl.map(({i, p}) => <Person key={i} look={crowdLook(i + 1)} back x={p.x} y={p.y} scale={p.scale} t={t + i} seed={140 + i} pose="idle" />)}</Dim>
      <Incense t={t} seed="in2" />
    </g>
  );
};

/* ======================= S14b the ending: Pascha night, the same people, candles lit hand to hand ======================= */
const PASCHA: [number, number, number][] = [[-1.3, 6.4, 0.25], [0.6, 6.9, -0.2], [-0.3, 8.2, 0.1], [1.5, 8.6, -0.35], [-1.9, 8.9, 0.35], [0.4, 10.0, 0], [-1.1, 10.6, 0.2]];
export const S14b: React.FC<ShotProps> = ({t, T}) => {
  const cj = useSetCamera('church_pascha');
  if (!cj) return null;
  const cam = Camera3D.fromBlender(cj, 0);
  const lit = (i: number) => ramp(t, T.by - 0.1 + i * 0.12, T.by + i * 0.12);        // flame passed candle to candle
  const ppl = PASCHA.map(([x, y, turn], i) => ({i, turn, p: cam.placePerson([x, y])})).filter((q) => q.p.visible).sort((a, b) => b.p.depth - a.p.depth);
  const lights = ppl.map(({i, p}) => ({x: p.x + 70 * p.scale / 0.5, y: p.y - 520 * p.scale, r: 260 * p.scale / 0.5 * lit(i)}));
  return (
    <Cam t={t} keys={[{t: T.by, x: 540, y: 1100, z: 1.14}, {t: T.end, x: 540, y: 1060, z: 1.22, ease: 'sine'}]}>
      <BgImg src="sets/church_pascha/bg/0001.png" />
      <Shade lights={lights} dark={0.62} />
      {ppl.map(({i, p}) => <Glow key={`g${i}`} x={p.x + 60 * p.scale / 0.5} y={p.y - 560 * p.scale} r={300 * p.scale / 0.5} o={lit(i)} />)}
      {ppl.map(({i, turn, p}) => (
        <Person key={i} look={crowdLook(i + 1)} x={p.x} y={p.y} scale={p.scale} t={t + i} seed={140 + i} turn={turn} lookY={0.25} lookX={turn * 0.5}
          expression={lit(i) > 0.5 ? 'warm' : 'serene'} pose="carry" hold={{r: lit(i) > 0.02 ? <HeldCandle t={t} seed={i} /> : <g transform="translate(0 -8)"><rect x={-6} y={-92} width={12} height={110} rx={3} fill="#E9C77A" stroke={INK} strokeWidth={3} /></g>}} />
      ))}
    </Cam>
  );
};
