/* "Santa Claus was a real man" — sets and props (2D painted sets drawn in world space inside <Cam>).
   Object cards (object-truth, docs/santa/script.md):
   · the CRYPT of San Nicola, Bari (1087–1197): a low Romanesque crypt — squat columns with carved capitals carrying groin
     vaults, the tomb under the altar behind a bronze grille, oil lamps and candles, worn stone floor.
   · MYRA in Lycia (c. 300): a Roman provincial town between steep limestone mountains and the sea (port at Andriake) —
     whitewashed / ochre houses with RED TILED pitched roofs (not Judean flat roofs), a theatre cut into the hill, rock-cut
     Lycian tombs with temple fronts in the cliff, a timber-roofed basilica (no domes yet), cypresses, fishing boats.
   · a poor man's house at night: one room, rubble walls under plaster, a timber-shuttered window opening high in the wall,
     one clay oil lamp (flame at the nozzle), a bare table, an empty chest, straw mats.
   · a money POUCH: a leather/cloth bag gathered by a cord at the neck, heavy (it lands with a thump and slumps), gold solidi
     spilling out (4th-c. gold coins: small, thick, bright).
   · the skull: drawn plainly in ivory and ink like an anatomy plate (no gore), the nasal opening slightly off-centre (the
     healed break the reconstruction found). */
import React from 'react';
import {TexPath, TexRect} from '../components/Tex';
import {Flame} from '../moral/MoralProps';
import {HerodianLamp, LampGlow} from '../props/Period1st';

export const INK = '#1B1611';
export const cl = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const sm = (u: number) => { const k = cl(u); return k * k * (3 - 2 * k); };
export const lerp = (a: number, b: number, k: number) => a + (b - a) * cl(k);
export const rnd = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const FONT = "'Montserrat', 'Arial Black', sans-serif";
export const SERIF = "'EB Garamond', 'Times New Roman', serif";

/* ============================== the 4th-century church apse (behind Nicholas after the hook transformation) ============================== */
export const Apse: React.FC<{t: number}> = ({t}) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2800} fill="#3A2618" />
    <TexRect x={-400} y={-400} w={1880} h={2800} name="stone_ashlar" s={1.2} blend="multiply" o={0.55} />
    {/* the apse: a half-dome over a curved wall, gold mosaic with a plain cross (4th c.: a jewelled Greek cross, as at
        Santa Pudenziana, c. 400) */}
    <path d="M 40 1900 L 40 900 Q 40 380 540 330 Q 1040 380 1040 900 L 1040 1900 Z" fill="#6A4A2A" stroke={INK} strokeWidth={10} />
    <path d="M 90 1900 L 90 910 Q 90 430 540 385 Q 990 430 990 910 L 990 1900 Z" fill="#B88A3A" />
    <TexPath d="M 90 1900 L 90 910 Q 90 430 540 385 Q 990 430 990 910 L 990 1900 Z" name="gold" s={0.7} blend="multiply" o={0.75} />
    <path d="M 90 910 Q 90 430 540 385 Q 990 430 990 910 Z" fill="#000" opacity={0.18} />
    <g transform="translate(540 600) scale(0.85)">
      <path d="M -26 -190 L 26 -190 L 26 -46 L 150 -46 L 150 6 L 26 6 L 26 230 L -26 230 L -26 6 L -150 6 L -150 -46 L -26 -46 Z" fill="#E8C870" stroke="#7A5418" strokeWidth={8} />
      {[[0, -150], [0, 120], [-110, -20], [110, -20]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={11} fill={['#C8302A', '#2A6A9A', '#2A8A5A', '#C8302A'][i]} stroke="#7A5418" strokeWidth={3} />)}
    </g>
    {/* window light from the clerestory (key from the upper left) */}
    <path d="M -100 -200 L 260 -200 L 760 1900 L 220 1900 Z" fill="#FFE2A0" opacity={0.12} style={{mixBlendMode: 'screen'}} />
    {/* hanging lamps (polycandela) left and right */}
    {[200, 880].map((lx, i) => (
      <g key={i}>
        <line x1={lx} y1={-200} x2={lx} y2={1060 + i * 30} stroke="#3A2A1A" strokeWidth={4} />
        <ellipse cx={lx} cy={1070 + i * 30} rx={70} ry={14} fill="#8A6A2A" stroke={INK} strokeWidth={4} />
        <Flame x={lx - 34} y={1060 + i * 30} s={0.5} t={t} seed={4 + i} /><Flame x={lx} y={1058 + i * 30} s={0.55} t={t} seed={6 + i} /><Flame x={lx + 34} y={1060 + i * 30} s={0.5} t={t} seed={8 + i} />
        <LampGlow x={lx} y={1040 + i * 30} r={220} t={t} o={0.35} />
      </g>
    ))}
    <rect x={-400} y={1640} width={1880} height={800} fill="#4A3424" />
    <TexRect x={-400} y={1640} w={1880} h={800} name="flagstone" s={0.9} blend="multiply" o={0.6} />
  </g>
);

