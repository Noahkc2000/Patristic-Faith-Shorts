// Coal miner — the surface shots (S14 weigh-house … S18 the coal in his hand).
import React from 'react';
import {Human, HandFrame, Pose, armTo, humanSkeleton} from '../rig/Human';
import {Cam, GRIP, combine, handheld, worldToUpper} from '../engine/commands';
import {keyed, hash01} from '../engine/presets';
import {blink as blinkAt, microIdle} from '../../utils/organicPhysics';
import {INK} from '../rig/style';
import {DAI, WEIGHER} from './miner';
import {SafetyLamp, Tram, CoalHeap} from './Props';
import {PitHead, WeighMachine} from './Sets';
import {Stamp} from './Kit';
import {at} from './timing';
import {DB} from './insert';
import {dirty, ShotOut} from './ShotsMine';

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const smooth = (x: number) => { const u = clamp(x); return u * u * (3 - 2 * u); };
const D = Math.PI / 180;
const SW = humanSkeleton(WEIGHER), SD = humanSkeleton(DAI);
const GROUND = 1180;
const Later: React.FC<{f: () => React.ReactNode}> = ({f}) => <>{f()}</>;
const hand = (c: Cam, t: number, seed: string, amp = 1): Cam => { const h = handheld(t, seed, amp); return {...c, x: c.x + h.dx / c.zoom, y: c.y + h.dy / c.zoom, rot: (c.rot ?? 0) + h.dr}; };
const idleP = (t: number, seed: string): Pose => { const i = microIdle(t, seed); return {breath: i.breath * 0.5 + 0.5, headTilt: i.headTiltDeg * 0.6}; };
const palmOf = (h: HandFrame, k = GRIP): [number, number] => [h.x + Math.cos(h.angle * D) * h.handLen * k, h.y + Math.sin(h.angle * D) * h.handLen * k];
/** a grey lump of stone (the thing that stops a tram) */
const Stone: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-30 -6 Q-26 -30 -2 -32 Q24 -30 32 -10 Q36 12 14 22 Q-14 28 -30 12Z" fill="#8E8A82" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M-14 -18 Q2 -24 18 -14" stroke="#B4B0A6" strokeWidth={4} fill="none" strokeLinecap="round" />
  </g>
);
const Lump: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-34 4 L-22 -26 L6 -34 L30 -18 L36 8 L14 26 L-20 22Z" fill="#17151A" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
    <path d="M-22 -26 L-4 -6 L6 -34 M-4 -6 L30 -18 M-4 -6 L-20 22" stroke="#2C2A32" strokeWidth={2.5} fill="none" />
    <path d="M-16 -20 L0 -28" stroke="#9AA3B8" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
    <path d="M10 -24 L26 -14" stroke="#7E879C" strokeWidth={3} strokeLinecap="round" opacity={0.7} />
  </g>
);

/* ================================ S14 — up top: the tram rolls onto the weighing machine ================================ */
const WX = 360, TRAM_STOP = 400;
export function S14(t: number): ShotOut {
  const arrive = smooth((t - 38.9) / 0.75);
  const tramX = TRAM_STOP + 700 * (1 - arrive) * (1 - arrive);
  const land = 38.9 + 0.75;
  const roll = -((tramX - TRAM_STOP) / 48) / D;
  // the beam kicks up when the full tram lands, then the weigher slides the poise out until it floats level
  const poise = keyed(t, [[at('weighed') - 0.3, 0.12], [at('cart', 1) + 0.2, 0.62, 'push'], [42, 0.64]]);
  const beam = t < land ? 0 : -14 * clamp(1 - poise / 0.62) + 2 * Math.exp(-(t - land) * 3) * Math.sin((t - land) * 14);
  const X = 150;
  const beamPivot: [number, number] = [WX - 110, GROUND - 500];
  const poiseW: [number, number] = [beamPivot[0] + Math.cos(beam * D) * poise * 330, beamPivot[1] + Math.sin(beam * D) * poise * 330 - 4];
  const tgt = worldToUpper(WEIGHER, {}, [0, poiseW[1] - GROUND, poiseW[0] - X]);
  const pose: Pose = {...idleP(t, 'w14'), armR: armTo(WEIGHER, 'r', [-SW.sw * 0.2, tgt[1], tgt[2] * 0.97], -0.2, GRIP), handR: 'pinch', headNod: 8, headTurn: 6,
    armL: {out: 0.06, down: 0.9, fwd: 0.1}, handL: 'relaxed'};
  const node = (
    <g>
      <PitHead t={t} wheel={t * 120} />
      <WeighMachine x={WX} y={GROUND} beam={beam} poise={poise} />
      <Tram x={tramX} y={GROUND - 6} s={1} chalk="37" heap={1} seed="t37" grey={0.12} roll={roll} />
      <Human look={WEIGHER} id="w14" x={X} y={GROUND + 4} scale={1} theta={88} pose={pose} expr="thinking" blink={blinkAt(t, 'w14')} />
      {/* a ledger on the weigh-house sill */}
      <rect x={-20} y={GROUND - 300} width={120} height={18} fill="#6B4A2E" stroke={INK} strokeWidth={2.6} />
    </g>
  );
  // the vertical whip up from the pit lands here: the camera arrives from below and settles on the beam
  const rise = 1 - smooth((t - 38.9) / 0.32);
  return {cam: hand({x: 520, y: 960 + 900 * rise * rise, zoom: keyed(t, [[38.9, 1.22], [41.1, 1.3, 'dollyTension']])}, t, 'c14', 0.8), node, blur: rise > 0.05 ? 30 * rise : 0};
}

