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
export const Skull: React.FC<{x: number; y: number; s?: number; k?: number}> = ({x, y, s = 1, k = 1}) => {
  /* v2 (owner 2026-12-17: "more realistic in its shape to a human skull"): a true FRONT view — the vault widest above the ears,
     the temples narrowing over the cheekbone arches, squarish orbits tilted slightly down at the outer corners under a brow
     ridge, the pear-shaped nasal opening with its septum and spine, the cheekbones with a hollow under them, upper and lower
     teeth on a curved arch, the jaw's ramus, angle and squared chin. Same survey landmarks as before. */
  const OUT = 'M 0 -302 C 110 -302 185 -270 192 -110 C 190 -60 186 -20 178 6 C 190 24 194 48 182 70 C 172 84 156 90 146 102 C 140 112 138 126 136 150 L 132 192 Q 130 214 110 224 C 84 238 52 250 20 254 L -20 254 C -52 250 -84 238 -110 224 Q -130 214 -132 192 L -136 150 C -138 126 -140 112 -146 102 C -156 90 -172 84 -182 70 C -194 48 -190 24 -178 6 C -186 -20 -190 -60 -192 -110 C -185 -270 -110 -302 0 -302 Z';
  const orbit = (m: 1 | -1) => `M ${m * 30} -80 C ${m * 62} -98 ${m * 128} -94 ${m * 150} -64 C ${m * 162} -42 ${m * 158} -6 ${m * 142} 8 C ${m * 120} 24 ${m * 60} 24 ${m * 40} 8 C ${m * 22} -8 ${m * 18} -62 ${m * 30} -80 Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id="skullBone" cx="0.38" cy="0.3" r="0.8"><stop offset="0" stopColor="#F8F0DE" /><stop offset="0.55" stopColor="#EADCBE" /><stop offset="1" stopColor="#C4AE88" /></radialGradient>
        <radialGradient id="skullOrb" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stopColor="#0E0A08" /><stop offset="0.7" stopColor="#241A12" /><stop offset="1" stopColor="#4A3A28" /></radialGradient>
      </defs>
      {/* the bone */}
      <path d={OUT} fill="url(#skullBone)" />
      {/* shading: the temporal hollows above the cheek arches, the cheek hollows under the cheekbones, the jaw's underside */}
      <path d="M 150 -70 C 176 -60 184 -10 178 6 C 168 -6 156 -30 150 -70 Z M -150 -70 C -176 -60 -184 -10 -178 6 C -168 -6 -156 -30 -150 -70 Z" fill="#A8916C" opacity={0.55} />
      <path d="M 150 80 C 128 96 110 112 96 136 C 112 118 132 104 146 102 Z M -150 80 C -128 96 -110 112 -96 136 C -112 118 -132 104 -146 102 Z" fill="#A8916C" opacity={0.6} />
      <path d="M 136 150 L 132 192 Q 130 214 110 224 C 120 200 126 176 136 150 Z" fill="#A8916C" opacity={0.5} />
      {/* coronal suture + temporal lines (faint) */}
      <path d="M -120 -248 Q -60 -270 0 -274 Q 60 -270 120 -248" fill="none" stroke="#A8916C" strokeWidth={3} opacity={0.4} strokeDasharray="7 5" />
      <path d="M 152 -62 C 168 -130 140 -200 80 -236 M -152 -62 C -168 -130 -140 -200 -80 -236" fill="none" stroke="#B8A27E" strokeWidth={4} opacity={0.6} />
      {/* brow ridge over the orbits (lit), the glabella between */}
      <path d="M -156 -66 C -130 -104 -50 -108 -14 -80 Q 0 -72 14 -80 C 50 -108 130 -104 156 -66" fill="none" stroke="#FFF8E8" strokeWidth={10} opacity={0.6} strokeLinecap="round" />
      {/* the orbits: dark and deep, a lit lower-outer rim */}
      <path d={orbit(-1)} fill="url(#skullOrb)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={orbit(1)} fill="url(#skullOrb)" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M -142 4 C -120 20 -64 20 -44 6 M 142 4 C 120 20 64 20 44 6" fill="none" stroke="#C8B28C" strokeWidth={5} opacity={0.7} />
      {/* nasal bones down the bridge */}
      <path d="M -12 -66 L -18 26 M 12 -66 L 20 26" stroke="#A8916C" strokeWidth={4} opacity={0.7} />
      {/* the nasal opening (pear shape), a little off-centre — the healed break — with the septum and the nasal spine */}
      <path d="M 8 20 C 30 24 44 62 42 94 C 40 112 24 120 10 116 L 6 108 L 2 116 C -14 120 -32 110 -32 94 C -32 60 -12 24 8 20 Z" fill="#20160E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 8 32 Q 2 70 7 104" stroke="#6A5A42" strokeWidth={4} fill="none" />
      {/* cheekbones (zygomatic bodies) lit from above, the small infraorbital holes */}
      <path d="M -160 52 C -140 40 -110 44 -96 60 M 160 52 C 140 40 110 44 96 60" fill="none" stroke="#FFF6E2" strokeWidth={7} opacity={0.55} strokeLinecap="round" />
      <circle cx={-70} cy={42} r={5} fill="#4A3A28" /><circle cx={74} cy={42} r={5} fill="#4A3A28" />
      {/* the upper jaw over the teeth: root bumps */}
      {[-60, -36, -12, 12, 36, 60].map((rx) => <path key={rx} d={`M ${rx} 118 Q ${rx + 6} 130 ${rx} 142`} stroke="#B8A27E" strokeWidth={4} fill="none" opacity={0.6} />)}
      {/* teeth: upper and lower rows on a curved arch (the side teeth turn away, so they are narrower and rise a little) */}
      {[-1, 1].map((row) => (
        <g key={row}>
          {Array.from({length: 12}).map((_, i) => {
            const u = (i + 0.5) / 12 * 2 - 1;                        // −1 … 1 across the arch
            const w = 14 * (1 - Math.abs(u) * 0.5) + 4;
            const cx = Math.sin(u * 1.2) * 84;
            const yTop = row < 0 ? 140 + Math.abs(u) * 10 : 166;
            const h = row < 0 ? 26 - Math.abs(u) * 6 : 22 - Math.abs(u) * 6;
            return <rect key={i} x={cx - w / 2} y={row < 0 ? yTop : yTop} width={w} height={h} rx={4} fill={Math.abs(u) > 0.7 ? '#D8C8A2' : '#F2E8D0'} stroke={INK} strokeWidth={3} />;
          })}
        </g>
      ))}
      <path d="M -92 166 Q 0 172 92 166" stroke={INK} strokeWidth={4} fill="none" />
      {/* the chin (mental protuberance) and the mental holes */}
      <path d="M -36 244 L 0 214 L 36 244" fill="none" stroke="#B8A27E" strokeWidth={5} opacity={0.7} />
      <circle cx={-52} cy={214} r={4.5} fill="#4A3A28" /><circle cx={54} cy={214} r={4.5} fill="#4A3A28" />
      {/* outline over everything */}
      <path d={OUT} fill="none" stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M -170 -150 C -160 -240 -90 -290 0 -296" fill="none" stroke="#FFFFFF" strokeWidth={10} opacity={0.4} strokeLinecap="round" />
      {/* the survey: points and calipers lines (unchanged) */}
      <g opacity={k}>
        {[[-190, -40], [190, -40], [0, -300], [0, 252], [-150, 70], [150, 70], [4, 50], [-90, -40], [90, -40]].map(([px, py], i) => (
          <circle key={i} cx={px} cy={py} r={9} fill="#3AC8F0" stroke="#FFFFFF" strokeWidth={3} />
        ))}
        <path d="M -190 -40 L 190 -40 M 0 -300 L 0 252 M -150 70 L 150 70" stroke="#3AC8F0" strokeWidth={3} strokeDasharray="12 10" />
      </g>
    </g>
  );
};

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
/** `open` (owner 2026-12-17): the window seen from outside at night is an OPEN, DARK opening — shutters swung back against the
 *  wall, the sleeping room black inside with only the lamp's faint ember deep in it, moonlight on the sill — so it matches the
 *  night window seen from inside, and a thrown pouch can be seen to fly IN. */
export const WIN_OUT_RECT = {x: 450, y: 720, w: 200, h: 260};
/** `warm` (with `open`): the family is awake and the lamp is up — the same open window, the room behind it lamp-lit (a warm
 *  gradient falling off into the corners, the far wall and a rafter visible), warm light on the sill and a soft spill on the
 *  wall below; never a flat orange box. */
export const NightStreet: React.FC<{t: number; lit?: number; open?: boolean; warm?: number}> = ({t, lit = 1, open = false, warm = 0}) => (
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
    {open ? (
      <g>
        <defs><radialGradient id="nsIn" cx="0.3" cy="0.85" r="0.9"><stop offset="0" stopColor="#3A2418" /><stop offset="0.45" stopColor="#140E12" /><stop offset="1" stopColor="#07060C" /></radialGradient></defs>
        <rect x={450} y={720} width={200} height={260} fill="url(#nsIn)" />
        {/* a rafter and the far wall just visible, the lamp's ember low inside */}
        <rect x={450} y={738} width={200} height={10} fill="#1E1614" />
        <circle cx={492} cy={950} r={5} fill="#FFB050" opacity={0.75 + 0.2 * Math.sin(t * 9)} />
        <circle cx={492} cy={950} r={26} fill="#FF9A40" opacity={0.16} />
        {warm > 0 && (
          <g opacity={warm}>
            <defs><radialGradient id="nsWarm" cx="0.35" cy="0.8" r="0.85"><stop offset="0" stopColor="#FFC870" /><stop offset="0.35" stopColor="#C07A3A" /><stop offset="0.75" stopColor="#5A3420" /><stop offset="1" stopColor="#2A1810" /></radialGradient></defs>
            <rect x={450} y={720} width={200} height={260} fill="url(#nsWarm)" />
            <rect x={450} y={738} width={200} height={10} fill="#3A2418" />
            <path d="M 450 800 L 650 800" stroke="#6A4428" strokeWidth={2} opacity={0.6} />
            <circle cx={492} cy={950} r={7} fill="#FFE2A0" opacity={0.85 + 0.15 * Math.sin(t * 9)} />
            <ellipse cx={550} cy={1040} rx={180} ry={70} fill="#FFB45A" opacity={0.22} style={{filter: 'blur(18px)', mixBlendMode: 'screen'}} />
          </g>
        )}
        {/* the thick wall's reveal: moonlit on the left, in shadow on the right; the stone sill */}
        <path d="M 450 720 L 470 740 L 470 962 L 450 980 Z" fill="#8A82A8" opacity={0.75} />
        <path d="M 650 720 L 632 740 L 632 962 L 650 980 Z" fill="#000" opacity={0.45} />
        <rect x={420} y={980} width={260} height={22} fill={warm > 0 ? '#D8C0A0' : '#B8B0CC'} stroke={INK} strokeWidth={4} />
        {/* the timber shutters swung open flat against the wall on their hinges */}
        {[[364, 720], [672, 720]].map(([sx, sy], i) => (
          <g key={i}>
            <rect x={sx} y={sy - 10} width={64} height={280} fill="#4A3424" stroke={INK} strokeWidth={5} />
            {[0, 1, 2].map((k) => <line key={k} x1={sx + 16 + k * 16} y1={sy - 6} x2={sx + 16 + k * 16} y2={sy + 266} stroke="#2E2016" strokeWidth={3} />)}
            {[0.2, 0.8].map((f) => <rect key={f} x={sx + 4} y={sy - 10 + 280 * f - 7} width={56} height={14} fill="#3A281C" stroke={INK} strokeWidth={2} />)}
            <path d={`M ${sx} ${sy + 300} L ${sx + 64} ${sy + 300}`} stroke="#000" strokeWidth={10} opacity={0.18} />
          </g>
        ))}
      </g>
    ) : <rect x={450} y={720} width={200} height={260} fill="#E89A4A" opacity={0.35 + 0.35 * lit} />}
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

/** the Santa sleigh + a tandem pair of reindeer as a night-sky silhouette (S5: "no sleigh") — v2 (owner 2026-12-17: the
 *  reindeer's real shape, the traces joined to the sleigh, and the film-style flight: a slow rise and fall, the lead animal
 *  rising first, each body pitching nose-up as it climbs, legs in a flying gallop). Reindeer card: deep chest, level back,
 *  rounded rump, short upright tail, thick neck with a throat mane, long face with a broad muzzle, large antlers sweeping back
 *  then up and forward with tines and a shovel-like brow tine over the face; harness = breast collar + traces along the sides
 *  to the animal behind / the sleigh's front. */
type Pt2 = [number, number];
const Reindeer: React.FC<{t: number; seed: number; c: string; rim: string}> = ({t, seed, c, rim}) => {
  const ph = (t / 0.62 + seed * 0.37) * Math.PI * 2;
  const leg = (S: Pt2, a: number, b: number, L1: number, L2: number, key: string) => {
    const K: Pt2 = [S[0] + Math.sin(a) * L1, S[1] + Math.cos(a) * L1];
    const H: Pt2 = [K[0] + Math.sin(a - b) * L2, K[1] + Math.cos(a - b) * L2];
    // tapered limb: a muscled upper leg narrowing to a thin cannon bone above a broad cloven hoof
    const seg = (P: Pt2, Q: Pt2, w0: number, w1: number) => {
      const dx = Q[0] - P[0], dy = Q[1] - P[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      return `M ${P[0] + nx * w0} ${P[1] + ny * w0} L ${Q[0] + nx * w1} ${Q[1] + ny * w1} L ${Q[0] - nx * w1} ${Q[1] - ny * w1} L ${P[0] - nx * w0} ${P[1] - ny * w0} Z`;
    };
    const d = seg(S, K, 13, 6) + ' ' + seg(K, H, 5, 3.5);
    return (
      <g key={key}>
        <path d={d} fill={rim} stroke={rim} strokeWidth={5} strokeLinejoin="round" />
        <path d={d} fill={c} />
        <circle cx={K[0]} cy={K[1]} r={6} fill={c} />
        <ellipse cx={H[0]} cy={H[1] + 2} rx={9} ry={5.5} fill={c} stroke={rim} strokeWidth={2} transform={`rotate(${-(a - b) * 57} ${H[0]} ${H[1]})`} />
      </g>
    );
  };
  const sf = Math.sin(ph), sh = Math.sin(ph + Math.PI * 0.9);
  // flying gallop: front legs reach forward and fold back under the chest, hind legs kick out behind and tuck forward
  const legs = [
    leg([-78, 8], -1.05 + 0.5 * sh, -0.15 - 0.9 * Math.max(0, sh), 40, 46, 'h1'),
    leg([-68, 10], -1.0 + 0.5 * Math.sin(ph + Math.PI * 0.9 - 0.6), -0.15 - 0.9 * Math.max(0, Math.sin(ph + Math.PI * 0.9 - 0.6)), 40, 46, 'h2'),
    leg([56, 12], 1.15 + 0.45 * sf, 0.25 + 1.1 * Math.max(0, -sf), 38, 44, 'f1'),
    leg([66, 10], 1.1 + 0.45 * Math.sin(ph - 0.6), 0.25 + 1.1 * Math.max(0, -Math.sin(ph - 0.6)), 38, 44, 'f2'),
  ];
  const body = 'M -96 -8 C -102 -40 -70 -50 -30 -46 C 8 -44 46 -52 70 -42 C 94 -32 98 0 82 18 C 52 32 -18 30 -60 24 C -90 18 -98 8 -96 -8 Z';
  const neck = 'M 50 -40 C 68 -74 96 -100 118 -110 L 136 -90 C 116 -72 100 -44 88 -14 Z';
  const mane = 'M 88 -30 L 96 -18 L 100 -34 L 108 -22 L 110 -40 L 118 -30 L 116 -50 Z';
  const head = 'M 112 -118 C 130 -124 152 -112 170 -98 C 178 -92 176 -82 166 -80 C 150 -80 132 -78 118 -74 C 108 -86 106 -108 112 -118 Z';
  const ear = 'M 116 -114 L 96 -126 L 110 -108 Z';
  const tail = 'M -96 -22 L -112 -36 L -104 -18 Z';
  const antler = (dx: number, dy: number, w: number, key: string) => (
    <g key={key} transform={`translate(${dx} ${dy})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      {[rim, c].map((col, k) => (
        <g key={k} stroke={col} strokeWidth={k ? w : w + 5}>
          <path d="M 118 -116 C 98 -140 92 -172 108 -202 C 120 -224 144 -232 164 -222" />
          <path d="M 104 -160 L 128 -178 M 106 -192 L 100 -222 M 132 -228 L 136 -254 M 152 -226 L 168 -246 M 164 -222 L 182 -230" />
          <path d="M 116 -124 C 126 -140 142 -142 150 -134" />
        </g>
      ))}
      <path d="M 140 -140 L 156 -128 L 148 -122 Z" fill={c} />
    </g>
  );
  return (
    <g>
      {legs.slice(0, 1)}{legs.slice(2, 3)}
      {antler(-12, 4, 5, 'far')}
      {[rim].map((col) => <g key="rim" fill={col} stroke={col} strokeWidth={5} strokeLinejoin="round"><path d={body} /><path d={neck} /><path d={head} /><path d={ear} /><path d={tail} /></g>)}
      <g fill={c}><path d={body} /><path d={neck} /><path d={mane} /><path d={head} /><path d={ear} /><path d={tail} /></g>
      {legs.slice(1, 2)}{legs.slice(3, 4)}
      {antler(0, 0, 6, 'near')}
      {/* breast collar */}
      <path d="M 66 -44 C 92 -30 96 0 84 16" stroke="#3C4874" strokeWidth={5} fill="none" />
    </g>
  );
};
export const SleighSil: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
  const c = '#0E1226', rim = '#3A4A7A';
  const W = (Math.PI * 2) / 1.9;                       // one slow rise and fall every 1.9 s
  const A = 24;
  // each member follows the same wave, the lead first: [team x, phase lead]
  const mem = (lx: number, lead: number) => {
    const yo = -A * Math.sin(W * t + lead);
    const pitch = -5 * Math.cos(W * t + lead);         // nose up while climbing
    return {lx, yo, pitch};
  };
  const sl = mem(0, 0), r2 = mem(330, 0.35), r1 = mem(590, 0.7);
  const tf = (m: {lx: number; yo: number; pitch: number}, p: Pt2): Pt2 => {
    const a = (m.pitch * Math.PI) / 180;
    return [m.lx + p[0] * Math.cos(a) - p[1] * Math.sin(a), m.yo + p[0] * Math.sin(a) + p[1] * Math.cos(a)];
  };
  const trace = (A: Pt2, B: Pt2, sag = 10) => `M ${A[0]} ${A[1]} Q ${(A[0] + B[0]) / 2} ${(A[1] + B[1]) / 2 + sag} ${B[0]} ${B[1]}`;
  // attachment points (member-local): reindeer collar sides + rear of the trace at the flank; sleigh = the front of the dash
  const sleighHook: Pt2 = [112, -8], collar: Pt2 = [80, -10], flank: Pt2 = [-84, -2], bridle: Pt2 = [150, -96], hand: Pt2 = [12, -92];
  const lines = [
    trace(tf(sl, sleighHook), tf(r2, flank), 6), trace(tf(r2, flank), tf(r2, collar), -4),
    trace(tf(r2, collar), tf(r1, flank), 8), trace(tf(r1, flank), tf(r1, collar), -4),
    trace(tf(sl, hand), tf(r2, bridle), 30), trace(tf(r2, bridle), tf(r1, bridle), 24),
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {lines.map((d, i) => <path key={`r${i}`} d={d} stroke={rim} strokeWidth={i >= 4 ? 4 : 7} fill="none" strokeLinecap="round" />)}
      {lines.map((d, i) => <path key={i} d={d} stroke={c} strokeWidth={i >= 4 ? 2 : 4} fill="none" strokeLinecap="round" />)}
      <g transform={`translate(${r1.lx} ${r1.yo}) rotate(${r1.pitch})`}><Reindeer t={t} seed={1} c={c} rim={rim} /></g>
      <g transform={`translate(${r2.lx} ${r2.yo}) rotate(${r2.pitch})`}><Reindeer t={t} seed={2} c={c} rim={rim} /></g>
      <g transform={`translate(${sl.lx} ${sl.yo}) rotate(${sl.pitch})`}>
        {[rim, c].map((col, k) => (
          <g key={k} fill={col} stroke={col} strokeWidth={k ? 0 : 5} strokeLinejoin="round">
            {/* runners curling up into a scroll at the front, struts */}
            <path d="M -172 34 L 96 34 C 136 34 154 8 142 -16 C 134 -32 112 -28 118 -10" fill="none" stroke={col} strokeWidth={k ? 8 : 13} strokeLinecap="round" />
            <path d="M -120 12 L -120 34 M -30 12 L -30 34 M 60 12 L 60 34" stroke={col} strokeWidth={k ? 7 : 12} />
            {/* the body: high scrolled back, low seat, a curved dash at the front */}
            <path d="M -170 -10 C -182 -62 -172 -112 -142 -122 C -120 -128 -108 -112 -120 -96 L -100 -60 L 40 -60 C 70 -60 92 -82 100 -106 C 106 -124 126 -120 122 -100 C 118 -60 96 -10 60 12 L -150 12 Z" />
            {/* the sack behind the seat, Santa with his cap and pompom, reins in his hand */}
            <path d="M -150 -60 C -172 -112 -132 -152 -100 -132 C -88 -112 -94 -82 -108 -60 Z" />
            <path d="M -92 -60 C -98 -112 -62 -132 -32 -120 C -12 -112 -10 -82 -16 -60 Z" />
            <circle cx={-46} cy={-140} r={19} />
            <path d="M -66 -148 C -58 -180 -20 -190 8 -172 L 2 -160 C -20 -170 -40 -162 -28 -146 Z" />
            <circle cx={10} cy={-170} r={8} />
            <path d="M -30 -104 L 14 -92" stroke={col} strokeWidth={k ? 9 : 14} strokeLinecap="round" fill="none" />
          </g>
        ))}
      </g>
    </g>
  );
};