/* ============================== the crypt of San Nicola, Bari ============================== */
export const Crypt: React.FC<{t: number; glow?: number}> = ({t, glow = 1}) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2800} fill="#2A2018" />
    {/* groin vaults seen in perspective: arches receding to the back wall */}
    {[0, 1, 2].map((r) => {
      const k = 1 - r * 0.26, cy = 980 - r * 40, w = 560 * k, h = 620 * k;
      return (
        <g key={r} opacity={1 - r * 0.22}>
          <path d={`M ${540 - w} ${cy + h * 0.55} L ${540 - w} ${cy} Q ${540 - w} ${cy - h * 0.8} 540 ${cy - h * 0.85} Q ${540 + w} ${cy - h * 0.8} ${540 + w} ${cy} L ${540 + w} ${cy + h * 0.55}`}
            fill="none" stroke="#7A6A54" strokeWidth={40 * k} />
          <path d={`M ${540 - w} ${cy} Q ${540 - w} ${cy - h * 0.8} 540 ${cy - h * 0.85} Q ${540 + w} ${cy - h * 0.8} ${540 + w} ${cy}`} fill="none" stroke={INK} strokeWidth={5} />
        </g>
      );
    })}
    <TexRect x={-400} y={-400} w={1880} h={2800} name="stone_grey" s={1.1} blend="multiply" o={0.5} />
    {/* squat columns with carved capitals */}
    {[-40, 1120].map((cx, i) => (
      <g key={i}>
        <rect x={cx - 70} y={700} width={140} height={1100} fill="#8A7A64" stroke={INK} strokeWidth={6} />
        <TexRect x={cx - 70} y={700} w={140} h={1100} name="marble_grey" s={0.7} blend="multiply" o={0.6} />
        <rect x={cx - 70} y={700} width={40} height={1100} fill="#000" opacity={0.25} />
        <path d={`M ${cx - 110} 700 L ${cx + 110} 700 L ${cx + 76} 600 L ${cx - 76} 600 Z`} fill="#9A8A70" stroke={INK} strokeWidth={6} />
        {[-50, 0, 50].map((d) => <path key={d} d={`M ${cx + d - 18} 690 Q ${cx + d} 630 ${cx + d + 18} 690`} fill="none" stroke="#5A4A38" strokeWidth={5} />)}
      </g>
    ))}
    {/* the altar over the tomb; a bronze grille in front of the tomb; the inscription */}
    <g transform="translate(540 1500)">
      <rect x={-330} y={-80} width={660} height={60} fill="#C8B898" stroke={INK} strokeWidth={6} />
      <rect x={-300} y={-20} width={600} height={300} fill="#6A5A48" stroke={INK} strokeWidth={6} />
      <TexRect x={-300} y={-20} w={600} h={300} name="marble_warm" s={0.6} blend="multiply" o={0.7} />
      <rect x={-250} y={20} width={500} height={220} fill="#140E0A" />
      <ellipse cx={0} cy={200} rx={200} ry={40} fill="#FFB45A" opacity={0.25 * glow} style={{filter: 'blur(14px)'}} />
      {Array.from({length: 13}).map((_, i) => <line key={i} x1={-240 + i * 40} y1={20} x2={-240 + i * 40} y2={240} stroke="#A8823A" strokeWidth={8} />)}
      {[60, 150].map((y) => <line key={y} x1={-250} y1={y} x2={250} y2={y} stroke="#A8823A" strokeWidth={8} />)}
      <text x={0} y={-36} textAnchor="middle" fontFamily={SERIF} fontWeight={700} fontSize={40} letterSpacing={10} fill="#3A2A1A">S · NICOLAUS</text>
    </g>
    <ellipse cx={540} cy={1420} rx={760} ry={640} fill="#FFB45A" opacity={0.2 * glow} style={{filter: 'blur(40px)', mixBlendMode: 'screen'}} />
    <path d="M 380 -400 L 700 -400 L 900 1800 L 180 1800 Z" fill="#FFE2A0" opacity={0.09} style={{mixBlendMode: 'screen'}} />
    {/* candles on stands either side, oil lamps hanging */}
    {[250, 830].map((x, i) => (
      <g key={i}>
        <rect x={x - 10} y={1280} width={20} height={420} fill="#7A5A2A" stroke={INK} strokeWidth={4} />
        <rect x={x - 40} y={1690} width={80} height={20} fill="#7A5A2A" stroke={INK} strokeWidth={4} />
        <rect x={x - 12} y={1180} width={24} height={110} fill="#F4EAD0" stroke={INK} strokeWidth={3} />
        <Flame x={x} y={1180} s={0.6} t={t} seed={11 + i} />
        <LampGlow x={x} y={1160} r={340} t={t} o={0.75 * glow} />
      </g>
    ))}
    <rect x={-400} y={1780} width={1880} height={700} fill="#3A2E24" />
    <TexRect x={-400} y={1780} w={1880} h={700} name="flagstone" s={0.8} blend="multiply" o={0.6} />
  </g>
);

