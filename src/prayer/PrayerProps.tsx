/* Sets and props for "Why doesn't God answer some prayers?" (prayer). Gethsemane on the night of the Passover full moon
   (Matthew 26:36–46), Paul's lamp-lit room (2 Cor 12:7–9), the garden tomb (John 19:41), Golgotha under darkness (Matt 27:45).
   Built on the FX kit (src/fx): night sky, clouds, ridges, fog, light shafts, Herodian stone. One light per scene. */
import React from 'react';
import {uidOf} from '../props/Nature';
import {Person, PersonProps} from '../characters/Person';
import {TexPath, TexRect} from '../components/Tex';
import {Glow} from '../god2/God2Scenes';
import {Flame, OilLamp} from '../moral/MoralProps';
import {AshlarWall, Arch} from '../fx/Architecture';
import {fbm1, mixc, rnd} from '../fx/noise';
import {CloudBank, Ridges, SKY, TimeSky} from '../fx/Sky';
import {Fog, LightShafts} from '../fx/Weather';

export const INK = '#1B1611';
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const p01 = (t: number, a: number, b: number) => cl((t - a) / (b - a));
export const eo = (u: number) => 1 - Math.pow(1 - cl(u), 3);
export const eio = (u: number) => { const x = cl(u); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const lin = (a: number, b: number, u: number) => a + (b - a) * cl(u);

/* ---------------- a kneeling figure ----------------
   The rig stands; kneeling = the torso drawn down to the belt (clipped there) above a robe that pools over the folded legs on
   the ground. The waist sits ~140 rig units above the ground (thighs upright), so feet = ground + 104 units (hidden). `sink`
   lowers the torso into the lap (bowing / falling on His face) while the robe stays on the ground. */
export const KNEEL_DROP = 104;
/** part: 'all' (default) · 'body' (no arms, drawn BEHIND a rock/chest) · 'arms' (only the arms, drawn ON TOP of it — forearms resting on it) */
export const Kneeling: React.FC<Omit<PersonProps, 'y' | 'hideBelow' | 'layer'> & {ground: number; sink?: number; drape?: string; part?: 'all' | 'body' | 'arms'}> = ({ground, sink = 0, drape, part = 'all', ...p}) => {
  const id = uidOf();
  const s = p.scale ?? 1, x = p.x ?? 0;
  const look = p.look;
  const shade = look.robeShade ?? mixc(look.robe, '#000000', 0.25);
  const hm = drape ?? look.himation;
  return (
    <g>
      {part !== 'arms' && <ellipse cx={x} cy={ground + 4 * s} rx={190 * s} ry={22 * s} fill="#05070C" opacity={0.35} />}
      <defs><clipPath id={`${id}c`}><rect x={-3000} y={-4000} width={6000} height={4000 - 236} /></clipPath></defs>
      <g transform={`translate(${x} ${ground + (KNEEL_DROP + sink) * s}) scale(${s})`}>
        <g clipPath={part === 'arms' ? undefined : `url(#${id}c)`}><Person {...p} x={0} y={0} scale={1} hideBelow layer={part} /></g>
      </g>
      {part === 'arms' ? null : <>
      {/* the robe pooled over the folded legs (front view): knees forward, folds radiating from the belt */}
      <g transform={`translate(${x} ${ground}) scale(${s})`}>
        <path d="M -116 -150 Q -150 -96 -176 -10 Q -178 6 -150 8 L 150 8 Q 178 6 176 -10 Q 150 -96 116 -150 Q 0 -128 -116 -150 Z" fill={look.robe} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M 30 -140 Q 120 -96 150 6 L 176 -10 Q 150 -96 116 -150 Z" fill={shade} opacity={0.85} />
        {[-70, -20, 34, 84].map((fx, i) => <path key={i} d={`M ${fx * 0.6} -132 Q ${fx * 0.9} -70 ${fx * 1.25} 2`} fill="none" stroke={shade} strokeWidth={6} strokeLinecap="round" opacity={0.9} />)}
        {hm && <g>
          <path d="M 116 -150 Q 60 -112 -40 -96 Q -130 -70 -172 -8 Q -120 8 -40 8 Q 40 -40 128 -60 Q 160 -96 116 -150 Z" fill={hm} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
          <path d="M 116 -150 Q 60 -112 -40 -96 Q 40 -70 128 -60 Q 160 -96 116 -150 Z" fill="#000" opacity={0.2} />
        </g>}
        {/* the soles of the feet show behind (kneeling) */}
        {[-1, 1].map((sd) => <ellipse key={sd} cx={sd * 70} cy={-2} rx={30} ry={14} fill={look.feet ?? '#5a3a22'} stroke={INK} strokeWidth={5} transform={`rotate(${sd * 8} ${sd * 70} -2)`} />)}
      </g>
      </>}
    </g>
  );
};

/* ---------------- the rock He prays at (limestone boulder, moonlit from the right) ---------------- */
export const PrayerRock: React.FC<{x: number; y: number; s?: number; lit?: string; dark?: string; flip?: boolean}> = ({x, y, s = 1, lit = '#8A93A8', dark = '#2A2F3E', flip}) => {
  const id = uidOf();
  const d = 'M -262 0 Q -284 -60 -246 -112 Q -214 -150 -170 -170 Q -120 -214 -40 -206 Q 20 -230 96 -204 Q 180 -184 222 -128 Q 266 -84 264 -30 Q 266 -6 250 0 Z';
  const top = 'M -170 -170 Q -120 -214 -40 -206 Q 20 -230 96 -204 Q 180 -184 222 -128 Q 150 -150 60 -160 Q -60 -170 -170 -170 Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <defs><linearGradient id={`${id}g`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor={lit} /><stop offset="0.55" stopColor={mixc(lit, dark, 0.55)} /><stop offset="1" stopColor={dark} /></linearGradient></defs>
      <ellipse cx={0} cy={4} rx={290} ry={26} fill="#05070C" opacity={0.4} />
      <path d={d} fill={`url(#${id}g)`} />
      <path d={top} fill={lit} opacity={0.45} />
      <TexPath d={d} name="grime" s={0.9} blend="multiply" o={0.5} />
      <TexPath d={d} name="cracks" s={0.7} blend="multiply" o={0.35} />
      {/* weathered limestone: pits, a fissure, lichen, the base in shadow */}
      <path d="M -150 -40 Q -110 -60 -60 -52 M 40 -120 Q 70 -100 64 -60 Q 60 -30 80 -6 M -200 -100 Q -186 -130 -150 -140" fill="none" stroke={dark} strokeWidth={5} opacity={0.6} strokeLinecap="round" />
      {[[-90, -120, 9], [120, -90, 7], [-30, -80, 6], [180, -60, 8], [-170, -60, 6]].map(([px, py, r], i) => <ellipse key={i} cx={px} cy={py} rx={r} ry={r * 0.6} fill={dark} opacity={0.45} />)}
      {[[-120, -175, 26], [150, -170, 18]].map(([px, py, r], i) => <ellipse key={`l${i}`} cx={px} cy={py} rx={r} ry={r * 0.35} fill="#6E7C5A" opacity={0.45} />)}
      <path d="M -262 0 Q -120 -40 250 0 Z" fill="#000" opacity={0.25} />
      <path d="M -60 -210 Q 60 -222 150 -180 Q 250 -130 262 -50" fill="none" stroke="#DCE4F4" strokeWidth={6} opacity={0.55} strokeLinecap="round" />
      <path d={d} fill="none" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    </g>
  );
};