/* ======================== S15 — "Too much stone in it?" the weigher's hand lifts a grey stone out ======================== */
export function S15(t: number): ShotOut {
  const TX = 260, X = 560;
  const lift = keyed(t, [[41.1, 0], [at('stone') - 0.32, 0], [at('stone') + 0.05, 1, 'heavyLift'], [42.5, 1]]);
  const reach = keyed(t, [[41.1, 0.3], [41.38, 1, 'push'], [42.5, 1]]);
  const heapTop: [number, number] = [TX + 300, GROUND - 6 - 290 - 46];
  const up: [number, number] = [X - 70, GROUND - 520];
  const p: [number, number] = [heapTop[0] + (up[0] - heapTop[0]) * lift, heapTop[1] + (up[1] - heapTop[1]) * lift - 60 * (1 - reach)];
  const pose0: Pose = {...idleP(t, 'w15'), lean: 18 * (1 - lift), headNod: 22 - 16 * lift};
  const tg = worldToUpper(WEIGHER, pose0, [p[0] - X, p[1] - GROUND, 140]);
  const pose: Pose = {...pose0, armR: armTo(WEIGHER, 'r', tg, -0.5, GRIP), handR: lift > 0.02 || reach > 0.9 ? 'grip' : 'open', armL: {out: 0.08, down: 0.85, fwd: 0.2}};
  const node = (
    <g>
      <PitHead t={t} wheel={t * 120} />
      <Human look={WEIGHER} id="w15" x={X} y={GROUND} scale={1} theta={-8} pose={pose} expr={lift > 0.6 ? 'smug' : 'thinking'} blink={blinkAt(t, 'w15')} lookX={-0.4} lookY={0.5 - 0.6 * lift}
        hold={{rOver: (h) => { const [x, y] = palmOf(h, 0.5); return <Stone x={x} y={y} s={0.8} />; }}} />
      <Tram x={TX} y={GROUND - 6} s={1} chalk="37" heap={1} seed="t37" grey={0.12} />
    </g>
  );
  return {cam: hand({x: 520, y: 770, zoom: keyed(t, [[41.1, 2.0], [at('stone') + 0.05, 2.0], [at('stone') + 0.3, 2.25, 'punch'], [42.4, 2.28]])}, t, 'c15', 0.6), node};
}

/* =========================== S16 — the chalk line through "37": the whole tram didn't count =========================== */
export const T_STRIKE0 = 42.86, T_STRIKE1 = 43.36;
export function S16(t: number): ShotOut {
  const TX = 260, X = 700;
  const k = smooth((t - T_STRIKE0) / (T_STRIKE1 - T_STRIKE0));
  const c0: [number, number] = [TX + 135 - 70, GROUND - 6 - 151 + 26], c1: [number, number] = [TX + 135 + 80, GROUND - 6 - 151 - 30];
  const pre = keyed(t, [[42.4, 0], [T_STRIKE0 - 0.05, 1, 'push']]);
  const tip: [number, number] = t < T_STRIKE0 ? [c0[0] + 120 * (1 - pre), c0[1] - 140 * (1 - pre)] : [c0[0] + (c1[0] - c0[0]) * k, c0[1] + (c1[1] - c0[1]) * k];
  const tg = worldToUpper(WEIGHER, {}, [tip[0] - X, tip[1] - GROUND - 50, 150]);
  const pose: Pose = {...idleP(t, 'w16'), armR: armTo(WEIGHER, 'r', tg, -0.4, 0.75), handR: 'pinch', armL: {out: 0.06, down: 0.88, fwd: 0.15}, headNod: 14};
  const node = (
    <g>
      <PitHead t={t} wheel={t * 120} />
<Tram x={TX} y={GROUND - 6} s={1} chalk="37" heap={1} seed="t37" grey={0.12} strike={t < T_STRIKE0 ? 0 : k} />
      <Human look={WEIGHER} id="w16" x={X} y={GROUND + 50} scale={1} theta={-14} pose={pose} expr="smug" blink={blinkAt(t, 'w16')} lookX={-0.5} lookY={0.5}
        hold={{rOver: (h) => { const [x, y] = palmOf(h, 0.72); return <rect x={x - 7} y={y - 18} width={14} height={36} rx={5} fill="#F2F0EA" stroke={INK} strokeWidth={2} transform={`rotate(${h.angle + 90} ${x} ${y})`} />; }}} />
            {/* chalk dust off the stroke */}
      {t > T_STRIKE0 && t < T_STRIKE1 + 0.8 && Array.from({length: 8}, (_, i) => { const ti = T_STRIKE0 + (i / 8) * (T_STRIKE1 - T_STRIKE0); const tau = t - ti; if (tau < 0) return null;
        const px = c0[0] + (c1[0] - c0[0]) * (i / 8), py = c0[1] + (c1[1] - c0[1]) * (i / 8);
        return <circle key={i} cx={px + 10 * hash01('cd', i)} cy={py + 60 * tau * tau * 4} r={3} fill="#F2F0EA" opacity={Math.max(0, 0.8 - tau)} />; })}
      
    </g>
  );
  return {cam: hand({x: TX + 170, y: GROUND - 200, zoom: keyed(t, [[42.4, 2.3], [43.4, 2.45, 'dollyTension'], [44.2, 2.5]])}, t, 'c16', 0.5), node};
}