/* ============================== the skull (anatomy-plate style, never gory) ============================== */
/** `k` 0 → 1 draws the measurement points and lines (the 1950s survey); the nasal opening is a little off-centre */
export const Skull: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -190 -40 Q -210 -260 0 -300 Q 210 -260 190 -40 Q 186 30 150 70 Q 140 130 100 150 L 96 210 Q 60 250 0 252 Q -60 250 -96 210 L -100 150 Q -140 130 -150 70 Q -186 30 -190 -40 Z" fill="#EEE4CC" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
    <path d="M -190 -40 Q -210 -260 0 -300 Q 80 -290 140 -240" fill="none" stroke="#FFFFFF" strokeWidth={10} opacity={0.4} />
    <path d="M -150 70 Q -170 20 -180 -40" fill="none" stroke="#B8A888" strokeWidth={14} opacity={0.5} />
    {/* brow ridge, orbits */}
    <path d="M -160 -60 Q -90 -100 -20 -62 M 20 -62 Q 90 -100 160 -60" stroke={INK} strokeWidth={6} fill="none" />
    <path d="M -150 -40 Q -90 -78 -30 -40 Q -28 24 -90 34 Q -150 24 -150 -40 Z" fill="#2A2018" stroke={INK} strokeWidth={6} />
    <path d="M 30 -40 Q 90 -78 150 -40 Q 150 24 90 34 Q 28 24 30 -40 Z" fill="#2A2018" stroke={INK} strokeWidth={6} />
    {/* nasal opening, a little off-centre (the healed break) */}
    <path d="M 4 50 Q -24 100 -14 128 Q 4 138 22 126 Q 30 96 4 50 Z" fill="#2A2018" stroke={INK} strokeWidth={5} />
    {/* cheekbones, teeth */}
    <path d="M -150 70 Q -110 90 -70 76 M 150 70 Q 110 90 70 76" stroke="#8A7A5E" strokeWidth={5} fill="none" />
    <path d="M -90 170 L 90 170" stroke={INK} strokeWidth={5} />
    {Array.from({length: 9}).map((_, i) => <line key={i} x1={-80 + i * 20} y1={150} x2={-80 + i * 20} y2={192} stroke={INK} strokeWidth={3} />)}
    <path d="M -100 150 Q 0 162 100 150 M -96 210 Q 0 196 96 210" stroke={INK} strokeWidth={4} fill="none" />
    {/* the survey: points and calipers lines */}
    <g opacity={k}>
      {[[-190, -40], [190, -40], [0, -300], [0, 252], [-150, 70], [150, 70], [4, 50], [-90, -40], [90, -40]].map(([px, py], i) => (
        <circle key={i} cx={px} cy={py} r={9} fill="#3AC8F0" stroke="#FFFFFF" strokeWidth={3} />
      ))}
      <path d="M -190 -40 L 190 -40 M 0 -300 L 0 252 M -150 70 L 150 70" stroke="#3AC8F0" strokeWidth={3} strokeDasharray="12 10" />
    </g>
  </g>
);

