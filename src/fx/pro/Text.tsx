/* PRO VFX — TEXT + GRAPHIC FX (2026-12-16). Opt-in. Research: skill references §7 (captions stay calm and readable;
   kinetic type is for the FEW words that carry the idea — "captions for comprehension, kinetic emphasis for structure").
   Word-by-word captions stay as they are (Captions.tsx). These are for title cards, verse references and key words.
   • <KineticSlam>   one key word lands: scale 1.35 → 1 with a small overshoot, a 2-frame motion blur, a 1-frame settle
                     shake, then a light sheen runs across it. HTML, absolutely positioned.
   • <SheenText>     gold lettering with a moving highlight band (Scripture references, place names, numbers)
   • <ScrollUnroll>  a parchment scroll unrolls sideways to reveal its content (Scripture cards, decrees, letters) — two
                     wooden rollers carry the edges; the content is clipped between them. SVG. */
import React from 'react';
import {clamp01, easeInOutCubic, easeOutBack, easeOutCubic, fxId, vnoise} from './core';

export const KineticSlam: React.FC<{text: string; t: number; at: number; x?: number; y?: number; size?: number; color?: string; outline?: string; font?: string; sheen?: boolean}> =
  ({text, t, at, x = 540, y = 760, size = 120, color = '#FFD93B', outline = '#111', font = 'Montserrat, sans-serif', sheen = true}) => {
  if (t < at) return null;
  const d = t - at;
  const p = clamp01(d / 0.22);
  const s = 1.35 - 0.35 * easeOutBack(p, 2.2);
  const blur = d < 2 / 30 ? 4 * (1 - d * 15) : 0;
  const shake = d < 0.12 && d > 0.05 ? 3 * vnoise(t * 60, 'slam') : 0;
  const sw = clamp01((d - 0.25) / 0.5);
  const band = -30 + 160 * easeInOutCubic(sw);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: y - size * 0.7, textAlign: 'center', transform: `translate(${shake}px, 0) scale(${s})`, transformOrigin: `${x}px ${size * 0.6}px`,
      filter: blur > 0 ? `blur(${blur.toFixed(2)}px)` : undefined, pointerEvents: 'none'}}>
      <span style={{fontFamily: font, fontWeight: 800, fontSize: size, letterSpacing: 1, color, WebkitTextStroke: `${Math.round(size * 0.1)}px ${outline}`, paintOrder: 'stroke fill',
        textShadow: '0 6px 0 rgba(0,0,0,0.35)', position: 'relative', display: 'inline-block'}}>
        {text}
        {/* the sheen is a SEPARATE layer on top (only the bright band, transparent elsewhere) — clipping the base text's own
            fill would let its outline and shadow show through and turn the word muddy */}
        {sheen && sw > 0 && sw < 1 && (
          <span aria-hidden style={{position: 'absolute', left: 0, top: 0, WebkitTextStroke: '0px transparent', textShadow: 'none',
            backgroundImage: `linear-gradient(100deg, transparent ${band - 16}%, rgba(255,251,234,0.95) ${band}%, transparent ${band + 16}%)`,
            WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent'}}>{text}</span>
        )}
      </span>
    </div>
  );
};

/** SVG gold text with a highlight band sweeping across it every `period` seconds (or once, starting at `at`) */
export const SheenText: React.FC<{t: number; x: number; y: number; text: string; size?: number; at?: number; period?: number; base?: string; hi?: string; anchor?: 'start' | 'middle' | 'end'; font?: string; seed?: string}> =
  ({t, x, y, text, size = 64, at = 0, period = 0, base = '#E0B84A', hi = '#FFF6D6', anchor = 'middle', font = 'Cinzel, serif', seed = 'sheen'}) => {
  const id = fxId('sheen', seed);
  const d = t - at;
  const ph = period > 0 ? ((d % period) + period) % period / Math.min(1.2, period) : d / 1.2;
  const u = -0.3 + 1.6 * easeInOutCubic(clamp01(ph));
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0.25">
          <stop offset={Math.max(0, u - 0.15)} stopColor={base} /><stop offset={clamp01(u)} stopColor={hi} /><stop offset={Math.min(1, u + 0.15)} stopColor={base} />
        </linearGradient>
      </defs>
      <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontWeight={700} fontSize={size} fill={`url(#${id})`} stroke="#2A1D0E" strokeWidth={size * 0.05} paintOrder="stroke">{text}</text>
    </g>
  );
};

/** A scroll unrolling from its centre: `k` 0 (rolled) → 1 (open). Draw your content (text, map) inside `children`, in the
 *  box (cx − w/2 … cx + w/2, cy − h/2 … cy + h/2). Rollers are real objects: wooden dowels with knobs, a shadow, a little
 *  bounce as they stop. Drive `k` with an eased envelope over ~0.5–0.8 s on the word that introduces the text. */
export const ScrollUnroll: React.FC<{k: number; cx: number; cy: number; w: number; h: number; paper?: string; wood?: string; seed?: string; children?: React.ReactNode}> =
  ({k, cx, cy, w, h, paper = '#EFE3C8', wood = '#6B4426', seed = 'scroll', children}) => {
  const id = fxId('scroll', seed);
  const q = easeOutCubic(clamp01(k));
  const half = 14 + (w / 2 - 14) * q;
  const rr = h * 0.045 + 10;                        // roller radius
  const L = cx - half, R = cx + half;
  const roller = (x: number, key: string) => (
    <g key={key}>
      <rect x={x - rr} y={cy - h / 2 - 26} width={rr * 2} height={h + 52} rx={rr} fill={wood} stroke="#2A1A0E" strokeWidth={4} />
      <rect x={x - rr * 0.45} y={cy - h / 2 - 26} width={rr * 0.5} height={h + 52} rx={rr * 0.25} fill="#FFFFFF" opacity={0.16} />
      <ellipse cx={x} cy={cy - h / 2 - 34} rx={rr * 0.9} ry={14} fill={wood} stroke="#2A1A0E" strokeWidth={4} />
      <ellipse cx={x} cy={cy + h / 2 + 34} rx={rr * 0.9} ry={14} fill={wood} stroke="#2A1A0E" strokeWidth={4} />
    </g>
  );
  return (
    <g>
      <defs>
        <clipPath id={`${id}c`}><rect x={L} y={cy - h / 2} width={R - L} height={h} /></clipPath>
        <linearGradient id={`${id}s`} x1={L} y1="0" x2={R} y2="0" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#000" stopOpacity={0.25} /><stop offset="0.08" stopColor="#000" stopOpacity={0} />
          <stop offset="0.92" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.25} />
        </linearGradient>
      </defs>
      <rect x={L + 10} y={cy - h / 2 + 16} width={R - L} height={h} fill="#000" opacity={0.25} />
      <rect x={L} y={cy - h / 2} width={R - L} height={h} fill={paper} stroke="#8A6A3E" strokeWidth={3} />
      <g clipPath={`url(#${id}c)`}>{children}</g>
      {/* paper curls into each roller: a shade at both edges */}
      <rect x={L} y={cy - h / 2} width={R - L} height={h} fill={`url(#${id}s)`} />
      {roller(L, 'l')}{roller(R, 'r')}
    </g>
  );
};