/* ---------------- the cup (Matt 26:39) — seen as a vision above Him: a plain bronze cup of dark wine ---------------- */
export const Cup: React.FC<{x: number; y: number; s?: number; o?: number; t: number}> = ({x, y, s = 1, o = 1, t}) => {
  const id = uidOf();
  if (o <= 0.01) return null;
  const bob = Math.sin(t * 1.3) * 6;
  return (
    <g transform={`translate(${x} ${y + bob}) scale(${s})`} opacity={o}>
      <defs>
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#4A3420" /><stop offset="0.35" stopColor="#8A6A3A" /><stop offset="0.6" stopColor="#C9A060" /><stop offset="0.8" stopColor="#7A5A30" /><stop offset="1" stopColor="#3A2818" /></linearGradient>
        <radialGradient id={`${id}h`}><stop offset="0" stopColor="#B8C8F0" stopOpacity={0.35} /><stop offset="1" stopColor="#B8C8F0" stopOpacity={0} /></radialGradient>
      </defs>
      <ellipse cx={0} cy={-10} rx={230} ry={190} fill={`url(#${id}h)`} />
      {/* bowl, stem, foot */}
      <path d="M -120 -80 Q -118 40 -20 70 L -16 120 Q -70 132 -76 150 L 76 150 Q 70 132 16 120 L 20 70 Q 118 40 120 -80 Z" fill={`url(#${id}b)`} stroke={INK} strokeWidth={7} strokeLinejoin="round" />
      <ellipse cx={0} cy={-80} rx={120} ry={26} fill="#5A3E22" stroke={INK} strokeWidth={7} />
      {/* dark wine inside, a cold glint */}
      <ellipse cx={0} cy={-76} rx={104} ry={19} fill="#2A0C10" />
      <path d="M -50 -82 Q 0 -90 50 -82" fill="none" stroke="#C8B8D8" strokeWidth={4} opacity={0.5} strokeLinecap="round" />
      <path d="M 70 -60 Q 78 0 40 48" fill="none" stroke="#F4E2B0" strokeWidth={7} opacity={0.55} strokeLinecap="round" />
    </g>
  );
};

