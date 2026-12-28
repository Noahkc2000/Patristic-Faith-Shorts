/* "faith", GROUP D, shared pieces: people seen from behind (BackPerson), broad soft light from above (Shafts, InLight), and THE HILLSIDE of shot 26.
   Nobody is ever drawn inside the light. No ring, no disc: every light here is a row of wide, uneven, slanting bands. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CharacterStyleContext, type Look} from '../characters/Person';
import {proportionOf} from '../characters/Proportions';
import {castPerson, castRig2027, type CastEra, type CastPeople} from '../characters/Casting';
import {LampRig, LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import {LandscapeShot, type LandscapeSpec} from '../engine/nature/Landscape';
import {Lit} from '../engine/light/LightKit';
import {lightPlan} from '../engine/light/LightPlan';
import {LightReveal} from '../fx/spectacle/Spectacle';
import {spectacleAt, spectacleTimes, type SpectaclePlan} from '../fx/spectacle/SpectaclePlan';
import {Reader} from './FaithCast';
import {INK, c01, ease, h1, lerp, mixHex, type Pt} from './FaithPaper';
import {CUT} from './faithTimes';

const f1 = (n: number) => n.toFixed(1);
export const Svg: React.FC<{children: React.ReactNode; blend?: 'screen'}> = ({children, blend}) => <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, ...(blend ? {mixBlendMode: blend} : {})}}>{children}</svg>;
/** the rig's own unit for hand targets and things held, against `scale` */
export const FIT = proportionOf('grown')?.fit ?? 1;

/* ------------------------------------------------------------------------------------------------ light */
type Band = {x: number; w: number; o: number};
const bands = (w: number, n: number, seed: number, t: number): Band[] => Array.from({length: n}, (_, i) => ({x: ((i + 0.5) / n - 0.5) * w + (h1(i, seed) - 0.5) * (w / n) * 0.5, w: (w / n) * (0.55 + 0.6 * h1(i, seed + 1)), o: (0.45 + 0.55 * h1(i, seed + 2)) * (0.9 + 0.1 * Math.sin(t * 0.55 + i * 1.9))}));
type LightShape = {id: string; /** the middle of the light where it lands */ x: number; y: number; /** degrees from upright; + = it comes from the upper right */ ang: number; w: number; n?: number; seed?: number; k: number; t: number; /** how much wider it is at the bottom */ open?: number; /** the height the light comes from (a rent in the cloud); above it nothing is lit */ from?: number};
const bandPath = (b: Band, L: LightShape) => { const a = (L.ang * Math.PI) / 180, len = (L.y + 260) / Math.cos(a), ux = Math.sin(a) * len, uy = -Math.cos(a) * len, o = L.open ?? 1.35, x = L.x + b.x * o; return `M ${f1(L.x + b.x + ux - b.w / 2)} ${f1(L.y + uy)} L ${f1(L.x + b.x + ux + b.w / 2)} ${f1(L.y + uy)} L ${f1(x + (b.w * o) / 2)} ${f1(L.y)} L ${f1(x - (b.w * o) / 2)} ${f1(L.y)} Z`; };
/** broad bands of warm light from above, strongest at the top edge of the picture, gone where they land */
export const Shafts: React.FC<LightShape & {color?: string; blur?: number; /** over a plain dark ground: no colour steps where the light runs out */ smooth?: boolean; /** 'normal' keeps the rays' own colour over a blue ground ('screen' turns gold grey there) */ mode?: 'screen' | 'normal'}> = ({color = '#FFE2A6', blur = 20, smooth, mode = 'screen', ...L}) => L.k <= 0.01 ? null : (
  <g style={{mixBlendMode: mode}}>
    <defs><linearGradient id={`${L.id}g`} gradientUnits="userSpaceOnUse" x1={0} y1={L.from ?? -60} x2={0} y2={L.y}>{L.from !== undefined && <stop offset="0" stopColor={color} stopOpacity={0} />}<stop offset={L.from !== undefined ? 0.05 : 0} stopColor={color} stopOpacity={0.95} /><stop offset="0.55" stopColor={color} stopOpacity={0.55} /><stop offset="1" stopColor={color} stopOpacity={0} /></linearGradient><filter id={`${L.id}f`} filterUnits="userSpaceOnUse" x={-400} y={-500} width={1900} height={2700} colorInterpolationFilters={smooth ? 'sRGB' : undefined}><feGaussianBlur stdDeviation={blur} /></filter></defs>
    <g filter={`url(#${L.id}f)`}>{bands(L.w, L.n ?? 5, L.seed ?? 1, L.t).map((b, i) => <path key={i} d={bandPath(b, L)} fill={`url(#${L.id}g)`} opacity={b.o * L.k} />)}</g>
  </g>
);
/** what stands in the light is BRIGHTER there; its colour never changes (skin stays skin) */
export const InLight: React.FC<LightShape & {gain?: number; children: React.ReactNode}> = ({gain = 0.26, children, ...L}) => L.k <= 0.01 ? <>{children}</> : (
  <g>
    <defs><filter id={`${L.id}b`} filterUnits="userSpaceOnUse" x={-700} y={-500} width={2480} height={2920}><feGaussianBlur stdDeviation={30} /></filter>
      <mask id={`${L.id}m`} maskUnits="userSpaceOnUse" x={-700} y={-500} width={2480} height={2920}><rect x={-700} y={-500} width={2480} height={2920} fill="#000" />{bands(L.w, L.n ?? 5, L.seed ?? 1, L.t).map((b, i) => <path key={i} d={bandPath(b, L)} fill="#fff" opacity={Math.min(1, b.o * 1.2)} filter={`url(#${L.id}b)`} />)}</mask></defs>
    {children}<g mask={`url(#${L.id}m)`}><g style={{filter: `brightness(${(1 + gain * L.k).toFixed(3)})`}}>{children}</g></g>
  </g>
);

/* ------------------------------------------------------------------------------------------------ people from behind
   The rig draws the body, the sleeves, the hands and a bare skull with its two ears. The HAIR OR THE HEAD CLOTH, the nape and the shoulder seams are drawn here (the rig's own hair from
   behind stops above the nape and shows bits of a beard at the jaw; its sleeves end in a ball). One plain shape with a smooth hem for each head: nothing here can be read as a beard. */
