// Plays the Blender frame sequences on the timeline: layouts (full / telemetry / split / pip), transitions
// (cut, whip-pan with horizontal motion blur, white flash, smash to black), the loop whip back into frame 1,
// a damped post-shake, and every HUD element positioned on the 3D points the shot tracked.
import React from 'react';
import {AbsoluteFill, Img, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {CAPTION_FONT} from './fonts';
import {Callout, Countdown, Gauge, Readouts} from './Hud';
import {clamp01, inCubic, outCubic, shakeAt} from './motion';
import type {Build, Shot} from './types';

export const WHIP = 8;               // frames (house: 8–10)
type Rect = {x: number; y: number; w: number; h: number; px: number; py: number};   // px/py = object-position (0..1)

const pad = (n: number) => String(n).padStart(4, '0');
export const frameSrc = (dir: string, n: number) => staticFile(`${dir}/f_${pad(n)}.jpg`);

/** the render frame a shot shows at timeline frame f */
export const renderFrame = (s: Shot, f: number) => Math.max(s.in, Math.min(s.out, s.in + Math.floor((f - s.start) * s.speed)));

export const layoutRects = (s: Shot, W: number, H: number): {main: Rect; second?: Rect} => {
  switch (s.layout) {
    case 'telemetry': return {main: {x: 0, y: 0, w: W, h: H * 0.62, px: 0.5, py: 0.4}};
    case 'split': return {main: {x: 0, y: 0, w: W / 2, h: H, px: 0.5, py: 0.5}, second: {x: W / 2, y: 0, w: W / 2, h: H, px: 0.5, py: 0.5}};
    case 'pip': return {main: {x: 0, y: 0, w: W, h: H, px: 0.5, py: 0.5}, second: {x: W * 0.55, y: H * 0.075, w: W * 0.36, h: H * 0.24, px: 0.5, py: 0.45}};
    default: return {main: {x: 0, y: 0, w: W, h: H, px: 0.5, py: 0.5}};
  }
};

/** map a tracked point (0..1 of the rendered 9:16 frame) into pixels inside a cover-fitted rect */
export const mapPoint = (r: Rect, x: number, y: number, srcW = 1080, srcH = 1920): [number, number] => {
  const sc = Math.max(r.w / srcW, r.h / srcH);
  const dw = srcW * sc;
  const dh = srcH * sc;
  return [r.x + (r.w - dw) * r.px + x * dw, r.y + (r.h - dh) * r.py + y * dh];
};

const Pic: React.FC<{src: string; r: Rect; radius?: number; border?: boolean}> = ({src, r, radius = 0, border}) => (
  <div style={{position: 'absolute', left: r.x, top: r.y, width: r.w, height: r.h, overflow: 'hidden', borderRadius: radius,
    boxShadow: border ? '0 10px 40px rgba(0,0,0,0.55)' : undefined, outline: border ? '6px solid #fff' : undefined}}>
    <Img src={src} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${r.px * 100}% ${r.py * 100}%`}} />
  </div>
);

const PanelLabel: React.FC<{text: string; x: number; y: number; w: number}> = ({text, x, y, w}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: 'center', fontFamily: CAPTION_FONT, fontWeight: 900,
    fontSize: 52, color: '#fff', WebkitTextStroke: '9px #000', paintOrder: 'stroke fill', textTransform: 'uppercase'}}>{text}</div>
);

/** one shot's picture (all panels) at timeline frame f — no HUD */
const ShotPicture: React.FC<{s: Shot; f: number; W: number; H: number}> = ({s, f, W, H}) => {
  const R = layoutRects(s, W, H);
  const n = renderFrame(s, f);
  const secondN = s.second ? 1 + (Math.max(0, f - s.start) % Math.max(1, s.second.frames)) : 0;
  return (
    <>
      {s.layout === 'telemetry' && (
        <div style={{position: 'absolute', left: 0, top: H * 0.62, width: W, height: H * 0.38, background: '#0E1116',
          backgroundImage: 'linear-gradient(rgba(56,189,248,0.08) 2px, transparent 2px), linear-gradient(90deg, rgba(56,189,248,0.08) 2px, transparent 2px)',
          backgroundSize: '60px 60px', borderTop: '6px solid #000'}} />
      )}
      <Pic src={frameSrc(s.dir, n)} r={R.main} />
      {s.second && R.second && <Pic src={frameSrc(s.second.dir, secondN)} r={R.second} radius={s.layout === 'pip' ? 26 : 0} border={s.layout === 'pip'} />}
      {s.layout === 'split' && <div style={{position: 'absolute', left: W / 2 - 5, top: 0, width: 10, height: H, background: '#fff', boxShadow: '0 0 0 4px #000'}} />}
    </>
  );
};

/** HUD for one shot at timeline frame f */
const ShotHud: React.FC<{s: Shot; f: number; W: number; H: number; fps: number; accent: string}> = ({s, f, W, H, fps, accent}) => {
  const R = layoutRects(s, W, H);
  const n = renderFrame(s, f);
  const t = (f - s.start) / fps;
  const local = f - s.start;
  const band = s.layout === 'telemetry';
  return (
    <>
      {s.layout === 'split' && <PanelLabel text={s.shot.replace(/_/g, ' ')} x={0} y={H * 0.08} w={W / 2} />}
      {s.layout === 'split' && s.second?.label && <PanelLabel text={s.second.label} x={W / 2} y={H * 0.08} w={W / 2} />}
      {s.callouts.map((c, i) => {
        const at = Math.round((c.at ?? 0.3) * fps);
        const len = Math.round((c.dur ?? 1.6) * fps);
        let xy: [number, number] | null = c.xy ?? null;
        if (c.point && s.track?.points[c.point]) {
          const arr = s.track.points[c.point];
          const p = arr[Math.max(0, Math.min(arr.length - 1, n - s.track.start))];
          xy = p && p[2] ? [p[0], p[1]] : null;
        }
        if (!xy) return null;
        return <Callout key={i} c={c} f={local - at} len={len} p={mapPoint(R.main, xy[0], xy[1])} W={W} H={H} accent={accent} />;
      })}
      {s.gauges.map((g, i) => {
        const pos = g.pos ?? (band ? [0.17 + 0.3 * i, 0.675] : [0.2 + 0.32 * i, 0.15]);
        return <Gauge key={i} g={g} t={t} f={local} cx={pos[0] * W} cy={pos[1] * H} r={g.r ?? (band ? 70 : 110)} accent={accent} />;
      })}
      {s.readouts.length > 0 && (
        <Readouts items={s.readouts} t={t} f={local} accent={accent}
          x={band ? W * (s.gauges.length ? 0.52 : 0.08) : W * 0.05} y={band ? H * 0.635 : H * 0.07} w={band ? W * (s.gauges.length ? 0.42 : 0.84) : W * 0.55} />
      )}
      {s.countdown && <Countdown c={s.countdown} t={t} fps={fps} W={W} H={H} />}
    </>
  );
};

const BlurDefs: React.FC<{id: string; amount: number}> = ({id, amount}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <filter id={id} x="-20%" y="0" width="140%" height="100%">
      <feGaussianBlur stdDeviation={`${amount} 0`} edgeMode="duplicate" />
    </filter>
  </svg>
);

export const ShotStack: React.FC<{b: Build}> = ({b}) => {
  const frame = useCurrentFrame();
  const {width: W, height: H, fps, durationInFrames: D} = useVideoConfig();
  const shots = b.shots;
  if (!shots.length) return null;
  const idx = Math.max(0, shots.findIndex((s) => frame >= s.start && frame < s.end));
  const s = shots[idx];

  // ---------- transitions (whip in/out around a boundary, flash after, smash before)
  let pic: React.ReactNode = <ShotPicture s={s} f={frame} W={W} H={H} />;
  let blur = 0;
  let dx = 0;
  const whipAt = (bnd: number, dir: number) => {
    const p = (frame - (bnd - WHIP / 2) + 0.5) / WHIP;
    if (p < 0 || p > 1) return false;
    if (p < 0.5) {
      const q = inCubic(p / 0.5);
      dx = -dir * W * 0.4 * q;
      blur = 90 * q;
    } else {
      const q = 1 - outCubic((p - 0.5) / 0.5);
      dx = dir * W * 0.4 * q;
      blur = 90 * q;
    }
    return true;
  };
  const nxt = shots[idx + 1];
  if (nxt && nxt.enter === 'whip' && frame >= nxt.start - WHIP / 2) whipAt(nxt.start, idx % 2 ? -1 : 1);
  if (s.enter === 'whip' && frame < s.start + WHIP / 2) whipAt(s.start, (idx - 1) % 2 ? -1 : 1);
  // loop: the last WHIP/2 frames whip OUT; the very last WHIP/2 show shot 0 frame 1 whipping IN (seamless rewatch)
  if (b.loop === 'whip' && frame >= D - WHIP) {
    const p = (frame - (D - WHIP) + 0.5) / WHIP;
    if (p >= 0.5) pic = <ShotPicture s={shots[0]} f={shots[0].start} W={W} H={H} />;
    whipAt(D, 1);
  }
  const flash = s.enter === 'flash' ? 1 - outCubic(clamp01((frame - s.start) / 4)) : 0;
  const smash = nxt && nxt.enter === 'smash' && frame >= nxt.start - 5 ? 1 : 0;
  const [sx, sy] = shakeAt(frame, s.shake.map((x) => s.start + Math.round(x * fps)), 14, 5);
  const filterId = `whip${Math.round(blur)}`;
  const hudVisible = blur < 8 && !smash;

  return (
    <AbsoluteFill style={{backgroundColor: '#0B0D11', overflow: 'hidden'}}>
      {blur > 0.5 && <BlurDefs id={filterId} amount={blur} />}
      <AbsoluteFill style={{transform: `translate(${dx + sx}px, ${sy}px) scale(${1 + (sx || sy ? 0.02 : 0)})`,
        filter: blur > 0.5 ? `url(#${filterId}) brightness(${1 + blur / 600})` : undefined}}>
        {pic}
      </AbsoluteFill>
      {hudVisible && <ShotHud s={s} f={frame} W={W} H={H} fps={fps} accent={b.accent} />}
      {flash > 0 && <AbsoluteFill style={{backgroundColor: '#fff', opacity: flash}} />}
      {smash > 0 && <AbsoluteFill style={{backgroundColor: '#000'}} />}
    </AbsoluteFill>
  );
};