/* ============================== MYRA by the sea (c. 300) ============================== */
const House: React.FC<{x: number; y: number; w: number; h: number; wall: string; lit?: number; t?: number; seed?: number}> = ({x, y, w, h, wall, lit = 0, seed = 0}) => (
  <g>
    <rect x={x} y={y - h} width={w} height={h} fill={wall} stroke={INK} strokeWidth={4} />
    <path d={`M ${x - 10} ${y - h + 2} L ${x + w / 2} ${y - h - w * 0.28} L ${x + w + 10} ${y - h + 2} Z`} fill="#A8462E" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {Array.from({length: Math.max(2, Math.floor(w / 18))}).map((_, i) => <line key={i} x1={x + 4 + i * 18} y1={y - h} x2={x + w / 2 + (x + 4 + i * 18 - x - w / 2) * 0.1} y2={y - h - w * 0.26} stroke="#7A2E1E" strokeWidth={2} opacity={0.5} />)}
    <rect x={x + w * 0.38} y={y - h * 0.5} width={w * 0.24} height={h * 0.5} fill="#3A2618" />
    {lit > 0 && <rect x={x + w * 0.14} y={y - h * 0.82} width={w * 0.18} height={h * 0.2} fill="#FFC870" opacity={lit * (0.7 + 0.3 * rnd(seed))} />}
  </g>
);
export const MyraTown: React.FC<{t: number; dusk?: number}> = ({t, dusk = 1}) => (
  <g>
    <defs>
      <linearGradient id="myraSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2E3A6A" /><stop offset="0.55" stopColor="#C8785A" /><stop offset="0.8" stopColor="#F2B878" /></linearGradient>
      <linearGradient id="myraSea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#E0A070" /><stop offset="0.25" stopColor="#5A6A8A" /><stop offset="1" stopColor="#24304E" /></linearGradient>
    </defs>
    <rect x={-400} y={-400} width={1880} height={1600} fill="url(#myraSky)" />
    {/* the Lycian mountains: steep limestone ridges, lit faces / shadow faces, far ones in haze */}
    <path d="M -400 900 L -260 640 L -120 720 L 20 520 L 180 690 L 300 600 L 420 760 L 520 700 L 520 1100 L -400 1100 Z" fill="#9A7A86" opacity={0.75} />
    <path d="M 300 1000 L 460 700 L 600 780 L 760 560 L 900 700 L 1020 620 L 1200 820 L 1480 760 L 1480 1100 L 300 1100 Z" fill="#8A6A7A" opacity={0.85} />
    <path d="M 760 560 L 820 760 L 700 1000 L 900 700 Z" fill="#6A4E5E" opacity={0.6} />
    <path d="M -400 1060 L -200 860 L 0 940 L 140 820 L 300 980 L 420 1100 L -400 1100 Z" fill="#7A5A58" />
    {/* rock-cut Lycian tombs in the cliff (temple fronts) */}
    {[[-140, 930], [-60, 960], [60, 900]].map(([tx, ty], i) => (
      <g key={i}><rect x={tx} y={ty} width={44} height={50} fill="#5A4040" stroke={INK} strokeWidth={3} /><path d={`M ${tx - 4} ${ty} L ${tx + 22} ${ty - 16} L ${tx + 48} ${ty} Z`} fill="#8A6A66" stroke={INK} strokeWidth={3} /><rect x={tx + 14} y={ty + 18} width={16} height={32} fill="#1A1010" /></g>
    ))}
    {/* the sea + harbour boats */}
    <rect x={-400} y={1100} width={1880} height={500} fill="url(#myraSea)" />
    {Array.from({length: 14}).map((_, i) => <path key={i} d={`M ${-300 + rnd(i) * 1500} ${1130 + rnd(i + 4) * 240} q 30 -8 60 0`} stroke="#F4C890" strokeWidth={3} fill="none" opacity={0.45} />)}
    <path d={`M 500 1104 L 560 1104 L 640 1500 L 420 1500 Z`} fill="#F8D090" opacity={0.25} />
    {[[860, 1180, 1], [1010, 1230, 0.8]].map(([bx, by, bs], i) => (
      <g key={i} transform={`translate(${bx} ${by + Math.sin(t * 1.4 + i) * 4}) scale(${bs})`}>
        <path d="M -70 0 Q 0 24 70 0 L 60 -14 L -60 -14 Z" fill="#5A3A22" stroke={INK} strokeWidth={4} />
        <line x1={0} y1={-14} x2={0} y2={-120} stroke={INK} strokeWidth={4} />
        <path d="M 0 -116 L 50 -40 L 0 -36 Z" fill="#E8DCC0" stroke={INK} strokeWidth={3} />
      </g>
    ))}
    {/* the town on the slope: tiled houses in rows, a timber-roofed basilica, a theatre in the hill */}
    <path d="M -400 1180 Q 100 1120 520 1200 L 520 1600 L -400 1600 Z" fill="#B89068" />
    <path d="M -260 1170 A 150 70 0 0 1 40 1170" fill="#C8A47A" stroke={INK} strokeWidth={4} />
    {[0, 1, 2, 3].map((r) => <path key={r} d={`M ${-250 + r * 12} ${1168 - r * 12} A ${140 - r * 12} ${62 - r * 6} 0 0 1 ${30 - r * 12} ${1168 - r * 12}`} fill="none" stroke="#8A6A4A" strokeWidth={3} />)}
    <g>
      <rect x={180} y={1100} width={200} height={110} fill="#E2D2B4" stroke={INK} strokeWidth={4} />
      <path d="M 170 1102 L 280 1050 L 390 1102 Z" fill="#A8462E" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <path key={i} d={`M ${200 + i * 46} 1150 L ${200 + i * 46} 1130 Q ${212 + i * 46} 1118 ${224 + i * 46} 1130 L ${224 + i * 46} 1150 Z`} fill="#FFC870" opacity={0.5 + 0.5 * dusk} />)}
      <rect x={392} y={1150} width={60} height={60} fill="#D8C8A8" stroke={INK} strokeWidth={4} />
    </g>
    {Array.from({length: 18}).map((_, i) => {
      const row = Math.floor(i / 6), col = i % 6;
      const x = -360 + col * 140 + (row % 2) * 60 + rnd(i) * 20, y = 1260 + row * 90;
      return <House key={i} x={x} y={y} w={96 + rnd(i + 3) * 30} h={70 + rnd(i + 6) * 20} wall={['#EADCC0', '#E0C8A0', '#D8B88A'][i % 3]} lit={dusk} seed={i} />;
    })}
    {[[-300, 1240], [120, 1250], [470, 1230]].map(([cx, cy], i) => <path key={i} d={`M ${cx} ${cy} Q ${cx - 18} ${cy - 90} ${cx} ${cy - 170} Q ${cx + 18} ${cy - 90} ${cx} ${cy} Z`} fill="#2A3A26" stroke={INK} strokeWidth={3} />)}
    <rect x={-400} y={1560} width={1880} height={900} fill="#8A6A48" />
    <TexRect x={-400} y={1560} w={1880} h={900} name="flagstone" s={0.8} blend="multiply" o={0.55} />
  </g>
);

