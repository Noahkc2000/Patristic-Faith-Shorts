// JOBS CHANNEL — "Paid for the coal" (a South Wales coal miner, 1890). 1080×1920, 30 fps, the owner's Marcus voice.
// Every shot is keyed to a spoken word (timing.ts). Shot list: jobs_channel/coal_miner/shotlist.md.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {LoopWhip} from '../../engine/LoopBack';
import {camTransform} from '../engine/commands';
import {Captions, HookHead, Stamp, Callout, HourCounter} from './Kit';
import {at} from './timing';
import words2 from '../../data/coal_miner_words_v2.json';
import {CA, DA, CB, DB, oldT} from './insert';
import {S2c, PayLabels} from './ShotsPay';
import type {Word} from './timing';
const WORDS = words2 as Word[];   // v2 voice: the two pay lines added
import {S1, S1b, S2a, S2b, S3, S4, S5, S6, S7, S8, S9, S10a, S10b, S11, S12a, S12b, S13, ShotOut, kneelFlame} from './ShotsMine';
import {S14, S15, S16, S17, S18} from './ShotsSurface';

export const COAL_FPS = 30;
export const COAL_FRAMES = Math.ceil((WORDS[WORDS.length - 1].end + 0.66) * COAL_FPS);   // payoff word + a short tail, then the loop whip

type Shot = {t0: number; f: (t: number) => ShotOut};
/** cut list (seconds) — each cut sits on a word (or the breath just before it) */
export const SHOTS: Shot[] = [
  {t0: 0, f: S1},
  {t0: 2.05, f: S1b},
  {t0: 2.9, f: S2a},
  {t0: 4.45, f: S2b},
  {t0: 6.3, f: S3},
  {t0: 9.25, f: S4},
  {t0: 11.3, f: S5},
  {t0: 14.8, f: S6},
  {t0: 16.2, f: S7},
  {t0: 18.75, f: S8},
  {t0: 21.1, f: S9},
  {t0: 24.4, f: S10a},
  {t0: 25.6, f: S10b},
  {t0: 27.15, f: S11},
  {t0: 30.25, f: S12a},
  {t0: 32.55, f: S12b},
  {t0: 34.45, f: (t) => S13(t, 'a')},
  {t0: 36.8, f: (t) => S13(t, 'b')},
  {t0: 37.8, f: (t) => S13(t, 'c')},
  {t0: 38.9, f: S14},
  {t0: 41.1, f: S15},
  {t0: 42.4, f: S16},
  {t0: 44.15, f: S17},
  {t0: 47.05, f: S18},
];
const shotAt = (t: number) => { let s = SHOTS[0]; for (const x of SHOTS) if (t >= x.t0) s = x; return s; };

const KEYS = ['HOUR', 'WEIGHT', 'NOTHING', 'DARK', 'LOW', 'PICK', 'LAMP', 'BLUE', 'GAS', 'SPARK', 'EXPLODE', 'FLAME', 'CART', 'RAILS', 'LUNGS', 'STONE', 'COUNT', 'HOURS', 'COAL'];
const SWOOSH = ['GAS', 'COAL'];
const HOOK_END = 2.05;
const captionsOff = (t: number) => t < HOOK_END || (t >= 2.9 && t < 4.84);

/** one frame of the whole video at time t (also used for the loop's first frame) */
export const CoalFrame: React.FC<{t: number; frame: number}> = ({t: T, frame}) => {
  // T = video time; t = the original shot time (the two inserted lines get their own pictures)
  const inA = T >= CA && T < CA + DA, inB = T >= CB + DA && T < CB + DA + DB;
  const t = inB ? CB - (CB + DA + DB - T) : oldT(T);
  const s = shotAt(inB ? CB : t);
  const o0 = inA ? S2c(T - CA) : inB ? S17(t) : s.f(t);
  // insert B is its own close-up on his tired face (a slow push), then the cut back wide on "Because"
  const o = inB ? {...o0, cam: {x: 560, y: 800, zoom: 1.75 + 0.12 * Math.min(1, (T - CB - DA) / DB)}} : o0;
  // a vertical whip at the end of the pit shots carries us up to the surface (S13c → S14)
  let cam = o.cam, blur = o.blur ?? 0;
  if (!inA && s.t0 === 37.8 && t > 38.9 - 0.16) { const u = (t - (38.9 - 0.16)) / 0.16; cam = {...cam, y: cam.y - 900 * u * u}; blur = 30 * u; }
  const v = blur > 0.5;
  // the "BLUE TIP = GAS" arrow points at the flame (screen space)
  let call: React.ReactNode = null;
  if (!inA && s.f === S9) {
    const f = kneelFlame(t, 2.0, 430, 62);
    const sx = 540 + (f[0] - cam.x) * cam.zoom, sy = 960 + (f[1] - cam.y) * cam.zoom;
    call = <Callout t={t} at={at('gas')} x={560} y={560} tx={sx + 20} ty={sy - 120} text="BLUE TIP = GAS" />;
  }
  return (
    <AbsoluteFill style={{backgroundColor: '#050407'}}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
        <defs><filter id="vwhip" x="0" y="-20%" width="100%" height="140%"><feGaussianBlur stdDeviation={`0 ${blur}`} /></filter></defs>
        <g filter={v ? 'url(#vwhip)' : undefined}>
          <g transform={camTransform(cam)}>{o.node}</g>
        </g>
        {/* screen-space text */}
        {T < HOOK_END && <HookHead lines={['ALL DAY IN THE DARK.', 'NOT ONE HOUR PAID.']} frame={frame} />}
        <Stamp t={T} at={2.98} until={4.84} x={540} y={330} text="SOUTH WALES" sub="1890" size={84} />
        {call}
        {inA && <PayLabels u={T - CA} />}
        {inB && <Stamp t={T} at={50.45 - 0.02} x={540} y={420} text="DAY'S PAY: 0" color="#E0573A" size={84} rot={-6} />}
        {!inA && s.f === S16 && <Stamp t={t} at={at('count') - 0.02} x={540} y={560} text="STOPPED" color="#E0573A" size={92} rot={-8} />}
        {!inA && <HourCounter t={t} t0={27.5} t1={30.05} from={1} to={10} x={830} y={300} />}
        <Captions t={T} words={WORDS} keys={KEYS} swoosh={SWOOSH} off={captionsOff} />
      </svg>
    </AbsoluteFill>
  );
};

export const CoalMinerVideo: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / COAL_FPS;
  return (
    <AbsoluteFill style={{backgroundColor: '#050407'}}>
      <LoopWhip firstFrame={<CoalFrame t={0} frame={0} />}>
        <CoalFrame t={t} frame={frame} />
      </LoopWhip>
      <Audio src={staticFile('jobs/coal_miner/voice_v2.wav')} />
    </AbsoluteFill>
  );
};
