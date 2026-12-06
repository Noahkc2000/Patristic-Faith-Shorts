/* STICKMAN VIDEOS — pipeline sample (8 s): 2D "Doodle Folk" character inside a Blender-rendered 3D kitchen.
   Shot 1: wide kitchen, slow push-in, Walt presents "this table", proud on "fifty years".
   Shot 2: table angle, Walt seated BEHIND the table (body → table foreground plate → phone → arms), the phone lights up and
   buzzes on "rings", punch-in + startle, he looks up into camera on "ten". One-word captions keyed to the STT timings. */
import React from 'react';
import {AbsoluteFill, Audio, Img, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Stick, stickMetrics, type Pt} from './Stick';
import {WALT} from './cast';
import {StickCaptions, type Word} from './StickCaptions';
import words from '../data/stick_sample_words.json';
import camsJson from '../data/stick_kitchen_cams.json';

type Anchor = {x: number; y: number; pxPerM?: number};
const CAMS = camsJson as unknown as Record<string, Record<string, Anchor>>;
const W = words as Word[];
const at = (w: string, n = 0) => W.filter((x) => x.word.toLowerCase().replace(/[^a-z0-9]/g, '') === w)[n]?.start ?? 0;

export const STICK_SAMPLE_FRAMES = Math.round((W[W.length - 1].end + 0.45) * 30);
const CUT = at('and') - 0.08;

// ── camera: keyed zoom/centre with easing (never linear), plus shake ──
type CamKey = {t: number; z: number; x: number; y: number; ease?: 'sine' | 'expo'};
const easeF = {sine: (k: number) => 0.5 - Math.cos(Math.PI * k) / 2, expo: (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * k))};
function camAt(keys: CamKey[], t: number) {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1].t <= t) i++;
  const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)];
  if (a === b || t <= a.t) return a;
  const k = easeF[b.ease ?? 'sine'](Math.min(1, (t - a.t) / (b.t - a.t)));
  return {t, z: a.z + (b.z - a.z) * k, x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k};
}
const Cam: React.FC<{c: {z: number; x: number; y: number}; shake?: Pt; children: React.ReactNode}> = ({c, shake = [0, 0], children}) => {
  const z = Math.max(1, c.z);
  const cx = Math.min(1080 - 540 / z, Math.max(540 / z, c.x)), cy = Math.min(1920 - 960 / z, Math.max(960 / z, c.y));
  return (
    <AbsoluteFill style={{transform: `translate(${540 + shake[0]}px, ${960 + shake[1]}px) scale(${z}) translate(${-cx}px, ${-cy}px)`, transformOrigin: '0 0'}}>
      {children}
    </AbsoluteFill>
  );
};
const Plate: React.FC<{src: string}> = ({src}) => <Img src={staticFile(src)} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920}} />;

const UNITS_TALL = -stickMetrics(WALT).top; // rig units from feet to the top of the head
const WALT_M = 1.45; // cartoon height in metres inside the set
const scaleAt = (a: Anchor) => (WALT_M * (a.pxPerM ?? 400)) / UNITS_TALL;
const LIGHT = {color: '#FFE7CF', amount: 0.22}; // warm room light on the character (brightness/hue stays near-neutral)