/* ============================== a poor man's room at night (S6, S7, S8 inside, S9, S10) ============================== */
/** the window opening is at WIN (world coords); `moon` lights it; `shutter` 0 closed → 1 open */
export const WIN = {x: 700, y: 640, w: 230, h: 300};
export const PoorRoom: React.FC<{t: number; moon?: number; shutter?: number}> = ({t, moon = 1, shutter = 1}) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2000} fill="#4A3628" />
    <TexRect x={-400} y={-400} w={1880} h={2000} name="plaster" s={1.0} blend="multiply" o={0.75} />
    <TexRect x={-400} y={900} w={1880} h={700} name="stone_ashlar" s={1.0} blend="multiply" o={0.3} />
    {/* bare rafters (a pitched tiled roof seen from below) */}
    <rect x={-400} y={-400} width={1880} height={420} fill="#2A1C12" />
    {Array.from({length: 8}).map((_, i) => <rect key={i} x={-400 + i * 260} y={-400} width={40} height={430} fill="#4A3220" stroke={INK} strokeWidth={3} />)}
    <rect x={-400} y={10} width={1880} height={36} fill="#3A2616" stroke={INK} strokeWidth={4} />
    {/* the window: a deep opening in a thick wall, night sky and a moonlit roof outside, timber shutters */}
    <g>
      <rect x={WIN.x - 20} y={WIN.y - 20} width={WIN.w + 40} height={WIN.h + 40} fill="#2A1C12" stroke={INK} strokeWidth={6} />
      <rect x={WIN.x} y={WIN.y} width={WIN.w} height={WIN.h} fill="#1A2448" />
      <circle cx={WIN.x + WIN.w * 0.7} cy={WIN.y + 70} r={34} fill="#F4F0DC" opacity={moon} />
      {Array.from({length: 7}).map((_, i) => <circle key={i} cx={WIN.x + 20 + rnd(i) * (WIN.w - 40)} cy={WIN.y + 20 + rnd(i + 9) * 150} r={2.5} fill="#FFFFFF" opacity={0.6 + 0.4 * Math.sin(t * 2 + i)} />)}
      <path d={`M ${WIN.x} ${WIN.y + WIN.h} L ${WIN.x} ${WIN.y + WIN.h - 70} L ${WIN.x + 120} ${WIN.y + WIN.h - 120} L ${WIN.x + WIN.w} ${WIN.y + WIN.h - 60} L ${WIN.x + WIN.w} ${WIN.y + WIN.h} Z`} fill="#3A2A30" />
      <path d={`M ${WIN.x} ${WIN.y + WIN.h - 70} L ${WIN.x + 120} ${WIN.y + WIN.h - 120} L ${WIN.x + WIN.w} ${WIN.y + WIN.h - 60}`} stroke="#8A3A2A" strokeWidth={6} fill="none" />
      {/* inner reveal of the thick wall (lit by the moon on one side) */}
      <path d={`M ${WIN.x} ${WIN.y} L ${WIN.x - 20} ${WIN.y - 20} L ${WIN.x - 20} ${WIN.y + WIN.h + 20} L ${WIN.x} ${WIN.y + WIN.h} Z`} fill="#6A5A6A" opacity={0.7} />
      {/* the shutters swing on pivots at the outer edges */}
      {[-1, 1].map((d) => {
        const hx = d < 0 ? WIN.x - 20 : WIN.x + WIN.w + 20;
        const open = sm(shutter);
        const w = (WIN.w / 2 + 20) * (1 - open * 0.82);
        const x0 = d < 0 ? hx : hx - w;
        return (
          <g key={d}>
            <rect x={x0} y={WIN.y - 20} width={w} height={WIN.h + 40} fill="#5A3E26" stroke={INK} strokeWidth={5} />
            {[0.25, 0.75].map((f) => <line key={f} x1={x0} y1={WIN.y - 20 + (WIN.h + 40) * f} x2={x0 + w} y2={WIN.y - 20 + (WIN.h + 40) * f} stroke="#2A1C12" strokeWidth={8} />)}
          </g>
        );
      })}
      {/* moonlight falling through the opening onto the floor */}
      <path d={`M ${WIN.x} ${WIN.y} L ${WIN.x + WIN.w} ${WIN.y} L ${WIN.x + WIN.w - 60} 1900 L ${WIN.x - 320} 1900 Z`} fill="#9AB0E0" opacity={0.1 * moon} style={{mixBlendMode: 'screen'}} />
    </g>
    {/* a clay lamp in a niche (left) with its warm pool */}
    <path d="M 120 900 L 120 820 Q 170 770 220 820 L 220 900 Z" fill="#24160E" stroke={INK} strokeWidth={4} />
    <HerodianLamp x={164} y={900} s={3.4} t={t} />
    <LampGlow x={190} y={880} r={340} t={t} o={0.42} />
    {/* floor: beaten earth, straw mats */}
    <rect x={-400} y={1500} width={1880} height={1000} fill="#5A4030" />
    <TexRect x={-400} y={1500} w={1880} h={1000} name="dirt" s={0.6} blend="multiply" o={0.7} />
    <rect x={-400} y={1492} width={1880} height={14} fill="#2A1C12" />
    <path d="M -120 1640 L 380 1640 L 440 1760 L -160 1760 Z" fill="#9A8050" stroke={INK} strokeWidth={4} opacity={0.85} />
    {/* an empty wooden chest, lid open */}
    <g transform="translate(980 1560)">
      <rect x={-120} y={-110} width={240} height={110} fill="#6A4A2A" stroke={INK} strokeWidth={5} />
      <rect x={-112} y={-104} width={224} height={30} fill="#1A120C" />
      <path d="M -120 -110 L -110 -200 L 130 -200 L 120 -110 Z" fill="#7A5A36" stroke={INK} strokeWidth={5} />
    </g>
  </g>
);