/* ---------------- a gnarled olive tree (Gethsemane = "oil press"; the garden's olives are famous for their twisted trunks) ---------------- */
export const GnarledOlive: React.FC<{x: number; y: number; s?: number; t: number; seed?: string; moonX?: number; night?: boolean; flip?: boolean}> = ({x, y, s = 1, t, seed = 'ol', moonX = 800, night = true, flip}) => {
  const id = uidOf();
  const trunk = night ? '#2E2A2C' : '#5E4E3E', rim = night ? '#9AA6C2' : '#C8B48A';
  const fol = night ? ['#141E22', '#24342F', '#465A52', '#7A8E88'] : ['#33402E', '#4E5E42', '#76866A', '#A6B49A'];
  const litSide = moonX > x ? 1 : -1;
  const clumps = Array.from({length: 46}).map((_, i) => {
    const a = rnd(`${seed}a${i}`) * Math.PI;
    const rr = 0.35 + 0.65 * Math.sqrt(rnd(`${seed}r${i}`));
    return {cx: Math.cos(a) * 290 * rr * (rnd(`${seed}w${i}`) > 0.5 ? 1 : -1), cy: -300 - Math.sin(a) * 170 * rr, r: 44 + rnd(`${seed}s${i}`) * 40, h: rr};
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <ellipse cx={0} cy={6} rx={220} ry={24} fill="#05070C" opacity={0.35} />
      {/* twisted twin trunk with hollows */}
      <path d="M -130 4 Q -86 -20 -70 -70 Q -60 -130 -40 -170 Q -90 -220 -170 -280 L -146 -300 Q -80 -250 -26 -210 Q -14 -270 -20 -350 L 14 -352 Q 18 -270 20 -214 Q 70 -260 130 -300 L 150 -280 Q 90 -226 50 -170 Q 66 -120 74 -66 Q 86 -16 134 4 Z" fill={trunk} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -24 -40 Q -10 -90 -30 -130 M 30 -60 Q 40 -100 24 -140" fill="none" stroke="#0A0A0C" strokeWidth={9} strokeLinecap="round" opacity={0.6} />
      <ellipse cx={6} cy={-96} rx={14} ry={26} fill="#08080A" opacity={0.75} />
      <path d={litSide > 0 ? 'M 134 4 Q 86 -16 74 -66 Q 66 -120 50 -170 Q 90 -226 150 -280' : 'M -130 4 Q -86 -20 -70 -70 Q -60 -130 -40 -170 Q -90 -220 -170 -280'} fill="none" stroke={rim} strokeWidth={5} opacity={0.55} />
      {/* foliage: clumps sway by height (base → tip), shade → mid → lit toward the moon */}
      {[0, 1, 2, 3].map((layer) => clumps.map((c, i) => {
        if ((i % 4) !== layer && layer < 3) return null;
        const sw = Math.sin(t * 1.1 + c.cx * 0.01 + rnd(`${seed}p${i}`) * 6) * 6 * c.h + Math.sin(t * 0.37) * 4 * c.h;
        const dx = layer === 3 ? litSide * 10 : layer === 0 ? -litSide * 8 : 0, dy = layer === 3 ? -10 : layer === 0 ? 10 : 0;
        const r = layer === 3 ? c.r * 0.55 : c.r;
        if (layer === 3 && Math.sign(c.cx) !== litSide && rnd(`${seed}q${i}`) > 0.25) return null;
        return <ellipse key={`${layer}-${i}`} cx={c.cx + dx + sw} cy={c.cy + dy} rx={r} ry={r * 0.62} fill={fol[layer]} />;
      }))}
      {/* silver leaf glints */}
      {clumps.filter((_, i) => i % 3 === 0).map((c, i) => <path key={i} d={`M ${c.cx - 10} ${c.cy - 8} l 14 -4`} stroke={fol[3]} strokeWidth={3} opacity={0.7 + 0.3 * Math.sin(t * 3 + i)} />)}
      <defs />
      <g id={id} />
    </g>
  );
};

/* ---------------- the moon (Passover = full moon) and the cloud that crosses it ---------------- */
export const Moon: React.FC<{x: number; y: number; r?: number; cover?: number; t: number}> = ({x, y, r = 56, cover = 0, t}) => {
  const id = uidOf();
  const cx = x + lin(-r * 6, 0, cover) + Math.sin(t * 0.3) * 4;
  return (
    <g>
      <defs><radialGradient id={`${id}g`}><stop offset="0" stopColor="#DCE4FF" stopOpacity={0.5} /><stop offset="0.3" stopColor="#A8B8E8" stopOpacity={0.18} /><stop offset="1" stopColor="#A8B8E8" stopOpacity={0} /></radialGradient>
        <filter id={`${id}b`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={10} /></filter></defs>
      <circle cx={x} cy={y} r={r * 7 * (1 - 0.55 * cover)} fill={`url(#${id}g)`} />
      <circle cx={x} cy={y} r={r} fill="#F2F4FA" />
      {[[-0.32, -0.22, 0.24], [0.28, 0.12, 0.17], [-0.04, 0.38, 0.13], [0.36, -0.36, 0.09]].map(([dx, dy, rr], i) => <circle key={i} cx={x + dx * r} cy={y + dy * r} r={rr * r} fill="#C9CEDE" opacity={0.65} />)}
      {/* the veil cloud: slides over the moon as `cover` → 1 */}
      <g filter={`url(#${id}b)`} opacity={0.96 * Math.min(1, cover * 4)}>
        <ellipse cx={cx} cy={y + r * 0.1} rx={r * 3.4} ry={r * 0.95} fill="#1A2238" />
        <ellipse cx={cx - r * 1.2} cy={y - r * 0.4} rx={r * 1.5} ry={r * 0.8} fill="#1E2840" />
        <ellipse cx={cx + r * 1.4} cy={y - r * 0.2} rx={r * 1.6} ry={r * 0.85} fill="#1C2440" />
      </g>
      <path d={`M ${cx - r * 3.2} ${y - r * 0.55} Q ${cx} ${y - r * 1.25} ${cx + r * 3.2} ${y - r * 0.5}`} fill="none" stroke="#7A88B8" strokeWidth={4} opacity={0.35 * cover} />
    </g>
  );
};

/* ---------------- Jerusalem across the Kidron valley at night: walls, gate, the Temple on its platform ---------------- */
export const JerusalemFar: React.FC<{x: number; y: number; s?: number; t: number; torches?: number}> = ({x, y, s = 1, t, torches = 0}) => {
  const id = uidOf();
  const wallC = '#3A4462', wallLit = '#56628A', dark = '#1A2036';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* the hill the city stands on */}
      <path d="M -700 40 Q -420 -40 -100 -50 Q 260 -60 700 30 L 700 200 L -700 200 Z" fill="#161C30" />
      {/* the Temple platform (Herodian retaining wall) and sanctuary */}
      <rect x={-470} y={-120} width={430} height={90} fill={wallC} />
      <AshlarWall x={-470} y={-120} w={430} h={90} style="herodian" course={18} col="#4A5476" light="right" seed="tm" grime={0.2} outline={1} tex={false} />
      <rect x={-460} y={-150} width={410} height={30} fill={wallLit} stroke={dark} strokeWidth={2} />
      {Array.from({length: 18}).map((_, i) => <rect key={i} x={-455 + i * 23} y={-148} width={8} height={26} fill={dark} opacity={0.7} />)}
      <path d="M -310 -150 L -310 -300 L -190 -300 L -190 -150 Z" fill="#6A76A0" stroke={dark} strokeWidth={3} />
      <path d="M -330 -300 L -170 -300 L -170 -320 L -330 -320 Z" fill="#8A96C0" stroke={dark} strokeWidth={3} />
      <rect x={-266} y={-260} width={32} height={110} fill="#1A1E2E" />
      <rect x={-310} y={-300} width={120} height={8} fill="#C9B47A" opacity={0.6} />
      {/* city wall with towers and a gate (torchlight in the gate) */}
      <rect x={-40} y={-90} width={640} height={70} fill={wallC} stroke={dark} strokeWidth={2} />
      {[-20, 120, 260, 400, 540].map((tx, i) => <g key={i}><rect x={tx} y={-130} width={54} height={110} fill={wallLit} stroke={dark} strokeWidth={2} />{[0, 1, 2].map((k) => <rect key={k} x={tx + 4 + k * 17} y={-140} width={10} height={12} fill={wallLit} />)}</g>)}
      <path d="M 300 -20 L 300 -64 Q 320 -84 340 -64 L 340 -20 Z" fill="#E8A040" opacity={0.85} />
      <Glow x={320} y={-40} r={70} o={0.6} col="#FFB050" />
      {/* roofs above the wall, a few lamp-lit windows */}
      {Array.from({length: 14}).map((_, i) => {
        const hx = -20 + i * 44, hh = 30 + rnd(`jr${i}`) * 50;
        return <g key={i}><rect x={hx} y={-90 - hh} width={40} height={hh} fill={i % 2 ? '#2A3250' : '#323A5C'} />{rnd(`jw${i}`) > 0.55 && <rect x={hx + 14} y={-90 - hh + 12} width={8} height={10} fill="#FFC870" opacity={0.6 + 0.3 * Math.sin(t * 2 + i)} />}</g>;
      })}
      {/* the arrest party: torches leaving the gate and winding down into the valley (John 18:3) */}
      {torches > 0 && Array.from({length: 9}).map((_, i) => {
        const k = cl(torches * 1.4 - i * 0.08);
        if (k <= 0) return null;
        const px = 320 - k * 260 - i * 6, py = -24 + k * 150 + Math.sin(i) * 8;
        return <g key={i}><circle cx={px} cy={py} r={6} fill="#FFD27A" /><Glow x={px} y={py} r={34} o={0.7} col="#FF9A40" /></g>;
      })}
      <g id={id} />
    </g>
  );
};