// ── phone in a little wooden stand, facing camera (screen text = the genre's favourite storytelling prop) ──
const Phone: React.FC<{x: number; y: number; s: number; t: number; on: number}> = ({x, y, s, t, on}) => {
  const ringing = on > 0;
  const buzz = ringing ? Math.sin(t * 2 * Math.PI * 28) * 2.2 * (Math.sin(t * 2 * Math.PI * 1.6) > 0 ? 1 : 0.15) : 0;
  const pulse = (t * 1.4) % 1;
  return (
    <g transform={`translate(${x + buzz} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={70} ry={10} fill="#3A2012" opacity={0.28} />
      <path d="M -62 0 L -54 -26 L 54 -26 L 62 0 Z" fill="#B0763F" stroke="#2A1F2E" strokeWidth={5} strokeLinejoin="round" />
      <g transform="rotate(-4)">
        <rect x={-46} y={-190} width={92} height={176} rx={16} fill="#1E1B22" stroke="#2A1F2E" strokeWidth={5} />
        <rect x={-39} y={-182} width={78} height={160} rx={11} fill={ringing ? '#1D2B4A' : '#0F0E13'} />
        {ringing && (
          <g>
            <text x={0} y={-160} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={12} fill="#B8C6E6">INCOMING</text>
            <text x={0} y={-142} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={17} fill="#FFFFFF">UNKNOWN</text>
            {[0, 1].map((k) => {
              const q = (pulse + k * 0.5) % 1;
              return <circle key={k} cx={0} cy={-98} r={16 + q * 22} fill="none" stroke="#9FD8F5" strokeWidth={3} opacity={1 - q} />;
            })}
            <circle cx={0} cy={-98} r={17} fill="#3C4C70" stroke="#FFFFFF" strokeWidth={2.5} />
            <text x={0} y={-91} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={20} fill="#FFFFFF">?</text>
            <circle cx={-18} cy={-44} r={10} fill="#E0483E" />
            <circle cx={18} cy={-44} r={10} fill="#3DBA6A" />
          </g>
        )}
      </g>
      {ringing && [-1, 1].map((sg) => <path key={sg} d={`M ${sg * 58} -150 q ${sg * 10} 12 0 24 M ${sg * 68} -158 q ${sg * 14} 20 0 40`} stroke="#2A1F2E" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.75} />)}
    </g>
  );
};

const ShotWide: React.FC<{t: number}> = ({t}) => {
  const A = CAMS.wide;
  const a = A.front;
  const s = scaleAt(a);
  const head: Pt = [a.x, a.y + stickMetrics(WALT).headY * s];
  const c = camAt([{t: 0, z: 1.22, x: head[0] - 30, y: head[1] + 300}, {t: CUT, z: 1.36, x: head[0] - 60, y: head[1] + 260, ease: 'sine'}], t);
  return (
    <Cam c={c}>
      <Plate src="stickman/kitchen_wide.jpg" />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <Stick look={WALT} x={a.x} y={a.y} scale={s} t={t} seed={4} light={LIGHT}
          expressions={[[0, 'happy'], [at('50') - 0.05, 'proud']]}
          poses={[[0, 'idle'], [at('this') - 0.1, 'presentL'], [at('every') + 0.25, 'relaxed'], [at('50') - 0.12, 'hips']]}
          lookX={t > at('this') - 0.2 && t < at('every') + 0.3 ? -0.9 : 0.05} lookY={t > at('this') - 0.2 && t < at('every') + 0.3 ? 0.35 : 0}
          turn={t > at('this') - 0.15 && t < at('every') + 0.35 ? -0.35 : 0} />
      </svg>
    </Cam>
  );
};

const ShotTable: React.FC<{t: number}> = ({t}) => {
  const A = CAMS.table;
  const fl = A.chairB;
  const s = scaleAt(fl);
  const unitsPerM = UNITS_TALL / WALT_M;
  const sitUnits = 0.56 * unitsPerM; // a cushion-high seat: the table top meets the belly, not the chest
  // table-top surface in Walt's body coordinates (hands rest ON it, between front and back edges)
  const toBody = (p: Anchor): Pt => [(p.x - fl.x) / s, (p.y - fl.y) / s];
  const fL = toBody(A.tableFrontL), fR = toBody(A.tableFrontR), bL = toBody(A.tableBackL), bR = toBody(A.tableBackR);
  const surfY = (bx: number, k: number) => {
    const u = (bx - fL[0]) / (fR[0] - fL[0]);
    const front = fL[1] + (fR[1] - fL[1]) * u;
    const ub = (bx - bL[0]) / (bR[0] - bL[0]);
    const back = bL[1] + (bR[1] - bL[1]) * ub;
    return front + (back - front) * k;
  };
  const ring = at('rings') - 0.25;
  const startle = t > ring + 0.18 ? Math.exp(-(t - ring - 0.18) * 7) * Math.sin((t - ring - 0.18) * 30) : 0;
  // Hands rest in his LAP behind the table (arms hang straight down, hidden by the table top). Rubber-hose arms
  // reaching a table top at chest height bow out into chicken wings / "( )" shapes — never do that.
  const lift = t > ring + 0.15 ? 26 * Math.exp(-(t - ring - 0.15) * 4) : 0;
  const hands = {l: [-60, -sitUnits + 8 - lift] as Pt, r: [60, -sitUnits + 8 - lift] as Pt};
  const phoneB: Pt = [262, surfY(262, 0.4)];
  const phoneX = fl.x + phoneB[0] * s, phoneY = fl.y + phoneB[1] * s;
  const headY = fl.y + (stickMetrics(WALT).headY - (sitUnits - 176 * 0.97)) * s;
  const tl = t - CUT;
  const c = camAt([
    {t: 0, z: 1.04, x: 600, y: 1240},
    {t: ring - CUT, z: 1.08, x: 610, y: 1250, ease: 'sine'},
    {t: ring - CUT + 0.27, z: 1.32, x: (phoneX + fl.x) / 2 + 10, y: (headY + phoneY) / 2 + 20, ease: 'expo'},
    {t: 9, z: 1.36, x: (phoneX + fl.x) / 2 + 10, y: (headY + phoneY) / 2 + 10, ease: 'sine'},
  ], tl);
  const sh = t > ring ? Math.exp(-(t - ring) * 9) : 0;
  const shake: Pt = [Math.sin(t * 91) * 9 * sh, Math.cos(t * 77) * 7 * sh];
  const common = {look: WALT, x: fl.x, y: fl.y, scale: s, t, seed: 4, light: LIGHT, sit: sitUnits, hands, handShape: {l: 'fist' as const, r: 'fist' as const},
    expressions: [[0, 'neutral'], [ring + 0.2, 'shocked'], [at('time') - 0.1, 'curious']] as [number, 'neutral' | 'shocked' | 'curious'][],
    lookX: t < ring + 0.1 ? 0.15 : t < at('in') - 0.05 ? 0.85 : 0, lookY: t < ring + 0.1 ? 0.2 : t < at('in') - 0.05 ? 0.75 : 0,
    turn: t > ring + 0.1 && t < at('in') ? 0.25 : 0, bounce: startle, shadow: false};
  return (
    <Cam c={c} shake={shake}>
      <Plate src="stickman/kitchen_table.jpg" />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <Stick {...common} id="waltT" />
      </svg>
      <Plate src="stickman/kitchen_table_fg.png" />
      <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
        <Phone x={phoneX} y={phoneY} s={s * 1.15} t={t} on={t >= ring ? 1 : 0} />
      </svg>
    </Cam>
  );
};

export const StickSample: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / 30;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {t < CUT ? <ShotWide t={t} /> : <ShotTable t={t} />}
      <StickCaptions words={W} keys={['50', 'rings']} />
      <Audio src={staticFile('stickman/sample_voice.mp3')} />
      <Sequence from={0}>
        <Audio src={staticFile('stickman/sample_fx.wav')} />
      </Sequence>
    </AbsoluteFill>
  );
};