/* ============================== the street outside the window at night (S8, S10) ============================== */
export const NightStreet: React.FC<{t: number; lit?: number}> = ({t, lit = 1}) => (
  <g>
    <rect x={-400} y={-400} width={1880} height={2000} fill="#141C36" />
    <circle cx={880} cy={260} r={60} fill="#F4F0DC" />
    <circle cx={880} cy={260} r={140} fill="#F4F0DC" opacity={0.08} />
    {Array.from({length: 40}).map((_, i) => <circle key={i} cx={-300 + rnd(i) * 1700} cy={-300 + rnd(i + 70) * 800} r={1.5 + rnd(i + 3) * 2} fill="#FFFFFF" opacity={0.4 + 0.5 * Math.abs(Math.sin(t * 1.3 + i))} />)}
    {/* the house wall: plaster over rubble, a tiled eave, the window opening (warm lamp inside), a door */}
    <rect x={-400} y={420} width={1300} height={1200} fill="#7C7290" />
    <TexRect x={-400} y={420} w={1300} h={1200} name="plaster_cool" s={1.0} blend="multiply" o={0.7} />
    <path d="M -420 430 L 920 430 L 960 380 L -420 380 Z" fill="#6A2E24" stroke={INK} strokeWidth={5} />
    {Array.from({length: 30}).map((_, i) => <path key={i} d={`M ${-410 + i * 46} 382 q 23 -14 46 0`} fill="#8A3E2E" stroke={INK} strokeWidth={2} />)}
    <rect x={430} y={700} width={240} height={300} fill="#2A1C12" stroke={INK} strokeWidth={6} />
    <rect x={450} y={720} width={200} height={260} fill="#E89A4A" opacity={0.35 + 0.35 * lit} />
    <rect x={10} y={1040} width={250} height={540} fill="#3A2818" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((i) => <line key={i} x1={10} y1={1110 + i * 130} x2={260} y2={1110 + i * 130} stroke="#24180E" strokeWidth={6} />)}
    {/* neighbour wall and a cypress on the right, the street of worn stones */}
    <rect x={900} y={560} width={600} height={1060} fill="#4A4458" />
    <path d={`M 1000 1600 Q 960 1200 1010 820 Q 1060 1200 1030 1600 Z`} fill="#16241A" stroke={INK} strokeWidth={4} />
    <rect x={-400} y={1600} width={1880} height={900} fill="#3A3644" />
    <TexRect x={-400} y={1600} w={1880} h={900} name="flagstone" s={0.8} blend="multiply" o={0.7} />
    <path d="M -400 1600 L 1480 1600" stroke="#9AA8D0" strokeWidth={4} opacity={0.3} />
  </g>
);