/* ---------------- the disciples asleep under an olive (Matt 26:40) — wrapped in their cloaks, heads on their arms ---------------- */
export const Sleepers: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[{dx: 0, c: '#3A4A6A', h: '#2A2018', b: '#5A4636'}, {dx: 150, c: '#5A3A30', h: '#B8B0A0', b: '#C8C0B0'}, {dx: 300, c: '#3E5A4A', h: '#3A2A1E', b: '#3A2A1E'}].map((p, i) => {
      const br = 1 + 0.03 * Math.sin(t * 1.4 + i * 2);
      return (
        <g key={i} transform={`translate(${p.dx} ${i % 2 ? 10 : 0})`}>
          <ellipse cx={20} cy={8} rx={110} ry={14} fill="#05070C" opacity={0.35} />
          <path d={`M -80 4 Q -70 ${-46 * br} 0 ${-50 * br} Q 80 ${-56 * br} 110 -10 Q 116 6 100 8 L -76 8 Z`} fill={p.c} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M -40 -20 Q 10 ${-36 * br} 70 -24`} fill="none" stroke="#000" strokeWidth={5} opacity={0.3} />
          <circle cx={-86} cy={-22} r={26} fill="#C9946A" stroke={INK} strokeWidth={5} />
          <path d="M -110 -30 Q -92 -54 -64 -38 Q -70 -22 -76 -12 Q -96 -6 -110 -30 Z" fill={p.h} stroke={INK} strokeWidth={4} />
          <path d="M -104 -10 Q -90 6 -72 -4" fill="none" stroke={p.b} strokeWidth={10} strokeLinecap="round" />
          <path d="M -96 -24 Q -90 -20 -84 -24" fill="none" stroke={INK} strokeWidth={3} />
        </g>
      );
    })}
  </g>
);

/* ---------------- the whole night garden: sky + moon + clouds + city + hills + olives + ground ----------------
   H = horizon (screen y). cover: cloud over the moon (0..1). torch: the arrest party's torchlight entering (0..1).
   beam: broad light from above ("He was heard"), never a ring at His head. */
export const NightGarden: React.FC<{t: number; H?: number; moon?: {x: number; y: number; r?: number}; cover?: number; torch?: number; beam?: number;
  city?: {x: number; y: number; s: number} | null; torches?: number; sleepers?: {x: number; y: number; s: number} | null; trees?: 'wide' | 'close' | 'none'}> =
  ({t, H = 1180, moon = {x: 790, y: 360, r: 56}, cover = 0, torch = 0, beam = 0, city = {x: 540, y: 1150, s: 0.55}, torches = 0, sleepers = null, trees = 'wide'}) => {
  const id = uidOf();
  const dim = 0.35 * cover;
  return (
    <g>
      <TimeSky tod="night" t={t} horizon={H} sunX={moon.x} sunY={moon.y} seed="gs" />
      <Moon x={moon.x} y={moon.y} r={moon.r ?? 56} cover={cover} t={t} />
      <CloudBank tod="night" t={t} y={H - 640} n={4} s={0.9} sunX={moon.x} wind={7} depth={0.55} seed="gc1" o={0.85} />
      {city && <JerusalemFar x={city.x} y={city.y} s={city.s} t={t} torches={torches} />}
      <Ridges y={H - 10} layers={2} amp={70} spacing={26} near="#121828" haze={SKY.night.horizon} sunX={moon.x} kind="hills" seed="gr" rim="#8090C0" />
      <Fog t={t} y={H - 30} h={70} n={6} col="#6070A0" o={0.25} speed={6} seed="gf" />
      {/* the slope of the Mount of Olives */}
      <defs><linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1C2630" /><stop offset="1" stopColor="#0A0E14" /></linearGradient></defs>
      <path d={`M -300 ${H + 20} Q 300 ${H - 20} 700 ${H + 10} Q 1000 ${H + 20} 1380 ${H - 10} L 1380 2400 L -300 2400 Z`} fill={`url(#${id}g)`} />
      <TexRect x={-300} y={H} w={1680} h={1400} name="grass_dry" s={0.9} blend="multiply" o={0.45} />
      {trees === 'wide' && <g>
        {[[90, H + 70, 0.55, 'b1'], [330, H + 40, 0.45, 'b2'], [760, H + 50, 0.5, 'b3'], [1000, H + 80, 0.6, 'b4']].map(([tx, ty, ts, sd]) => <GnarledOlive key={sd as string} x={tx as number} y={ty as number} s={ts as number} t={t} seed={sd as string} moonX={moon.x} />)}
      </g>}
      {sleepers && <Sleepers x={sleepers.x} y={sleepers.y} s={sleepers.s} t={t} />}
      {trees !== 'none' && <g>
        <GnarledOlive x={-40} y={H + 520} s={1.25} t={t} seed="f1" moonX={moon.x} />
        <GnarledOlive x={1110} y={H + 470} s={1.15} t={t} seed="f2" moonX={moon.x} flip />
      </g>}
      {/* torchlight entering from the right through the trees (hue stays on the background; characters untouched) */}
      {torch > 0 && <g style={{mixBlendMode: 'screen'}}>
        <Glow x={1200} y={H + 250} r={900 * torch} o={0.9 * torch} col="#FF8A30" />
        <Glow x={1120} y={H + 120} r={420 * torch} o={torch} col="#FFB050" />
      </g>}
      {beam > 0 && <g style={{mixBlendMode: 'screen'}} opacity={beam}>
        <defs><linearGradient id={`${id}bm`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#DDE6FF" stopOpacity={0.55} /><stop offset="1" stopColor="#DDE6FF" stopOpacity={0} /></linearGradient></defs>
        <path d={`M ${moon.x - 120} -200 L ${moon.x + 120} -200 L 900 ${H + 700} L 180 ${H + 700} Z`} fill={`url(#${id}bm)`} />
      </g>}
      {dim > 0 && <rect x={-400} y={-400} width={1880} height={2720} fill="#000" opacity={dim} />}
    </g>
  );
};

/* ---------------- Paul's room: plastered ashlar, an arched window (night → dawn), a clay lamp, the thorn's shadow ---------------- */
export const PaulRoom: React.FC<{t: number; dawn?: number; lamp?: number; thorn?: number; shafts?: number}> = ({t, dawn = 0, lamp = 1, thorn = 0, shafts = 0}) => {
  const id = uidOf();
  const sky0 = mixc('#0E1430', '#E8B07A', dawn), sky1 = mixc('#1E2850', '#FFE2B0', dawn);
  return (
    <g>
      <AshlarWall x={-200} y={-200} w={1480} h={1700} style="roman" course={86} col="#9A7E5E" light="left" seed="pw" grime={0.6} />
      {/* window */}
      <defs><linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky0} /><stop offset="1" stopColor={sky1} /></linearGradient></defs>
      <rect x={640} y={380} width={250} height={380} fill={`url(#${id}w)`} />
      <path d="M 640 380 A 125 125 0 0 1 890 380 Z" fill={`url(#${id}w)`} />
      {dawn > 0.05 && <circle cx={790} cy={700} r={36} fill="#FFF2C8" opacity={dawn} />}
      <path d={`M 640 700 Q 720 660 800 690 Q 850 705 890 680 L 890 760 L 640 760 Z`} fill={mixc('#0A0E1C', '#7A5A4A', dawn)} />
      <rect x={640} y={740} width={250} height={26} fill="#C8B08A" stroke={INK} strokeWidth={4} />
      <Arch cx={765} ySpring={380} span={250} thick={50} n={11} col="#B89A74" light="left" />
      {/* the thorn's shadow creeping across the wall (2 Cor 12:7 — its nature isn't said; it is shown only as a shadow) */}
      {thorn > 0 && <g opacity={0.55}>
        <path d="M 1100 520 Q 900 560 760 680 Q 620 800 420 840 Q 260 870 120 960" fill="none" stroke="#1A100A" strokeWidth={16} strokeLinecap="round" pathLength={1} strokeDasharray={`${thorn} 1`} />
        {Array.from({length: 14}).map((_, i) => {
          const u = i / 14;
          if (u > thorn) return null;
          const px = 1100 - u * 980, py = 520 + u * 440 + Math.sin(u * 6) * 30;
          return <path key={i} d={`M ${px} ${py} l ${i % 2 ? 26 : -20} ${i % 2 ? -34 : 30} l 10 4 Z`} fill="#1A100A" />;
        })}
      </g>}
      {/* floor */}
      <rect x={-200} y={1500} width={1480} height={700} fill="#4A3A2A" />
      <AshlarWall x={-200} y={1500} w={1480} h={700} style="roman" course={120} col="#5E4A36" light="left" seed="pf" grime={0.3} />
      {/* ledge + lamp */}
      <path d="M 70 1186 L 70 1040 Q 210 960 350 1040 L 350 1186 Z" fill="#2A1E14" stroke={INK} strokeWidth={5} />
      <path d="M 70 1040 Q 210 960 350 1040 L 350 1070 Q 210 1000 70 1070 Z" fill="#000" opacity={0.35} />
      <rect x={52} y={1180} width={316} height={34} fill="#8A7050" stroke={INK} strokeWidth={4} />
      <g transform="translate(296 1180)"><rect x={-34} y={-30} width={68} height={30} rx={3} fill="#6A3A22" stroke={INK} strokeWidth={4} /><rect x={-30} y={-20} width={60} height={8} fill="#E6D6B0" /></g>
      <OilLamp x={200} y={1176} s={0.85} t={t} lit={lamp} />
      <Glow x={240} y={1130} r={520 * (0.5 + 0.5 * lamp)} o={0.55 * lamp} col="#FFB060" />
      {shafts > 0 && <LightShafts t={t} x={640} y={330} w={250} h={430} dx={-0.5} dy={1} len={1500} o={0.38 * shafts} col="#FFE2B0" bars={0} dust={36} />}
    </g>
  );
};
export const PaulLampFlame: React.FC<{t: number; lamp?: number}> = ({t, lamp = 1}) => <Flame x={258} y={1130} s={0.9 * (0.4 + 0.6 * lamp)} t={t} o={lamp} />;

/* ---------------- the garden tomb: a doorway cut in the rock, a round stone in its channel (John 19:41; Mark 15:46) ---------------- */
const HILL = 'M -300 1500 L -300 860 Q -160 760 0 770 Q 120 730 220 750 Q 380 690 520 700 Q 680 680 820 740 Q 960 770 1100 820 Q 1240 860 1380 920 L 1380 1500 Z';
export const GardenTomb: React.FC<{t: number; roll: number; light?: number; dawn?: number}> = ({t, roll, light = 0, dawn = 0}) => {
  const id = uidOf();
  const sx = lin(330, 560, roll);           // stone centre: 330 = rolled aside, 560 = covering the door
  const rot = (sx - 330) / 170 * 57;
  const rockLit = mixc('#3E4458', '#B8A486', dawn), rockDark = mixc('#161A26', '#5A4A3A', dawn);
  return (
    <g>
      <TimeSky tod={dawn > 0.5 ? 'dawn' : 'night'} t={t} horizon={900} sunX={900} sunY={980} seed="ts" />
      {/* the rock hillside: natural limestone with bedding lines, scrub on the crest (no masonry) */}
      <defs><linearGradient id={`${id}r`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor={rockLit} /><stop offset="1" stopColor={rockDark} /></linearGradient></defs>
      <path d={HILL} fill={`url(#${id}r)`} stroke={INK} strokeWidth={6} />
      <TexPath d={HILL} name="grime" s={1.4} blend="multiply" o={0.55} />
      <TexPath d={HILL} name="cracks" s={1.1} blend="multiply" o={0.3} />
      {[[-300, 900, 620, 0], [-200, 1010, 560, 1], [760, 900, 700, 2], [-260, 1120, 560, 3], [760, 1040, 640, 4], [-300, 1240, 600, 5], [780, 1220, 620, 6]].map(([x, y, w, k]) => (
        <path key={k} d={`M ${x} ${y} q ${w * 0.25} ${-14 + (k % 3) * 8} ${w * 0.5} -4 t ${w * 0.5} 6`} fill="none" stroke={rockDark} strokeWidth={5} opacity={0.55} strokeLinecap="round" />
      ))}
      {[[-160, 790, 1], [80, 750, 0.8], [700, 720, 1.1], [980, 820, 0.9], [1200, 880, 1]].map(([bx, by, bs], i) => (
        <g key={i} transform={`translate(${bx} ${by}) scale(${bs})`}>
          {[[-50, 0, 46], [0, -24, 56], [52, -4, 44], [20, 10, 40]].map(([cx, cy, r], j) => <ellipse key={j} cx={cx + Math.sin(t * 1.2 + i + j) * 3} cy={cy} rx={r} ry={r * 0.7} fill={j === 1 ? mixc('#2E3A3A', '#6A7A52', dawn) : mixc('#1A2424', '#4E5E3E', dawn)} />)}
        </g>
      ))}
      {/* the doorway cut into the rock face: a smoothed, recessed panel around a LOW door (John 20:5, "stooping down") */}
      <path d="M 396 1320 L 392 1010 Q 400 960 450 950 L 680 946 Q 726 954 730 1004 L 726 1320 Z" fill={mixc('#353B4C', '#A08C70', dawn)} stroke={INK} strokeWidth={5} />
      <path d="M 392 1010 Q 400 960 450 950 L 680 946 Q 726 954 730 1004 L 730 1030 Q 560 1000 392 1036 Z" fill="#000" opacity={0.35} />
      <TexPath d="M 396 1320 L 392 1010 Q 400 960 450 950 L 680 946 Q 726 954 730 1004 L 726 1320 Z" name="grime" s={1} blend="multiply" o={0.4} />
      <path d="M 492 1320 L 492 1130 L 628 1130 L 628 1320 Z" fill="#05060A" />
      <path d="M 492 1130 L 628 1130 L 628 1148 L 492 1148 Z" fill="#000" opacity={0.6} />
      {light > 0 && <g style={{mixBlendMode: 'screen'}}>
        <path d="M 492 1320 L 492 1130 L 628 1130 L 628 1320 Z" fill="#FFE8A8" opacity={light} />
        <path d={`M 492 1320 L 628 1320 L ${900 + 300 * light} 1900 L ${220 - 300 * light} 1900 Z`} fill="#FFE2A0" opacity={0.5 * light} />
        <Glow x={560} y={1200} r={700 * light} o={light} col="#FFD27A" />
      </g>}
      {/* channel for the stone */}
      <rect x={140} y={1316} width={720} height={26} fill="#0C0E14" stroke={INK} strokeWidth={4} />
      {/* the round stone (thick disc) */}
      <g transform={`translate(${sx} 1190)`}>
        <ellipse cx={14} cy={10} rx={150} ry={150} fill="#141820" />
        <g transform={`rotate(${rot})`}>
          <circle cx={0} cy={0} r={150} fill={mixc('#5A6070', '#C9B494', dawn)} stroke={INK} strokeWidth={6} />
          <circle cx={0} cy={0} r={150} fill="none" stroke="#000" strokeWidth={22} opacity={0.18} />
          <path d="M -70 -90 Q -20 -110 40 -96 M 60 40 Q 80 80 50 110 M -100 30 Q -96 70 -60 96" fill="none" stroke="#2A2E38" strokeWidth={5} opacity={0.6} />
        </g>
        <path d="M -110 -100 A 150 150 0 0 1 120 -90" fill="none" stroke="#E0E4F0" strokeWidth={5} opacity={0.35 + 0.3 * dawn} />
      </g>
      {/* the garden in front: grass, low plants, an olive branch */}
      <path d="M -300 1330 Q 540 1300 1380 1340 L 1380 2400 L -300 2400 Z" fill={mixc('#141C1C', '#4A5A3A', dawn)} />
      <TexRect x={-300} y={1330} w={1680} h={1100} name={dawn > 0.5 ? 'grass_dawn' : 'grass'} s={0.9} blend="multiply" o={0.6} />
      {Array.from({length: 40}).map((_, i) => {
        const gx = rnd(`gb${i}`) * 1080, gy = 1360 + rnd(`gy${i}`) * 420, hh = 30 + rnd(`gh${i}`) * 50, sw = Math.sin(t * 1.5 + i) * 6;
        return <path key={i} d={`M ${gx} ${gy} q ${sw} ${-hh / 2} ${sw * 1.5} ${-hh}`} stroke={mixc('#22302A', '#6A7A4A', dawn)} strokeWidth={5} fill="none" strokeLinecap="round" />;
      })}
      {dawn > 0.4 && Array.from({length: 10}).map((_, i) => <circle key={i} cx={rnd(`fl${i}`) * 1080} cy={1400 + rnd(`fy${i}`) * 300} r={7} fill={i % 2 ? '#F2E6C8' : '#E8B0B8'} opacity={dawn} />)}
      <GnarledOlive x={1080} y={1900} s={1.2} t={t} seed="tomb" moonX={300} night={dawn < 0.5} flip />
      <g id={`${id}e`} />
      {/* a whisper of fbm noise for the rock's edge dust */}
      {Array.from({length: 8}).map((_, i) => <circle key={`d${i}`} cx={480 + fbm1(t * 0.2 + i, 'tdx') * 200} cy={1250 - i * 30} r={2} fill="#E8E0D0" opacity={0.25 * light} />)}
    </g>
  );
};

/* ---------------- a foreground olive branch hanging into frame (framing element, slightly out of focus) ----------------
   Olive leaves are narrow and lance-shaped, dark green above with a silver underside that catches the moon. */
export const OliveBranch: React.FC<{x: number; y: number; s?: number; t: number; flip?: boolean; rot?: number; seed?: string; blur?: number; lit?: number}> =
  ({x, y, s = 1, t, flip, rot = 0, seed = 'ob', blur = 2.5, lit = 1}) => {
  const id = uidOf();
  const sway = Math.sin(t * 0.8 + rnd(seed) * 6) * 2.2 + Math.sin(t * 2.1) * 0.6;
  const pts = (u: number) => [u * 560, 40 * Math.sin(u * 2.4) + u * u * 210];
  const leaves = Array.from({length: 34}).map((_, i) => {
    const u = 0.06 + (i / 34) * 0.94;
    const [px, py] = pts(u);
    const side = i % 2 ? 1 : -1;
    const a = 30 + side * (38 + rnd(`${seed}a${i}`) * 22) + Math.sin(t * 3 + i) * 3;
    return {px, py, a, len: 52 + rnd(`${seed}l${i}`) * 26, silver: rnd(`${seed}s${i}`) > 0.55};
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s}) rotate(${rot + sway})`}>
      <defs><filter id={`${id}f`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation={blur} /></filter></defs>
      <g filter={blur > 0 ? `url(#${id}f)` : undefined}>
        <path d={`M ${pts(0).join(' ')} ${Array.from({length: 12}).map((_, k) => 'L ' + pts((k + 1) / 12).join(' ')).join(' ')}`} fill="none" stroke="#141010" strokeWidth={16} strokeLinecap="round" />
        {leaves.map((l, i) => (
          <g key={i} transform={`translate(${l.px} ${l.py}) rotate(${l.a})`}>
            <path d={`M 0 0 Q ${l.len * 0.5} ${-l.len * 0.16} ${l.len} 0 Q ${l.len * 0.5} ${l.len * 0.16} 0 0 Z`} fill={l.silver ? mixc('#2A3832', '#8C9C98', 0.5 * lit) : '#121C18'} />
            <path d={`M 4 0 L ${l.len - 6} 0`} stroke="#0A100C" strokeWidth={2} opacity={0.6} />
          </g>
        ))}
        {/* a few small olives */}
        {[0.4, 0.62, 0.8].map((u, k) => { const [px, py] = pts(u); return <ellipse key={k} cx={px + 8} cy={py + 18} rx={10} ry={13} fill="#1E1A2A" />; })}
      </g>
    </g>
  );
};

/* ---------------- a low wooden chest in Paul's room: he kneels behind it, his clasped hands resting on the lid ---------------- */
export const WoodChest: React.FC<{x: number; y: number; s?: number; lamp?: number}> = ({x, y, s = 1, lamp = 1}) => {
  const id = uidOf();
  const wood = '#6A4A2E', dark = '#3E2A1A', lit = mixc('#8A6440', '#B48A58', lamp * 0.6);
  const front = 'M -230 -150 L 230 -150 L 230 0 L -230 0 Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={260} ry={20} fill="#05070C" opacity={0.45} />
      {/* lid (seen slightly from above) */}
      <path d="M -246 -150 L -214 -196 L 214 -196 L 246 -150 Z" fill={lit} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <TexPath d="M -246 -150 L -214 -196 L 214 -196 L 246 -150 Z" name="wood" s={0.5} blend="multiply" o={0.45} />
      <path d={front} fill={wood} stroke={INK} strokeWidth={6} />
      <TexPath d={front} name="wood" s={0.5} blend="multiply" o={0.55} />
      <path d="M 120 -150 L 230 -150 L 230 0 L 120 0 Z" fill={dark} opacity={0.35} />
      <path d="M -246 -150 L 246 -150 L 246 -132 L -246 -132 Z" fill={dark} stroke={INK} strokeWidth={4} />
      {/* iron bands + a hasp */}
      {[-150, 150].map((bx) => <rect key={bx} x={bx - 14} y={-150} width={28} height={150} fill="#3A3634" stroke={INK} strokeWidth={4} />)}
      {[-150, 150].flatMap((bx) => [-120, -60, -20].map((by) => <circle key={`${bx}${by}`} cx={bx} cy={by} r={4} fill="#8A8480" />))}
      <path d="M -20 -132 L 20 -132 L 20 -86 Q 0 -74 -20 -86 Z" fill="#3A3634" stroke={INK} strokeWidth={4} />
      <rect x={-230} y={-8} width={460} height={8} fill="#000" opacity={0.3} />
      <defs><linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFC46A" stopOpacity={0.18 * lamp} /><stop offset="1" stopColor="#FFC46A" stopOpacity={0} /></linearGradient></defs>
      <path d="M -246 -150 L -214 -196 L 214 -196 L 246 -150 Z" fill={`url(#${id}l)`} />
    </g>
  );
};