/* ============================== many lit windows (S15: "now the whole world does") ============================== */
export const WorldWindows: React.FC<{t: number; k: number}> = ({t, k}) => {
  /* v2 (owner 2026-12-17: "make the shot of all the homes at the end look a bit more detailed … decide whether the glow on all
     the houses looks good"): the big orange discs read as blobs, so they are gone. Now: a snowy town on Christmas night,
     rows of houses receding up the hill (gables, chimneys with smoke, roofs heavy with snow, a church tower), and the light
     is where light really is — inside the windows, a tight soft halo round each lit pane, and warm pools spilling onto the
     snow in front. Windows come on row by row as the line is spoken (`k` 0 → 1). */
  const rows = 7;
  return (
    <g>
      <defs>
        <linearGradient id="wwSky2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0A1030" /><stop offset="0.35" stopColor="#1E2C5E" /><stop offset="0.55" stopColor="#4A4C80" /></linearGradient>
        <filter id="wwBlur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
      </defs>
      <rect x={-400} y={-400} width={1880} height={2800} fill="url(#wwSky2)" />
      <circle cx={800} cy={420} r={170} fill="#F4F0DC" opacity={0.1} /><circle cx={800} cy={420} r={66} fill="#F4F0DC" />
      <circle cx={776} cy={404} r={12} fill="#E4DEC6" /><circle cx={822} cy={438} r={16} fill="#E4DEC6" />
      {Array.from({length: 70}).map((_, i) => <circle key={i} cx={-300 + rnd(i + 5) * 1700} cy={-300 + rnd(i + 90) * 1000} r={1.2 + rnd(i) * 2} fill="#FFFFFF" opacity={0.45 + 0.4 * Math.sin(t * 1.7 + i)} />)}
      {/* far snowy hills */}
      <path d="M -400 860 Q -100 780 200 820 Q 500 770 800 810 Q 1100 780 1480 830 L 1480 1000 L -400 1000 Z" fill="#5A6290" />
      {Array.from({length: rows}).map((_, row) => {
        const f = row / (rows - 1);                          // 0 far … 1 near
        const base = 900 + row * 150 + f * f * 60;
        const sc = 0.55 + f * 1.1;
        const wall = ['#2A2C4E', '#302F52', '#363456', '#3C385A', '#433C5C', '#4A405E', '#51445E'][row];
        const snow = ['#6A7098', '#7880A6', '#868EB2', '#949CBE', '#A2AAC8', '#B0B8D2', '#BEC6DC'][row];
        const roofSnow = ['#9AA2C8', '#A8B0D2', '#B6BEDA', '#C4CCE2', '#D2D8EA', '#DEE4F0', '#EAEEF6'][row];
        const houses: {x: number; w: number; h: number; n: number; church: boolean}[] = [];
        const trees: {x: number; h: number}[] = [];
        let x = -420 + rnd(row * 13) * 60;
        let n = row * 40;
        while (x < 1500) {
          const w = (70 + rnd(n) * 60) * sc, h = (50 + rnd(n + 3) * 40) * sc;
          houses.push({x, w, h, n, church: row === 2 && houses.length === 6});
          x += w + (6 + rnd(n + 9) * 30) * sc;
          if (rnd(n + 31) > 0.62) { trees.push({x: x + 14 * sc, h: (60 + rnd(n + 33) * 50) * sc}); x += 34 * sc; }
          n++;
        }
        const on = (hn: number, j: number) => cl((k * 1.8 - rnd(hn * 5 + j + 7) * 0.8 - (1 - f) * 0.2) * 4);
        return (
          <g key={row}>
            <path d={`M -420 ${base - 18 * sc} Q 540 ${base - 50 * sc} 1500 ${base - 18 * sc} L 1500 2500 L -420 2500 Z`} fill={snow} />
            {/* light on the snow and halos (behind the houses' outlines, soft) */}
            <g filter="url(#wwBlur)">
              {houses.map((hs) => [0, 1].map((j) => {
                const o = on(hs.n, j);
                return o > 0.02 ? <ellipse key={`${hs.n}${j}`} cx={hs.x + hs.w * (0.3 + j * 0.4)} cy={base + 10 * sc} rx={hs.w * 0.28} ry={9 * sc} fill="#FFC870" opacity={0.55 * o} /> : null;
              }))}
            </g>
            {houses.map((hs) => {
              const {x: hx, w, h, n: hn} = hs;
              const top = base - h, ridge = top - w * 0.38;
              void 0;
              if (hs.church) {
                const tw = w * 0.5;
                return (
                  <g key={hn}>
                    <rect x={hx} y={top} width={w} height={h} fill={wall} stroke={INK} strokeWidth={2} />
                    <rect x={hx + w - tw} y={top - h * 1.6} width={tw} height={h * 1.6} fill={wall} stroke={INK} strokeWidth={2} />
                    <path d={`M ${hx + w - tw - 6} ${top - h * 1.6} L ${hx + w - tw / 2} ${top - h * 2.5} L ${hx + w + 6} ${top - h * 1.6} Z`} fill={roofSnow} stroke={INK} strokeWidth={2} />
                    <path d={`M ${hx + w - tw / 2} ${top - h * 2.5} l 0 ${-22 * sc} M ${hx + w - tw / 2 - 7 * sc} ${top - h * 2.5 - 14 * sc} l ${14 * sc} 0`} stroke="#E8D49A" strokeWidth={3 * sc} />
                    <path d={`M ${hx + w - tw * 0.7} ${top - h * 0.9} l 0 ${-h * 0.35} q ${tw * 0.2} ${-h * 0.15} ${tw * 0.4} 0 l 0 ${h * 0.35} Z`} fill="#FFD27A" opacity={0.2 + 0.8 * on(hn, 3)} />
                    <path d={`M ${hx - 6} ${top + 2} L ${hx + (w - tw) / 2} ${top - w * 0.3} L ${hx + w - tw} ${top + 2} Z`} fill={roofSnow} stroke={INK} strokeWidth={2} />
                    {[0.12, 0.3].map((fx, j) => <path key={j} d={`M ${hx + w * fx} ${base - h * 0.2} l 0 ${-h * 0.45} q ${w * 0.05} ${-h * 0.12} ${w * 0.1} 0 l 0 ${h * 0.45} Z`} fill="#FFD27A" opacity={0.15 + 0.85 * on(hn, j)} />)}
                  </g>
                );
              }
              return (
                <g key={hn}>
                  {/* chimney + smoke */}
                  <rect x={hx + w * 0.68} y={ridge + w * 0.06} width={w * 0.11} height={w * 0.3} fill={wall} stroke={INK} strokeWidth={2} />
                  <rect x={hx + w * 0.66} y={ridge + w * 0.04} width={w * 0.15} height={w * 0.05} fill={roofSnow} />
                  {f > 0.3 && [0, 1].map((q) => {
                    const u = (t * 0.22 + q * 0.5 + rnd(hn) ) % 1;
                    return <circle key={q} cx={hx + w * 0.735 + u * 30 * sc} cy={ridge - u * 80 * sc} r={(4 + u * 10) * sc} fill="#8A90B0" opacity={0.3 * (1 - u)} />;
                  })}
                  <rect x={hx} y={top} width={w} height={h} fill={wall} stroke={INK} strokeWidth={2} />
                  {/* roof heavy with snow (a soft overhang at the eave) */}
                  <path d={`M ${hx - 8 * sc} ${top + 3} L ${hx + w / 2} ${ridge} L ${hx + w + 8 * sc} ${top + 3} Z`} fill="#2A2238" stroke={INK} strokeWidth={2} />
                  <path d={`M ${hx - 10 * sc} ${top + 5} L ${hx + w / 2} ${ridge - 4} L ${hx + w + 10 * sc} ${top + 5} Q ${hx + w * 0.8} ${top - 4 * sc} ${hx + w * 0.62} ${top + 4 * sc} Q ${hx + w * 0.4} ${top - 2 * sc} ${hx + w * 0.2} ${top + 5 * sc} Q ${hx + w * 0.05} ${top} ${hx - 10 * sc} ${top + 5} Z`} fill={roofSnow} />
                  {/* two windows with mullions; a door on the near rows */}
                  {[0, 1].map((j) => {
                    const o = on(hn, j);
                    const wx = hx + w * (0.16 + j * 0.46), wy = top + h * 0.24, ww = w * 0.24, wh = h * 0.36;
                    return (
                      <g key={j}>
                        <rect x={wx} y={wy} width={ww} height={wh} fill="#1A1A30" />
                        <rect x={wx} y={wy} width={ww} height={wh} fill="#FFD27A" opacity={o} />
                        <path d={`M ${wx + ww / 2} ${wy} L ${wx + ww / 2} ${wy + wh} M ${wx} ${wy + wh / 2} L ${wx + ww} ${wy + wh / 2}`} stroke="#5A3A20" strokeWidth={Math.max(1, 2 * sc)} />
                        <rect x={wx} y={wy} width={ww} height={wh} fill="none" stroke={INK} strokeWidth={1.6} />
                        <rect x={wx - 2} y={wy + wh} width={ww + 4} height={3 * sc} fill={roofSnow} />
                      </g>
                    );
                  })}
                  {f > 0.5 && <rect x={hx + w * 0.42} y={base - h * 0.34} width={w * 0.16} height={h * 0.34} fill="#3A2418" stroke={INK} strokeWidth={1.6} />}
                </g>
              );
            })}
            {/* snow-laden firs between the houses */}
            {trees.map((tr, q) => (
              <g key={`t${q}`} transform={`translate(${tr.x} ${base + 4})`}>
                {[0, 1, 2].map((kk) => (
                  <g key={kk}>
                    <path d={`M ${-tr.h * (0.32 - kk * 0.07)} ${-kk * tr.h * 0.28} L 0 ${-tr.h * (0.42 + kk * 0.28)} L ${tr.h * (0.32 - kk * 0.07)} ${-kk * tr.h * 0.28} Z`} fill={['#18302A', '#1C3630', '#203A34', '#243E38', '#28423A', '#2C463E', '#304A40'][row]} stroke={INK} strokeWidth={1.6} />
                    <path d={`M ${-tr.h * (0.28 - kk * 0.07)} ${-kk * tr.h * 0.28 - 3} Q 0 ${-kk * tr.h * 0.28 - tr.h * 0.1} ${tr.h * (0.28 - kk * 0.07)} ${-kk * tr.h * 0.28 - 3} Q 0 ${-kk * tr.h * 0.28 - tr.h * 0.05} ${-tr.h * (0.28 - kk * 0.07)} ${-kk * tr.h * 0.28 - 3} Z`} fill={roofSnow} />
                  </g>
                ))}
              </g>
            ))}
            {/* soft halos round the lit panes (tight, not discs) */}
            <g filter="url(#wwBlur)" style={{mixBlendMode: 'screen'}}>
              {houses.filter((hs) => !hs.church).map((hs) => [0, 1].map((j) => {
                const o = on(hs.n, j);
                return o > 0.02 ? <rect key={`${hs.n}${j}`} x={hs.x + hs.w * (0.16 + j * 0.46) - 4} y={base - hs.h + hs.h * 0.24 - 4} width={hs.w * 0.24 + 8} height={hs.h * 0.36 + 8} fill="#FFB45A" opacity={0.4 * o} /> : null;
              }))}
            </g>
          </g>
        );
      })}
    </g>
  );
};