/* ============================== the money pouch + gold coins ============================== */
/** a cloth pouch gathered by a cord; `slump` 0 → 1 = it has landed and sags; `spill` 0 → 1 = coins out of the mouth */
export const GoldPouch: React.FC<{x: number; y: number; s?: number; rot?: number; slump?: number; spill?: number; t: number; seed?: number}> = ({x, y, s = 1, rot = 0, slump = 0, spill = 0, t, seed = 0}) => {
  const sq = 1 + 0.18 * slump, st = 1 - 0.16 * slump;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {slump > 0 && <ellipse cx={0} cy={4} rx={80} ry={14} fill="#000" opacity={0.4 * slump} />}
      {spill > 0 && Array.from({length: 9}).map((_, i) => {
        const a = -0.2 + rnd(i + seed) * 1.3, d = spill * (60 + rnd(i + seed + 20) * 90);
        return (
          <g key={i} transform={`translate(${40 + Math.cos(a) * d} ${-4 - Math.sin(a) * 6})`}>
            <ellipse cx={0} cy={0} rx={15} ry={6} fill="#E8B830" stroke="#7A5410" strokeWidth={2.5} />
            <ellipse cx={-4} cy={-1.5} rx={5} ry={1.6} fill="#FFF4C0" opacity={0.8 + 0.2 * Math.sin(t * 9 + i)} />
          </g>
        );
      })}
      <g transform={`scale(${sq} ${st})`}>
        <path d="M -62 0 Q -78 -60 -36 -100 L -18 -112 Q 0 -104 18 -112 L 36 -100 Q 78 -60 62 0 Q 0 14 -62 0 Z" fill="#8A5A30" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -40 -20 Q -56 -60 -26 -92" stroke="#B88050" strokeWidth={8} fill="none" opacity={0.6} strokeLinecap="round" />
        <path d="M -24 -112 Q 0 -96 24 -112 L 30 -128 Q 0 -140 -30 -128 Z" fill="#9A6A3A" stroke={INK} strokeWidth={5} />
        <path d="M -26 -110 Q 0 -100 26 -110" stroke="#D8B070" strokeWidth={5} fill="none" />
        <path d="M 24 -110 Q 46 -100 40 -80" stroke="#D8B070" strokeWidth={4} fill="none" />
        <circle cx={10} cy={-124} r={7} fill="#F2C840" opacity={0.9} />
      </g>
    </g>
  );
};