export type BackHair = 'short' | 'crop' | 'ring' | 'bob' | 'long' | 'bun' | 'puff' | 'plait' | 'plaits' | 'tail' | 'veil' | 'mantle';
/** the skull from behind, in head units: middle 0, -605; half width 108.5, half height 139.5 */
const skullTop = (k: number, a0: number, a1: number, n = 36) => Array.from({length: n + 1}, (_, i) => { const a = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180; return `${f1((108.5 + k) * Math.sin(a))} ${f1(-605 - (139.5 + k) * Math.cos(a))}`; }).join(' L ');
/** the outline of each head of hair or cloth (closed), the lines in it, and how much of the rig's head goes (the jaw from behind; the ears too when they are covered) */
const HAIR: Record<BackHair, {d: (len: number) => string; ears: boolean; neck: boolean}> = (() => {
  const cap = `M ${skullTop(4, -102, 102)} C 108 -556, 101 -538, 88 -526 C 78 -517, 66 -512, 52 -509 Q 0 -500 -52 -509 C -66 -512, -78 -517, -88 -526 C -101 -538, -108 -556, -110 -575 Z`;
  const over = (k: number, pts: string) => `M ${skullTop(k, -92, 92)} ${pts}`;
  return {
    short: {d: () => cap, ears: true, neck: true}, crop: {d: () => cap, ears: true, neck: true}, bun: {d: () => cap, ears: true, neck: true}, puff: {d: () => cap, ears: true, neck: true}, tail: {d: () => cap, ears: true, neck: true}, plait: {d: () => cap, ears: true, neck: true}, plaits: {d: () => cap, ears: true, neck: true},
    ring: {d: () => `M -106 -612 C -84 -586, -44 -570, 0 -570 C 44 -570, 84 -586, 106 -612 C 111 -596, 110 -566, 102 -546 C 96 -532, 84 -522, 66 -513 Q 0 -500 -66 -513 C -84 -522, -96 -532, -102 -546 C -110 -566, -111 -596, -106 -612 Z`, ears: true, neck: true},
    bob: {d: () => over(8, 'C 118 -560, 112 -510, 98 -470 C 92 -452, 78 -448, 62 -447 Q 30 -440 0 -441 Q -30 -440 -62 -447 C -78 -448, -92 -452, -98 -470 C -112 -510, -118 -560, -116 -601 Z'), ears: false, neck: false},
    long: {d: (n) => over(8, `C 120 -556, 112 -500, 100 -452 C 95 -420, 92 -396, 86 ${f1(-n - 22)} C 82 ${f1(-n - 6)}, 66 ${f1(-n + 1)}, 48 ${f1(-n + 3)} Q 22 ${f1(-n + 10)} 0 ${f1(-n + 7)} Q -24 ${f1(-n + 10)} -48 ${f1(-n + 2)} C -68 ${f1(-n)}, -82 ${f1(-n - 8)}, -86 ${f1(-n - 24)} C -92 -396, -95 -420, -100 -452 C -112 -500, -120 -556, -116 -601 Z`), ears: false, neck: false},
    veil: {d: () => over(11, 'C 118 -556, 101 -524, 102 -494 C 104 -466, 122 -440, 122 -404 C 96 -388, 74 -394, 52 -386 C 28 -378, 14 -388, -8 -381 C -34 -374, -52 -386, -74 -384 C -92 -384, -108 -392, -122 -404 C -122 -440, -104 -466, -102 -494 C -101 -524, -118 -556, -119 -601 Z'), ears: false, neck: false},
    mantle: {d: () => over(11, 'C 118 -556, 103 -524, 105 -494 C 108 -462, 127 -430, 126 -392 C 125 -364, 121 -344, 117 -324 C 92 -308, 70 -316, 46 -307 C 22 -300, 4 -311, -18 -303 C -42 -296, -62 -308, -84 -306 C -98 -308, -108 -314, -117 -324 C -121 -344, -125 -364, -126 -392 C -127 -430, -108 -462, -105 -494 C -103 -524, -118 -556, -119 -601 Z'), ears: false, neck: false},
  };
})();
/** a plait hanging from x, y: crossing strands that get thinner, a small tie, a brush of hair */
const Plait: React.FC<{x: number; y: number; n: number; w: number; hc: string; ink: number; tie: string; lean?: number}> = ({x, y, n, w, hc, ink, tie, lean = 0}) => {
  const h = w * 0.86, dk = mixHex(hc, '#000000', 0.25), hi = mixHex(hc, '#C79A6C', 0.35), at = (i: number): [number, number, number] => [x + lean * i * h * 0.12, y + i * h, w * (1 - 0.32 * (i / n))], [ex, ey, ew] = at(n);
  return <g strokeLinejoin="round" strokeLinecap="round"><path d={`M ${f1(ex - ew * 0.3)} ${f1(ey - 4)} C ${f1(ex - ew * 0.62)} ${f1(ey + ew * 0.7)}, ${f1(ex - ew * 0.3)} ${f1(ey + ew * 1.2)}, ${f1(ex)} ${f1(ey + ew * 1.55)} C ${f1(ex + ew * 0.34)} ${f1(ey + ew * 1.2)}, ${f1(ex + ew * 0.6)} ${f1(ey + ew * 0.7)}, ${f1(ex + ew * 0.3)} ${f1(ey - 4)} Z`} fill={hc} stroke={INK} strokeWidth={ink * 0.8} />
    {Array.from({length: n}, (_, i) => { const [cx, cy, cw] = at(i), g = i % 2 ? 1 : -1; return <g key={i}><path d={`M ${f1(cx + g * cw * 0.52)} ${f1(cy - h * 0.3)} C ${f1(cx + g * cw * 0.62)} ${f1(cy + h * 0.42)}, ${f1(cx + g * cw * 0.1)} ${f1(cy + h * 0.95)}, ${f1(cx - g * cw * 0.42)} ${f1(cy + h * 1.02)} C ${f1(cx - g * cw * 0.6)} ${f1(cy + h * 0.5)}, ${f1(cx - g * cw * 0.3)} ${f1(cy - h * 0.2)}, ${f1(cx + g * cw * 0.52)} ${f1(cy - h * 0.3)} Z`} fill={i % 2 ? hc : mixHex(hc, dk, 0.35)} stroke={INK} strokeWidth={ink * 0.7} /><path d={`M ${f1(cx + g * cw * 0.3)} ${f1(cy)} Q ${f1(cx + g * cw * 0.2)} ${f1(cy + h * 0.5)} ${f1(cx - g * cw * 0.16)} ${f1(cy + h * 0.76)}`} fill="none" stroke={hi} strokeWidth={ink * 0.36} opacity={0.6} /></g>; })}
    <rect x={ex - ew * 0.36} y={ey - 6} width={ew * 0.72} height={11} rx={4} fill={tie} stroke={INK} strokeWidth={ink * 0.5} /></g>;
};
const RearHead: React.FC<{hair: BackHair; hc: string; cloth: string; nape: string; skin: string; ink: number; seed: number; len: number; band?: string; uid: string}> = ({hair, hc, cloth, nape, skin, ink, seed, len, band, uid}) => {
  const H = HAIR[hair], cov = hair === 'veil' || hair === 'mantle', col = cov ? cloth : hc, d = H.d(len), dk = mixHex(col, '#120C0A', cov ? 0.3 : 0.42), hi = mixHex(col, cov ? '#FFFFFF' : '#D2A878', 0.34), bot = {bob: -452, long: -len, veil: -384, mantle: -312}[hair as 'bob'] ?? -512, pulled = hair === 'bun' ? [0, -560] : hair === 'puff' ? [0, -735] : hair === 'tail' ? [0, -596] : hair === 'plait' ? [0, -512] : null;
  const lines = Array.from({length: cov ? 7 : 11}, (_, i) => { const n = cov ? 7 : 11, u = ((i + 0.5) / n) * 2 - 1 + 0.06 * (h1(i, seed) - 0.5), w = 0.8 + 0.4 * h1(i, seed + 2);
    if (pulled) { const a = (u * 150 * Math.PI) / 180, x0 = Math.sin(a) * 92, y0 = -608 - Math.cos(a) * 118; return `M ${f1(x0)} ${f1(y0)} Q ${f1(lerp(x0, pulled[0], 0.5) + u * 24)} ${f1(lerp(y0, pulled[1], 0.45))} ${f1(lerp(x0, pulled[0], 0.8))} ${f1(lerp(y0, pulled[1], 0.8))}`; }
    if (hair === 'ring') return `M ${f1(u * 104)} ${f1(-566 - 44 * u * u)} Q ${f1(u * 106)} ${f1(-546 - 20 * u * u)} ${f1(u * 92)} ${f1(-524 - 8 * u * u * w)}`;
    if (cov) return `M ${f1(u * 100)} ${f1(-540 - 40 * w * (1 - u * u))} C ${f1(u * 80)} -500, ${f1(u * 92)} ${f1(lerp(-480, bot, 0.5))}, ${f1(u * 114)} ${f1(bot - 6 - 14 * h1(i, seed + 5))}`;
    return `M ${f1(6 + u * 64)} ${f1(-686 + 40 * u * u)} C ${f1(u * 100)} ${f1(-656)}, ${f1(u * 112)} -590, ${f1(u * (H.neck ? 86 : 90))} ${f1((H.neck ? -522 : bot - 16) - 26 * w * u * u - 14 * w)}`; });
  const id = `${uid}h`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><clipPath id={id}><path d={d} /></clipPath></defs>
      {H.neck && <g><path d="M -47 -522 C -44 -500, -46 -486, -58 -474 Q 0 -452 58 -474 C 46 -486, 44 -500, 47 -522 Z" fill={skin} /><path d="M -47 -520 L 47 -520 L 44 -498 Q 0 -482 -44 -498 Z M 20 -505 C 24 -490, 26 -480, 24 -464 L 57 -474 C 46 -486, 44 -500, 47 -522 Z" fill={nape} opacity={0.75} /><path d="M -46 -512 C -44 -496, -47 -484, -60 -473 M 46 -512 C 44 -496, 47 -484, 60 -473" fill="none" stroke={INK} strokeWidth={ink} /><path d="M -59 -473 Q 0 -451 59 -473" fill="none" stroke={INK} strokeWidth={ink * 0.9} /></g>}
      {hair === 'puff' && <g><path d="M -58 -732 C -78 -770, -52 -812, 0 -812 C 52 -812, 78 -770, 58 -732 C 36 -712, -36 -712, -58 -732 Z" fill={hc} stroke={INK} strokeWidth={ink} />{Array.from({length: 16}, (_, i) => <path key={i} d={`M ${f1((h1(i, seed + 21) - 0.5) * 96)} ${f1(-732 - 66 * h1(i, seed + 22))} q 7 -8 14 0`} fill="none" stroke={hi} strokeWidth={ink * 0.4} opacity={0.5} />)}</g>}
      <path d={d} fill={col} />
      <g clipPath={`url(#${id})`}>
        <path d={`M 44 -760 C 92 -690, 96 -600, 78 ${H.neck ? -500 : bot} L 74 ${bot + 20} L 170 ${bot + 20} L 170 -760 Z`} fill={dk} opacity={cov ? 0.34 : 0.42} />
        {hair === 'crop' ? Array.from({length: 88}, (_, i) => { const a = h1(i, seed) * 6.283, r = Math.sqrt(h1(i, seed + 1)), x = Math.cos(a) * r * 98, y = -618 + Math.sin(a) * r * 112; return <path key={i} d={`M ${f1(x)} ${f1(y)} q 4 -6 9 -1`} fill="none" stroke={hi} strokeWidth={ink * 0.36} opacity={0.4} />; })
          : <><path d={lines.join(' ')} fill="none" stroke={dk} strokeWidth={ink * (cov ? 0.62 : 0.5)} opacity={cov ? 0.7 : 0.6} /><path d={lines.filter((_, i) => i % 3 === 1).join(' ')} transform="translate(5 2)" fill="none" stroke={hi} strokeWidth={ink * 0.42} opacity={0.4} /></>}
        {hair !== 'ring' && hair !== 'crop' && <path d="M -62 -694 Q -8 -730 48 -704" fill="none" stroke={hi} strokeWidth={11} opacity={cov ? 0.35 : 0.45} />}
        {band && <g><path d="M -124 -630 Q 0 -596 124 -630" fill="none" stroke={INK} strokeWidth={24} /><path d="M -124 -630 Q 0 -596 124 -630" fill="none" stroke={band} strokeWidth={15} /></g>}
      </g>
      <path d={d} fill="none" stroke={INK} strokeWidth={ink} />
      {hair === 'bun' && <g><ellipse cx={0} cy={-562} rx={44} ry={38} fill={hc} stroke={INK} strokeWidth={ink} /><path d="M -26 -562 C -26 -584, 22 -588, 26 -564 C 28 -546, -6 -540, -10 -558 C -10 -568, 8 -570, 10 -561 M -30 -545 Q 0 -528 30 -546" fill="none" stroke={hi} strokeWidth={ink * 0.5} opacity={0.7} /></g>}
      {hair === 'tail' && <g><path d="M -20 -596 C -44 -556, -42 -486, -26 -432 Q -10 -404 4 -396 Q 20 -410 30 -436 C 44 -490, 44 -556, 20 -596 Z" fill={hc} stroke={INK} strokeWidth={ink} /><path d="M -10 -584 C -20 -530, -18 -480, -8 -430 M 8 -584 C 18 -530, 16 -480, 10 -424" fill="none" stroke={hi} strokeWidth={ink * 0.45} opacity={0.5} /><rect x={-22} y={-608} width={44} height={16} rx={7} fill="#A8402E" stroke={INK} strokeWidth={ink * 0.6} /></g>}
      {hair === 'plait' && <Plait x={0} y={-516} n={6} w={38} hc={hc} ink={ink} tie="#A8402E" />}
      {hair === 'plaits' && <g><path d="M 0 -742 C 3 -690, 2 -600, 0 -506" fill="none" stroke={skin} strokeWidth={4} opacity={0.8} />{[-1, 1].map((g) => <Plait key={g} x={g * 66} y={-528} n={4} w={34} hc={hc} ink={ink} tie="#D8503A" lean={g * 0.5} />)}</g>}
    </g>
  );
};
/** what is cut from the rig's bare skull: its jaw (from behind the head ends in the nape and a neck), and the ears when hair or cloth lies over them */
const rearCut = (hair: BackHair) => { const H = HAIR[hair], w = (g: number) => H.neck ? `M ${g * 84} -531 L ${g * 100} -545 L ${g * 190} -545 L ${g * 190} -478 L ${g * 60} -475 L ${g * 47} -492 L ${g * 47} -505 Z` : `M ${g * 104} -640 L ${g * 190} -640 L ${g * 190} -478 L ${g * 60} -476 L ${g * 60} -520 Z`; return `M -1500 -1500 H 1500 V 900 H -1500 Z ${w(-1)} ${w(1)}`; };
/** THE UPPER BACK, drawn over the rig's: one piece of cloth from the neck over both shoulders into the sleeves (the rig ends each sleeve in a ball with a line round it).
    The sleeve's inner line begins at the armpit. `reach`: an arm that is not hanging keeps its own shoulder. */