/* ============================ S17 — dusk at the pit-head: "Because he wasn't paid for hours in the dark" ============================ */
export function S17(t: number): ShotOut {
  const X = 560, Y = 1790, SC = 1.75;
  const L = dirty(1, 1);
  const pose: Pose = {...idleP(t, 'd17'), lean: 6, shrug: -0.15, headNod: 4 + 4 * smooth((t - 45.0) / 0.6), armL: {out: 0.04, down: 0.92, fwd: 0.1}, handL: 'grip',
    armR: {out: 0.07, down: 0.9, fwd: 0.06}, handR: 'relaxed', breath: 0.5 + 0.5 * Math.sin(t * 1.6)};
  const hr: {l?: HandFrame} = {};
  const node = (
    <g>
      <PitHead t={t} dusk={1} wheel={t * 40} />
      {/* a few other men walking home up the hill, small and far */}
      {[0, 1, 2].map((i) => { const x = 980 - (t - 44) * 22 - i * 120; return <g key={i} transform={`translate(${x} ${1160 - i * 6}) scale(0.32)`}><Human look={dirty(1, 1)} id={`far${i}`} x={0} y={0} scale={1} theta={-90} pose={{}} shadow={false} /></g>; })}
      <Human look={L} id="d17" x={X} y={Y} scale={SC} theta={-10} pose={pose} expr="tired" blink={blinkAt(t, 'd17', {min: 3.5, max: 5})} lookX={0.02} lookY={0}
        hold={{lOver: (h) => { const [x, y] = palmOf(h); return <SafetyLamp x={x} y={y - 6} t={t} flame={0} />; }}} onHands={(h) => { hr.l = h.l; }} />
      <Later f={() => null} />
    </g>
  );
  return {cam: {x: X, y: Y - 860 * SC / 1.75 + 80, zoom: keyed(t, [[44.15 - DB, 1.0], [47.05, 1.22, 'dollyTension']])}, node};
}

/* ======================== S18 — "He was paid for the coal": his black palm, one lump of coal ======================== */
export function S18(t: number): ShotOut {
  const X = 540, Y = 3100, SC = 3.6;
  const L = dirty(1, 1);
  const rise = keyed(t, [[47.05, 0], [47.6, 1, 'heavyLift']]);
  const pose: Pose = {...idleP(t, 'd18'), armR: armTo(DAI, 'r', [-SD.sw * 0.22, SD.shoulderY + (0.62 - 0.2 * rise) * SD.armLen, (0.45 + 0.2 * rise) * SD.armLen], -1.4), handR: 'palmUp',
    armL: {out: 0.05, down: 0.9, fwd: 0.1}, headNod: 18};
  const node = (
    <g>
      <PitHead t={t} dusk={1} wheel={t * 40} />
      <Human look={L} id="d18" x={X} y={Y} scale={SC} theta={-6} pose={pose} expr="tired" blink={blinkAt(t, 'd18')} lookY={0.7}
        hold={{rOver: (h) => { const x = h.x + Math.cos(h.angle * D) * h.handLen * 0.55, y = h.y + Math.sin(h.angle * D) * h.handLen * 0.55 - h.handLen * 0.22; return <Lump x={x} y={y} s={0.55} />; }}} />
    </g>
  );
  void CoalHeap;
  return {cam: {x: 470, y: 1080, zoom: keyed(t, [[47.05, 1.0], [at('coal', 4) - 0.05, 1.04], [at('coal', 4) + 0.2, 1.16, 'punch'], [49.3, 1.18]])}, node};
}
export {combine};