/** the Santa sleigh + one reindeer as a night-sky silhouette (S5: "no sleigh") */
export const SleighSil: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y + Math.sin(t * 2) * 6}) scale(${s})`} fill="#0E1226">
    <path d="M -160 0 Q -170 -50 -120 -60 L 40 -60 Q 60 -20 40 0 Z" />
    <path d="M -190 20 L 70 20 Q 100 20 100 -4" stroke="#0E1226" strokeWidth={10} fill="none" />
    <path d="M -140 0 L -140 20 M 20 0 L 20 20" stroke="#0E1226" strokeWidth={8} />
    <path d="M 100 -30 L 200 -30" stroke="#0E1226" strokeWidth={4} />
    <g transform="translate(260 -40)">
      <path d="M -60 0 Q -40 -36 20 -30 Q 50 -60 60 -80 L 70 -76 Q 66 -40 46 -16 L 40 30 L 30 30 L 26 6 L -20 6 L -34 34 L -44 34 L -40 4 Q -62 6 -60 0 Z" />
      <path d="M 58 -78 L 50 -110 L 40 -100 M 50 -110 L 60 -124 M 64 -78 L 78 -108 L 90 -112 M 78 -108 L 74 -124" stroke="#0E1226" strokeWidth={5} fill="none" />
    </g>
  </g>
);

/* ============================== many lit windows (S15: "now the whole world does") ============================== */
export const WorldWindows: React.FC<{t: number; k: number}> = ({t, k}) => (
  <g>
    <defs><linearGradient id="wwSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0C1230" /><stop offset="0.38" stopColor="#24346A" /><stop offset="0.5" stopColor="#6A5A8A" /></linearGradient></defs>
    <rect x={-400} y={-400} width={1880} height={2800} fill="url(#wwSky)" />
    <circle cx={800} cy={420} r={70} fill="#F4F0DC" /><circle cx={800} cy={420} r={170} fill="#F4F0DC" opacity={0.1} />
    {Array.from({length: 60}).map((_, i) => <circle key={i} cx={-300 + rnd(i + 5) * 1700} cy={-300 + rnd(i + 90) * 900} r={1.5 + rnd(i) * 2} fill="#FFFFFF" opacity={0.5 + 0.4 * Math.sin(t * 1.7 + i)} />)}
    {Array.from({length: 7}).map((_, row) => (
      <g key={row}>
        <path d={`M -400 ${900 + row * 150} Q 540 ${860 + row * 150} 1480 ${900 + row * 150} L 1480 2500 L -400 2500 Z`} fill={['#1A1A34', '#1E1E3A', '#222240', '#262646', '#2A2A4C', '#2E2E52', '#323258'][row]} />
        {Array.from({length: 10 + row * 2}).map((_, i) => {
          const n = row * 40 + i;
          const w = 50 + row * 14, h = 40 + row * 10;
          const x = -380 + (i / (10 + row * 2)) * 1840 + rnd(n) * 40;
          const y = 900 + row * 150 - h - 6 + rnd(n + 3) * 10;
          const on = cl((k * 1.8 - rnd(n + 7) * 0.8 - (1 - row / 6) * 0.2) * 4);
          return (
            <g key={i}>
              <rect x={x} y={y} width={w} height={h} fill="#2A2A44" stroke={INK} strokeWidth={2} />
              <path d={`M ${x - 4} ${y} L ${x + w / 2} ${y - h * 0.4} L ${x + w + 4} ${y} Z`} fill="#3A2A3A" stroke={INK} strokeWidth={2} />
              <rect x={x + w * 0.22} y={y + h * 0.26} width={w * 0.5} height={h * 0.46} fill="#FFD27A" opacity={on} />
              {on > 0.3 && <circle cx={x + w * 0.47} cy={y + h * 0.48} r={w * 0.7} fill="#FFB45A" opacity={0.22 * on} />}
            </g>
          );
        })}
      </g>
    ))}
  </g>
);