const Yoke: React.FC<{who: Cast; ink: number; hang: {l: boolean; r: boolean}; neck: boolean; /** his left arm is out from the side: the sleeve leaves the back higher up */ swung?: boolean; uid: string}> = ({who: {look, build}, ink, hang, neck, swung, uid}) => {
  const bare = look.sleeves === 'bare', X = 58 + (build - 0.93) * 47, O = X + 64 + (build - 0.93) * 45, skinTop = bare && !!look.kilt, robe = skinTop ? look.skin : look.robe, sh = skinTop ? look.skinShade ?? robe : look.robeShade ?? robe, slv = bare ? look.skin : look.sleeveColor ?? look.robe, him = look.himation as string | undefined;
  const edge = (g: number) => (g < 0 ? hang.l : hang.r) ? [g < 0 && swung ? `${g * (X + 6)} -398` : `${g * (X - 2)} -371`, g < 0 && swung ? `L ${g * (X + 28)} -424` : `C ${g * (X + 10)} -388 ${g * (X + 22)} -404 ${g * (X + 28)} -424`, `L ${g * O} -424`, `C ${g * (O - 2)} -452 ${g * (O - 22)} -466 ${g * (X + 16)} -470`, `L ${g * 54} -474`] : [`${g * (X - 14)} -404`, `L ${g * (X - 14)} -468`, `L ${g * 54} -474`];
  const flip = (g: number) => { const O2 = g < 0 ? hang.l : hang.r; return O2 ? `L ${g * (X + 16)} -470 C ${g * (O - 22)} -466 ${g * (O - 2)} -452 ${g * O} -424 L ${g * (X + 28)} -424 C ${g * (X + 22)} -404 ${g * (X + 10)} -388 ${g * (X - 2)} -371` : `L ${g * (X - 14)} -468 L ${g * (X - 14)} -404`; };
  const d = `M ${edge(-1).join(' ')} Q 0 -466 54 -474 ${flip(1)} L ${X - 14} -400 L ${-(X - 14)} -400 Z`, two = !!him && him.toLowerCase() !== robe.toLowerCase(), split = slv.toLowerCase() !== robe.toLowerCase(), outer = (g: number) => `M ${g * 54} -474 L ${g * (X + 16)} -470 C ${g * (O - 22)} -466 ${g * (O - 2)} -452 ${g * O} -420`;
  return (
    <g strokeLinejoin="round" strokeLinecap="round">
      <defs><clipPath id={`${uid}y`}><path d={d} /></clipPath><filter id={`${uid}yb`} x="-40%" y="-60%" width="180%" height="220%"><feGaussianBlur stdDeviation={7} /></filter></defs>
      <path d={d} fill={robe} />
      <g clipPath={`url(#${uid}y)`}>
        <path d={`M 40 -480 C 47 -450, 51 -425, 53 -366 L ${X + 3} -366 C ${X + 2} -410, ${X + 3} -440, ${X + 8} -480 Z`} fill={sh} opacity={0.9} />
        {split && ([-1, 1] as const).map((g) => <g key={g}><path d={`M ${g * (X + 8)} -480 C ${g * (X + 1)} -446, ${g * (X - 2)} -412, ${g * (X - 2)} -366 L ${g * 190} -366 L ${g * 190} -480 Z`} fill={slv} /><path d={`M ${g * (X + 8)} -480 C ${g * (X + 1)} -446, ${g * (X - 2)} -412, ${g * (X - 2)} -371`} fill="none" stroke={INK} strokeWidth={ink} /></g>)}
        {two && <g><path d={`M ${-(X + 10)} -484 L -26 -484 C -18 -460, -7 -436, 9 -396 L 9 -362 L ${-(X + 1)} -362 L ${-(X - 3)} -396 C ${-(X - 6)} -420, ${-(X + 2)} -450, ${-(X + 10)} -484 Z`} fill={him} /><path d="M -34 -484 C -26 -460, -15 -436, 1 -396" fill="none" stroke={mixHex(him!, '#1A120C', 0.35)} strokeWidth={9} opacity={0.6} /><path d="M -26 -484 C -18 -460, -7 -436, 9 -396" fill="none" stroke={INK} strokeWidth={ink} /><path d={`M ${-(X + 10)} -484 C ${-(X + 2)} -450, ${-(X - 6)} -420, ${-(X - 4)} -380`} fill="none" stroke={INK} strokeWidth={ink} /></g>}
        {/* the shadow the head and the hair throw on the back */}
        <path d={`M -70 -480 L 82 -480 L 74 ${neck ? -452 : -430} Q 6 ${neck ? -434 : -412} -58 ${neck ? -454 : -432} Z`} fill="#1A100A" opacity={0.26} filter={`url(#${uid}yb)`} />
      </g>
      {hang.l && <path d={outer(-1)} fill="none" stroke={INK} strokeWidth={ink} />}{hang.r && <path d={outer(1)} fill="none" stroke={INK} strokeWidth={ink} />}
    </g>
  );
};
export type Cast = {look: Look; build: number; age: number; heightK: number; headW: number};
/** which head this person has from behind, when the shot does not say it */
const hairOf = (c: Cast): BackHair => { const h = String(c.look.head ?? 'none'), s = c.look.hairStyle; if (h === 'mantle') return 'mantle'; if (['headcloth', 'veil', 'turban', 'klobuk'].includes(h)) return 'veil'; if (s === 'womanLong') return 'long'; if (s === 'bun') return 'bun'; if (s === 'braid') return c.age < 14 ? 'plaits' : 'plait'; if (s === 'bob') return 'bob'; return 'short'; };
/** cloth that is not burnt out white in the light from above */
const linen = (c: string) => (/^#F/i.test(c) ? '#D9CFB8' : c);
/** one person from behind. Everybody only breathes (so what is drawn here sits on the head exactly). `layer` 'arms': only the two arms (an arm laid round somebody who stands in front) */
export const BackPerson: React.FC<Omit<LampRigProps, 'look'> & {who: Cast; hair?: BackHair; /** a head larger than a grown body's (a child) */ headK?: number}> = ({who: given, hair: asked, headK: headAsked, ...p}) => {
  // (nobody with bare shoulders: everyone here wears a sleeve. A child is a grown body drawn small with a bigger head: what is drawn over the rig fits that body)
  const child = given.age < 14, headK = headAsked ?? (child ? 1.2 : 1), who: Cast = {...given, ...(child ? {age: 20, heightK: 0.5 + 0.02 * given.age} : {}), look: {...given.look, sleeves: given.look.sleeves === 'bare' ? undefined : given.look.sleeves, kilt: undefined, stripes: undefined}};
  const id = React.useId().replace(/[^a-zA-Z0-9]/g, ''), fit = React.useContext(CharacterStyleContext).proportion?.fit ?? FIT, hair = asked ?? hairOf(who), L = who.look;
  const s = p.scale ?? 1, sB = s * who.heightK, t = p.t ?? 0, sd = p.seed ?? 0, long = Math.max(0.9, Math.min(1.12, L.face?.long ?? 1)), ink = sB > 1.2 ? 6 : 7.5;
  // (alive 'breath' holds the rig's idle sway at its first moment and leaves the breath, which is given from here: so what is drawn over the rig moves with it)
  const br = Math.sin((t * 6.283) / (3.4 + 0.9 * h1(sd, 77)) + sd * 1.3), base = `translate(${p.x ?? 0} ${p.y ?? 0}) scale(${p.flip ? -sB : sB} ${sB}) translate(0 ${(br * 2.5 * fit).toFixed(2)}) rotate(${(Math.sin(sd * 1.7) * 0.7).toFixed(3)})`, tilt = `rotate(${(Math.sin(sd * 2.3) * 1.6 + (p.turn ?? 0) * 3 + (p.tilt ?? 0)).toFixed(3)} 0 ${f1(-430 * fit)}) translate(0 ${(-br * 2 * fit).toFixed(2)})`;
  const size = `translate(0 -605) scale(${((who.headW * 0.975) / Math.sqrt(long) + 0.02).toFixed(3)} ${(long * 1.05 + 0.01).toFixed(3)}) translate(0 605)`, head = `${base} ${tilt} ${headK === 1 ? '' : `translate(0 ${f1(-420 * fit)}) scale(${headK}) translate(0 ${f1(420 * fit)})`} ${size}`;
  const look = {...L, hairStyle: 'none', beard: 'none', head: 'none'} as unknown as Look, rig = <LampRig {...who} {...p} {...(headK === 1 ? {} : {headScale: (proportionOf('grown')?.headScale ?? 1) * headK})} look={look} back weight={false} alive="breath" life={{groundShadow: false, breathValue: br}} />;
  const swung = Math.abs((p.hands?.l as Pt | undefined)?.[0] ?? 0) > 150, hang = (h?: Pt) => !h || Math.abs(h[0]) < 125 || h[1] > -315, band = String(L.head) === 'band' ? ((L as unknown as {headBand?: string}).headBand ?? '#B8893A') : undefined;
  // (an arm laid round somebody: its shoulder is part of the same back)
  const yoke = (u: string) => <g transform={base}><Yoke who={who} ink={ink} neck={HAIR[hair].neck} swung={swung} hang={{l: hang(p.hands?.l as Pt), r: hang(p.hands?.r as Pt)}} uid={u} /></g>;
  const top = (u: string) => <g transform={head}><RearHead hair={hair} hc={L.hair ?? '#3A2A1E'} cloth={linen(((L as unknown as {headColor?: string}).headColor) ?? '#8C7C64')} skin={L.skin} nape={L.skinShade ?? '#A87850'} ink={ink} seed={sd % 13} len={hair === 'long' ? 380 : 340} band={band} uid={u} /></g>;
  if (p.layer === 'arms') return <g>{rig}{yoke(`${id}2`)}{top(`${id}2`)}</g>;
  return <g>
    <defs><clipPath id={`${id}c`} clipPathUnits="userSpaceOnUse"><path d={rearCut(hair)} clipRule="evenodd" transform={head} /></clipPath></defs>
    <g clipPath={`url(#${id}c)`}>{rig}</g>
    {yoke(id)}{top(id)}
  </g>;
};
const cache = new Map<string, Cast>();
export const who = (era: CastEra, sex: 'm' | 'f', age: number, seed: number, people?: CastPeople, over: Partial<Look> = {}): Cast => {
  const key = JSON.stringify([era, sex, age, seed, people, over]); let c = cache.get(key);
  if (!c) { const r = castRig2027(castPerson({era, sex, age, seed, ...(people ? {people} : {})})); c = {...r, look: {...r.look, ...over}} as Cast; cache.set(key, c); }
  return c;
};

/* ============================================================================================================ SHOT 26: THE LAST DAY
   The one spectacle. A hillside of people, seen from behind, and the light arriving through the cloud over them on "plainly". Christ is not drawn; nothing is in the light. */
export const LAST_DAY: SpectaclePlan = {kind: 'lightReveal', at: 77.47, why: 'on the last day: the light comes through the cloud over everybody', holy: true, turn: 1.4, hold: 1.88, flash: 0.2, shake: 0};
const LT = spectacleTimes(LAST_DAY);
const HILL: LandscapeSpec = {land: 'judeanHills', seed: 6, want: 'across', season: 'equinox', month: 3, sunHour: 9.5, heading: 340, air: 'spring', wind: 'breeze', weather: 'overcast', f: 2262, horizon: 1040, camH: 2, plants: false, water: false, clouds: [{kind: 'stratocumulus', cover: 0.96, seed: 5}]};
type Man = {/** the head from behind (left out: from the look) */ hair?: BackHair; x: number; /** 0 = nearest row .. 1 = the crest of the hill */ d: number; c: Cast; seed: number; };
/** the slope climbs away from us: where the feet of a person at depth d stand, and how big they are */
const slopeY = (x: number, d: number) => lerp(1700, 985, Math.pow(d, 0.62)) + 46 * Math.pow((x - 560) / 540, 2) * d + 10 * Math.sin(x * 0.011 + d * 7);
const sizeAt = (d: number) => lerp(1.0, 0.2, Math.pow(d, 0.5));
const P = (era: CastEra, sex: 'm' | 'f', age: number, seed: number, people?: CastPeople) => who(era, sex, age, seed, people);
const CROWD: Man[] = [
  // the front: an old man of Judea with a child of today at his side (both drawn by <ElderAndChild>), a man of today from Africa
  {x: 868, d: 0.05, c: P('herodianJudea', 'm', 68, 311, 'israelite'), seed: 2, hair: 'ring'},
  {x: 126, d: 0.09, c: P('today', 'm', 34, 41, 'african'), seed: 3, hair: 'crop'},
  // a wife of the Middle Ages in her linen veil, a man of Constantinople, a student from East Asia
  {x: 590, d: 0.17, c: P('medieval_west', 'f', 38, 57, 'european'), seed: 4, hair: 'veil'}, {x: 250, d: 0.2, c: P('byzantium', 'm', 45, 63, 'greek'), seed: 5, hair: 'short'}, {x: 992, d: 0.2, c: P('today', 'f', 27, 77, 'eastAsian'), seed: 6, hair: 'tail'},
  // a grey man from India, a woman of Galilee in her mantle, an Egyptian of the Pharaohs' days
  {x: 712, d: 0.27, c: P('today', 'm', 61, 85, 'southAsian'), seed: 7, hair: 'short'}, {x: 52, d: 0.3, c: P('herodianJudea', 'f', 30, 91, 'israelite'), seed: 8, hair: 'mantle'}, {x: 412, d: 0.31, c: P('egyptNewKingdom', 'm', 40, 103, 'egyptian'), seed: 9, hair: 'bob'},
  {x: 880, d: 0.36, c: P('c18_c19', 'm', 36, 117, 'european'), seed: 10, hair: 'short'}, {x: 586, d: 0.4, c: P('persian', 'm', 50, 121, 'persian'), seed: 11, hair: 'bob'}, {x: 180, d: 0.42, c: P('today', 'f', 22, 131, 'african'), seed: 12, hair: 'puff'},
  {x: 1000, d: 0.45, c: P('hellenistic', 'f', 33, 143, 'greek'), seed: 13, hair: 'bun'}, {x: 742, d: 0.48, c: P('medieval_west', 'm', 29, 151, 'european'), seed: 14, hair: 'short'}, {x: 356, d: 0.5, c: P('today', 'm', 10, 163, 'eastAsian'), seed: 15, hair: 'short'}, {x: 90, d: 0.52, c: P('byzantium', 'f', 51, 171, 'greek'), seed: 16, hair: 'veil'},
  ...Array.from({length: 30}, (_, i): Man => { const d = 0.56 + 0.44 * Math.pow(i / 29, 0.9), eras: CastEra[] = ['today', 'herodianJudea', 'medieval_west', 'byzantium', 'c18_c19', 'persian', 'hellenistic', 'c20'], pe: (CastPeople | undefined)[] = ['african', 'israelite', 'european', 'greek', 'european', 'persian', 'greek', 'southAsian'];
    return {x: ((i * 397 + 130 * h1(i, 3)) % 1140) - 30, d, c: P(eras[i % 8], h1(i, 5) > 0.5 ? 'f' : 'm', [24, 37, 52, 9, 66, 43, 31][i % 7], 200 + i * 13, pe[i % 8]), seed: 20 + i}; }),
];
/** a girl of eight: a grown body made small, with a head a little larger for it, so that she has a clear small head of her own */
const CHILD26: Cast = {...P('today', 'f', 8, 401, 'southAsian'), age: 20, heightK: 0.66}, CHILD_HEAD = 1.2;
/** the old man's left arm lies round the child: his body, the child a little nearer to us, then his arm over her back with the hand on her far shoulder */
const ElderAndChild: React.FC<{m: Man; p: {x: number; y: number; scale: number}; t: number}> = ({m, p, t}) => {
  const q = {who: m.c, hair: m.hair, ...p, t, seed: m.seed, shadow: false, tilt: -3, hands: {l: [-186, -262] as Pt, r: [104, -218] as Pt}, elbows: {l: [-112, -290] as Pt}, trueHand: {l: {kind: 'hug', mirror: true, palm: [90, -66], point: 148}}} as unknown as React.ComponentProps<typeof BackPerson>;
  return <g><BackPerson {...q} layer="body" />
    <ellipse cx={p.x - 176 * p.scale} cy={p.y + 12} rx={86 * p.scale} ry={15 * p.scale} fill="#1A1C10" opacity={0.4} />
    <BackPerson who={CHILD26} hair="plaits" headK={CHILD_HEAD} x={p.x - 176 * p.scale} y={p.y + 10} scale={p.scale} t={t} seed={31} tilt={3} hands={{l: [-100, -218], r: [100, -218]}} shadow={false} />
    <BackPerson {...q} layer="arms" /></g>;
};
/** the low cloud over them: soft heavy rolls, darker below, that close up toward the horizon */
const Deck: React.FC<{k: number; t: number}> = ({k, t}) => (
  <g>
    <defs><filter id="deck1" x="-10%" y="-30%" width="120%" height="160%"><feTurbulence type="fractalNoise" baseFrequency="0.004 0.009" numOctaves={4} seed={11} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={170} xChannelSelector="R" yChannelSelector="G" /><feGaussianBlur stdDeviation={12} /></filter></defs>
    <g filter="url(#deck1)">{Array.from({length: 10}, (_, r) => { const y = [-90, 40, 190, 345, 480, 590, 680, 755, 820, 880][r], h = [150, 150, 140, 120, 92, 70, 54, 46, 40, 36][r], n = 3 + r; return <g key={r}>{Array.from({length: n + 1}, (_q, i) => { const x = ((i + 0.5 * (r % 2)) / n) * 1080 + 90 * (h1(i, r + 60) - 0.5) + 6 * t * (1 - r * 0.1), w = (1080 / n) * (0.62 + 0.3 * h1(i, r + 70)); return <g key={i}><ellipse cx={x} cy={y} rx={w} ry={h * 0.62} fill="#5E6772" opacity={0.62} /><ellipse cx={x - w * 0.12} cy={y - h * 0.3} rx={w * 0.78} ry={h * 0.3} fill={mixHex('#98A2AC', '#D8CDB4', 0.5 * k)} opacity={0.6} /></g>; })}</g>; })}</g>
  </g>
);
/** the break in the cloud: a long ragged rent, low and wide, its lower edge lit. It opens with k. */
const Rent: React.FC<{k: number; t: number}> = ({k, t}) => {
  const edge = (g: 1 | -1, grow: number) => Array.from({length: 41}, (_, i) => { const u = i / 40, x = -120 + u * 1320, prof = Math.pow(Math.sin(Math.PI * c01((u - 0.02) / 0.96)), 0.7), jag = 34 * (h1(i, g + 5) - 0.5) + 26 * Math.sin(i * 0.9 + g + t * 0.12); return [x, 330 - 60 * (u - 0.4) + g * (grow * prof * k + jag * k * prof)] as Pt; });
  const poly = (grow: number) => `M ${[...edge(-1, grow), ...edge(1, grow * 0.8).reverse()].map((p) => p.map(f1).join(' ')).join(' L ')} Z`;
  return k <= 0.01 ? null : (
    <g>
      <defs><filter id="rent1" x="-20%" y="-60%" width="140%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={4} seed={7} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={150} xChannelSelector="R" yChannelSelector="G" /><feGaussianBlur stdDeviation={7} /></filter><filter id="rent2" x="-20%" y="-80%" width="140%" height="260%"><feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={4} seed={7} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale={150} xChannelSelector="R" yChannelSelector="G" /><feGaussianBlur stdDeviation={34} /></filter></defs>
      <path d={poly(150)} fill="#F6CF8C" opacity={0.75 * k} filter="url(#rent2)" /><path d={poly(86)} fill="#FFE9B8" opacity={c01(1.4 * k)} filter="url(#rent1)" /><path d={poly(44)} fill="#FFF8E4" opacity={c01(1.3 * k)} filter="url(#rent1)" />
    </g>
  );
};
/** THE LIGHT OF SHOT 26: soft warm rays that fan out from ONE place in the opened cloud and are gone before the hill. Lighter than the sky, never grey; uneven, and they breathe a little */
const RAY_AT: Pt = [590, 262];
const RAYS: [number, number, number][] = [[-66, 9, 0.5], [-49, 13, 0.85], [-33, 7, 0.55], [-19, 12, 0.95], [-3, 9, 0.7], [11, 13, 1], [28, 8, 0.6], [43, 13, 0.85], [61, 10, 0.5]];
const Fan: React.FC<{k: number; t: number}> = ({k, t}) => k <= 0.01 ? null : (
  <g>
    <defs><radialGradient id="fan26" gradientUnits="userSpaceOnUse" cx={RAY_AT[0]} cy={RAY_AT[1]} r={960}><stop offset="0" stopColor="#FFF3CF" stopOpacity={0.95} /><stop offset="0.3" stopColor="#FFE6AE" stopOpacity={0.62} /><stop offset="0.66" stopColor="#FFDC9C" stopOpacity={0.3} /><stop offset="1" stopColor="#FFD892" stopOpacity={0} /></radialGradient>
      <filter id="fan26f" filterUnits="userSpaceOnUse" x={-700} y={-200} width={2500} height={1700} colorInterpolationFilters="sRGB"><feGaussianBlur stdDeviation={17} /></filter></defs>
    {/* the whole air under the rent is warm first, so that there is no dark gap between two rays */}
    <circle cx={RAY_AT[0]} cy={RAY_AT[1]} r={960} fill="url(#fan26)" opacity={0.42 * k} />
    <g filter="url(#fan26f)">{RAYS.map(([a0, w, o], i) => { const a = a0 + 1.2 * Math.sin(t * 0.4 + i * 1.7), P2 = (d: number, R: number) => `${f1(RAY_AT[0] + R * Math.sin((d * Math.PI) / 180))} ${f1(RAY_AT[1] + R * Math.cos((d * Math.PI) / 180))}`; return <path key={i} d={`M ${P2(a - w / 2 - 14, 60)} L ${P2(a - w / 2, 1050)} L ${P2(a + w / 2, 1050)} L ${P2(a + w / 2 + 14, 60)} Z`} fill="url(#fan26)" opacity={o * k * (0.9 + 0.1 * Math.sin(t * 0.7 + i * 2.3))} />; })}</g>
  </g>
);
/** somebody between us and the light: the back we see stays in its own colour and gets DARKER toward us (brightness only), and a thin warm line of light lies along the top of the head, the
    shoulders and the arms, on the side of the rent. `R` = how wide that line is, px */
const Backlit: React.FC<{id: string; k: number; bright: number; R: number; side: number; children: React.ReactNode}> = ({id, k, bright, R, side, children}) => (
  <g><defs><filter id={id} x="-15%" y="-10%" width="130%" height="120%" colorInterpolationFilters="sRGB">
    <feOffset in="SourceAlpha" dx={f1(side * R * 0.6)} dy={f1(R)} result="o" /><feComposite in="SourceAlpha" in2="o" operator="out" result="b" /><feGaussianBlur in="b" stdDeviation={f1(Math.max(0.6, R * 0.16))} result="bb" />
    <feFlood floodColor="#FFE3A6" floodOpacity={(0.92 * k).toFixed(3)} /><feComposite in2="bb" operator="in" /><feComposite in2="SourceAlpha" operator="in" result="rim" /><feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="rim" /></feMerge></filter></defs>
    <g filter={k > 0.02 ? `url(#${id})` : undefined}><g style={{filter: `brightness(${bright.toFixed(3)})`}}>{children}</g></g></g>
);
export const HillShot: React.FC<{t: number}> = ({t}) => {
  const u = ease((t - CUT[26]) / (LT.peak - CUT[26] - 0.1)), rise = lerp(-86, 26, u) + 5 * c01((t - LT.peak) / 2), plan = lightPlan({view: {f: 2262, horizon: 1040}, from: {az: 340, height: 48, kind: 'overcast'}, t});
  const one = (m: Man, el: (p: {x: number; y: number; scale: number}) => React.ReactNode) => el({x: m.x, y: slopeY(m.x, m.d), scale: sizeAt(m.d) * 0.98});
  const s = spectacleAt(LT, t), k = s.k, quiet = 1 - 0.2 * s.hush, move: React.CSSProperties = {transform: `translateY(${rise.toFixed(2)}px) scale(1.1)`, transformOrigin: '540px 900px'};
  // how bright a person is: before the light all alike; in the light those far up the hill are lit, those near us stand dark against it
  const backOf = (d: number) => quiet * (0.76 + k * lerp(-0.1, 0.13, Math.pow(d, 0.7)));
  return (
    <AbsoluteFill style={{background: '#6E747C'}}><LampstandStyle people="2027">
      {/* the sky and the light in it; the people stand in FRONT of all of it */}
      <LightReveal t={t} times={LT} source={[590, 262]} size={[430, 46]} angle={90} spread={96} flash={0.14} hush={0.22} seed="faith26" color="#FFE6B4">
        {() => <AbsoluteFill style={move}>
          <div style={{position: 'absolute', inset: 0, filter: `blur(15px) brightness(${(0.8 + 0.14 * k).toFixed(3)}) saturate(0.9)`, transform: 'scale(1.05)'}}><LandscapeShot spec={HILL} t={t} id="f26" /></div>
          <Svg><Deck k={k} t={t} /><Fan k={k} t={t} /><Rent k={k} t={t} /></Svg>
        </AbsoluteFill>}
      </LightReveal>
      <AbsoluteFill style={move}><Svg>
        <defs><linearGradient id="hill26" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A39B62" /><stop offset="0.35" stopColor="#7F8250" /><stop offset="1" stopColor="#4C5636" /></linearGradient><linearGradient id="hill26l" gradientUnits="userSpaceOnUse" x1="0" y1="980" x2="0" y2="1900"><stop offset="0" stopColor="#FFE3A0" stopOpacity={0.5} /><stop offset="0.3" stopColor="#FFE3A0" stopOpacity={0.12} /><stop offset="0.55" stopColor="#141A10" stopOpacity={0.12} /><stop offset="1" stopColor="#141A10" stopOpacity={0.42} /></linearGradient></defs>
        {(() => { const land = `M -80 2100 L ${Array.from({length: 40}, (_, i) => { const x = -80 + i * 32; return `${x} ${f1(slopeY(x, 1) - 6)}`; }).join(' L ')} L 1180 2100 Z`; return <><g style={{filter: `brightness(${(quiet * (0.76 + 0.1 * k)).toFixed(3)})`}}>
          <path d={land} fill="url(#hill26)" stroke={INK} strokeWidth={4} />
          {Array.from({length: 120}, (_, i) => { const d = h1(i, 41), x = h1(i, 42) * 1180 - 50, y = slopeY(x, d), z = sizeAt(d) * 40; return <path key={i} d={`M ${f1(x - z * 0.5)} ${f1(y)} q ${f1(z * 0.1)} ${f1(-z * 0.6)} ${f1(-z * 0.1)} ${f1(-z)} M ${f1(x)} ${f1(y)} q 0 ${f1(-z * 0.7)} ${f1(z * 0.15)} ${f1(-z * 1.2)} M ${f1(x + z * 0.4)} ${f1(y)} q ${f1(z * 0.1)} ${f1(-z * 0.5)} ${f1(z * 0.4)} ${f1(-z * 0.8)}`} fill="none" stroke={i % 3 ? '#4E5A34' : '#B4AE74'} strokeWidth={Math.max(1.5, z * 0.09)} strokeLinecap="round" opacity={0.7} />; })}
        </g><path d={land} fill="url(#hill26l)" opacity={k} /></>; })()}
        {[...CROWD].sort((a, b) => b.d - a.d).map((m, i) => (
          <g key={i}>{one(m, (p) => <g>
            <ellipse cx={p.x} cy={p.y + 2} rx={110 * p.scale} ry={18 * p.scale} fill="#1A1C10" opacity={0.4 + 0.12 * k} />
            <Backlit id={`bk26_${i}`} k={k} bright={backOf(m.d)} R={3 + 11 * p.scale} side={Math.max(-1, Math.min(1, (p.x - RAY_AT[0]) / 420))}><Lit plan={plan} at={{X: 0, Y: 0, Z: 8, h: 1.75}} shadow={false} dim={0.2} edge={2}>
              {m.seed === 2 ? <ElderAndChild m={m} p={p} t={t} /> : <BackPerson who={m.c} hair={m.hair} {...p} t={t} seed={m.seed} hands={{l: [-104, -218], r: [104, -218]}} shadow={false} tilt={-2 + 4 * h1(m.seed, 8)} />}
            </Lit></Backlit></g>)}</g>))}
        <ellipse cx={372} cy={1800} rx={150} ry={24} fill="#1A1C10" opacity={0.45} />
        <Backlit id="bk26r" k={k} bright={backOf(0)} R={14} side={-0.5}><Lit plan={plan} at={{X: 0, Y: 0, Z: 6, h: 1.75}} shadow={false} dim={0.2} edge={2}>
          <Reader x={372} y={1796} scale={1.18} t={t} seed={1} back hands={{l: [-104, -218], r: [104, -218]}} shadow={false} life={{groundShadow: false}} /></Lit></Backlit>
      </Svg></AbsoluteFill>
    </LampstandStyle></AbsoluteFill>
  );
};
