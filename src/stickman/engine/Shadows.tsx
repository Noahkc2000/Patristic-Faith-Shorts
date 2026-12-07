/* STICKMAN VIDEOS — shadows that obey the light (owner 2026-12-07: "work on all the physics of shadows").
   Physics in physics.ts + WORLD_PHYSICS.md §Shadows. Summary of the rules these components follow:
   1. Every grounded thing has a CONTACT shadow (dark, tight, where it touches) — it fades, shrinks and blurs as the thing lifts.
   2. A hard light (sun, bare bulb, fire) also throws a CAST shadow: same silhouette, pointing AWAY from the light, length
      h / tan(elevation), soft edge growing with distance from the contact point (penumbra). Overcast → no cast shadow.
   3. A point light (lamp/candle) close by → the shadow fans out and grows as the figure nears the lamp.
   4. Shadows are a tint of the fill light (blue outdoors, violet at sunset, warm brown under lamps), never pure black,
      and every shadow in a shot points the same way (one sun). Multiple lamps → multiple fainter shadows.
   5. A shadow lies ON the surface: it bends over steps, climbs walls (the part past the wall base goes UP the wall). */
import React from 'react';
import {contactShadow, castShadowMatrix, shadowTone} from './physics';

type Tone = Parameters<typeof shadowTone>[0];

/** contact shadow at the feet — `lift` = metres above the floor (jumps, falls, floating) */
export const ContactShadow: React.FC<{x: number; y: number; width: number; lift?: number; tone?: Tone; id: string}> = ({x, y, width, lift = 0, tone = 'day', id}) => {
  const c = contactShadow(lift, width / 2);
  const s = shadowTone(tone);
  return (
    <g>
      <defs>
        <radialGradient id={`cs-${id}`}>
          <stop offset="0" stopColor={s.color} stopOpacity={Math.min(0.85, c.opacity * 1.5)} />
          <stop offset="0.55" stopColor={s.color} stopOpacity={c.opacity} />
          <stop offset="1" stopColor={s.color} stopOpacity={0} />
        </radialGradient>
      </defs>
      <ellipse cx={x} cy={y} rx={c.rx} ry={c.rx * 0.2} fill={`url(#cs-${id})`} style={{filter: `blur(${c.blur * 0.25}px)`}} />
    </g>
  );
};

/** Cast shadow of ANY drawn figure: the children are re-drawn as a flat silhouette, sheared away from the light on the ground.
    Place it BEFORE (under) the figure itself. `feet` = the ground point the figure stands on (SVG coords);
    children must be drawn with their feet at (0, 0) (Stick's convention when x = 0, y = 0).
    sunElevDeg 10–70; azimuthDeg 0 = light from screen-right, 180 = from screen-left, 90 = from behind the camera. */
export const CastShadow: React.FC<{feet: [number, number]; scale?: number; sunElevDeg: number; azimuthDeg: number; tone?: Tone; lift?: number; softness?: number; id: string; clip?: string; children: React.ReactNode}> = ({feet, scale = 1, sunElevDeg, azimuthDeg, tone = 'day', lift = 0, softness = 1, id, clip, children}) => {
  const m = castShadowMatrix((sunElevDeg * Math.PI) / 180, azimuthDeg);
  const s = shadowTone(tone);
  if (tone === 'overcast') return null; // diffuse sky → no cast shadow (contact only)
  const blur = 1.2 + softness * (2 + m.len * 1.2) + lift * 10; // penumbra grows with shadow length and with height off the ground
  return (
    <g opacity={s.opacity * (1 / (1 + lift * 0.8))} clipPath={clip ? `url(#clp-${id})` : undefined}>
      <defs>
        {clip && <clipPath id={`clp-${id}`}><path d={clip} /></clipPath>}
        <filter id={`sil-${id}`} x="-60%" y="-60%" width="220%" height="220%">
          <feColorMatrix type="matrix" values={`0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0`} result="a" />
          <feFlood floodColor={s.color} result="c" />
          <feComposite in="c" in2="a" operator="in" result="sh" />
          <feGaussianBlur in="sh" stdDeviation={blur} />
        </filter>
      </defs>
      <g transform={`translate(${feet[0] + lift * 40 * -Math.cos((azimuthDeg * Math.PI) / 180)} ${feet[1]}) matrix(${m.a} ${m.b} ${m.c} ${m.d} 0 0) scale(${scale})`} filter={`url(#sil-${id})`}>
        {children}
      </g>
    </g>
  );
};

/** soft shadow cast by something OFF-screen across the set (window frame, blinds, leaves, a doorway): ≥ 20 % of the frame,
    direction from the light. This is the "directional shadow" the depth spec asks for on every background. */
export const OffscreenShadow: React.FC<{kind: 'blinds' | 'window' | 'foliage' | 'diagonal' | 'doorway'; angleDeg?: number; t?: number; o?: number; tone?: Tone; w?: number; h?: number; seed?: number; clip?: string}> = ({kind, angleDeg = -24, t = 0, o = 1, tone = 'day', w = 1080, h = 1920, seed = 1, clip}) => {
  const s = shadowTone(tone);
  const op = s.opacity * o;
  const id = `os${kind}${seed}`;
  let body: React.ReactNode;
  if (kind === 'blinds') body = Array.from({length: 14}, (_, i) => <rect key={i} x={-400} y={i * 150 - 200} width={w + 800} height={64} />);
  else if (kind === 'window') body = <path d={`M -400 -200 H ${w + 400} V ${h + 200} H -400 Z M 180 300 H 500 V 900 H 180 Z M 540 300 H 860 V 900 H 540 Z M 180 940 H 500 V 1540 H 180 Z M 540 940 H 860 V 1540 H 540 Z`} fillRule="evenodd" />;
  else if (kind === 'doorway') body = <path d={`M -400 -200 H ${w + 400} V ${h + 200} H -400 Z M 300 200 H 760 V ${h + 200} H 300 Z`} fillRule="evenodd" />;
  else if (kind === 'diagonal') body = <path d={`M -400 -200 L ${w * 0.55} -200 L ${w * 0.15} ${h + 200} L -400 ${h + 200} Z`} />;
  else
    body = Array.from({length: 26}, (_, i) => {
      const r = (k: number) => {
        const v = Math.sin((i + 1) * 91.7 * k + seed * 17.3) * 43758.5;
        return v - Math.floor(v);
      };
      const sway = Math.sin(t * 1.3 + i) * 10; // leaves move in the breeze → their shadows move too
      return <ellipse key={i} cx={r(1) * w + sway} cy={r(2) * h * 0.7} rx={60 + r(3) * 120} ry={40 + r(4) * 80} transform={`rotate(${r(5) * 180} ${r(1) * w} ${r(2) * h * 0.7})`} />;
    });
  // a shadow can only land on a SURFACE: clip to the ground/walls (never the sky, never a window's view)
  return (
    <g opacity={op} clipPath={clip ? `url(#${id}c)` : undefined}>
      <defs>
        <filter id={id} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={kind === 'foliage' ? 18 : 10} /></filter>
        {clip && <clipPath id={`${id}c`}><path d={clip} /></clipPath>}
      </defs>
      <g fill={s.color} filter={`url(#${id})`} transform={`rotate(${angleDeg} ${w / 2} ${h / 2})`} style={{mixBlendMode: 'multiply'}}>{body}</g>
    </g>
  );
};
