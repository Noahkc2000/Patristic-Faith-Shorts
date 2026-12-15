/* "Is hell everlasting fire?" v2 — Jerusalem's Temple Mount seen from the Mount of Olives at sunset (owner 2026-12-15: the 0:07
   background "doesn't look completely done, detailed or clear on what it actually is").
   Researched layout (src/lore/02 §2.2; Josephus War 5.184–247, Ant. 15.380–425; Mishnah Middot):
   - looking WEST across the Kidron: the sun sets behind the city (correct for this view), so the east faces are in warm shade
     with gold rim light on edges facing the low sun (sun kept low-left, behind the Upper City);
   - the EAST retaining wall runs across the frame: Herodian drafted-margin ashlars, the Shushan Gate (double arch), the SE corner
     ("pinnacle") on the right where the wall is tallest above the Kidron;
   - Solomon's Portico along the east edge of the platform (a long colonnade);
   - the Royal Stoa on the south (right): a tall basilica with a clerestory, its end facing us;
   - the inner courts' walls with the Nicanor/East gate, and the SANCTUARY: a white facade 100 cubits wide and high with gold
     plating, the open porch, the golden vine over the door, golden spikes on the roof ("like a snow-covered mountain");
   - the Antonia Fortress at the NW corner (left back), four towers, one taller;
   - the Upper City climbing the western hill behind, with Herod's three palace towers on the skyline;
   - below: the Kidron valley in shadow, rock-cut tombs, terraces and olive trees; the near slope of Olives in the foreground.
   Pure function of t; no Math.random. */
import React from 'react';

const hash = (i: number, s = 0) => { const x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); };
const INK = '#1A120C';

/** flat-roofed Judean houses climbing a slope: count, x range, ground line function, colours */
const Houses: React.FC<{n: number; x0: number; x1: number; ground: (x: number) => number; s: number; lit: string; shade: string; seed: number; o?: number; windows?: number; t: number}> =
  ({n, x0, x1, ground, s, lit, shade, seed, o = 1, windows = 0, t}) => (
  <g opacity={o}>
    {Array.from({length: n}).map((_, i) => {
      const x = x0 + (x1 - x0) * hash(i, seed);
      const w = (18 + hash(i, seed + 1) * 26) * s, h = (14 + hash(i, seed + 2) * 22) * s;
      const y = ground(x) - h + hash(i, seed + 3) * 8 * s;
      const side = w * 0.35;
      const win = windows > 0 && hash(i, seed + 4) < windows;
      const flick = 0.75 + 0.25 * Math.sin(t * 3 + i);
      return (
        <g key={i}>
          <rect x={x} y={y} width={w} height={h + 40 * s} fill={shade} />
          <rect x={x - side} y={y + 2} width={side} height={h + 40 * s} fill={lit} />
          <rect x={x - side - 1} y={y - 2.5 * s} width={w + side + 2} height={3 * s} fill={lit} opacity={0.9} />
          {win && <rect x={x + w * 0.4} y={y + h * 0.35} width={3.2 * s} height={4.5 * s} fill="#FFC870" opacity={flick} />}
        </g>
      );
    })}
  </g>
);

/** an olive tree silhouette (trunk + clumped canopy) */
export const OliveSil: React.FC<{x: number; y: number; s: number; c: string; seed: number; rim?: string}> = ({x, y, s, c, seed, rim}) => {
  const lobes = Array.from({length: 7}).map((_, i) => {
    const a = (i / 7) * Math.PI - Math.PI;
    return {cx: Math.cos(a) * 34 * (0.7 + hash(i, seed) * 0.5), cy: -60 + Math.sin(a) * 20 - hash(i, seed + 1) * 16, r: 16 + hash(i, seed + 2) * 12};
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -6 0 C -4 -20, -12 -34, -4 -52 L 4 -52 C 6 -36, 2 -22, 8 0 Z" fill={c} />
      {lobes.map((l, i) => <ellipse key={i} cx={l.cx} cy={l.cy} rx={l.r * 1.3} ry={l.r} fill={c} />)}
      {rim && lobes.slice(0, 3).map((l, i) => <ellipse key={`r${i}`} cx={l.cx - 3} cy={l.cy - 2} rx={l.r * 1.1} ry={l.r * 0.5} fill={rim} opacity={0.35} />)}
    </g>
  );
};

/** drafted-margin ashlar courses on a wall face between x0..x1, top..bottom */
const Ashlars: React.FC<{x0: number; x1: number; top: number; bottom: number; course: number; face: string; line: string; hi: string; seed: number}> =
  ({x0, x1, top, bottom, course, face, line, hi, seed}) => {
  const rows = Math.ceil((bottom - top) / course);
  return (
    <g>
      <rect x={x0} y={top} width={x1 - x0} height={bottom - top} fill={face} />
      {Array.from({length: rows}).map((_, r) => {
        const y = top + r * course;
        const big = r > rows * 0.55;            // the lower courses are the huge Herodian stones
        const bw = course * (big ? 4.2 : 2.6);
        const off = (r % 2) * bw * 0.5 + hash(r, seed) * bw * 0.3;
        const blocks = Math.ceil((x1 - x0) / bw) + 1;
        return (
          <g key={r}>
            <line x1={x0} y1={y} x2={x1} y2={y} stroke={line} strokeWidth={1.4} />
            <line x1={x0} y1={y + 2} x2={x1} y2={y + 2} stroke={hi} strokeWidth={0.9} opacity={0.55} />
            {Array.from({length: blocks}).map((_, b) => {
              const bx = x0 + b * bw - off;
              if (bx < x0 || bx > x1) return null;
              const tone = hash(r * 31 + b, seed + 5);
              return (
                <g key={b}>
                  <line x1={bx} y1={y} x2={bx} y2={y + course} stroke={line} strokeWidth={1.2} />
                  {/* the boss inside the drafted margin, a touch lighter or darker */}
                  <rect x={bx + 3} y={y + 3} width={Math.min(bw - 6, x1 - bx - 3)} height={course - 6} fill={tone > 0.5 ? hi : line} opacity={0.08 + tone * 0.08} />
                </g>
              );
            })}
          </g>
        );
      })}
    </g>
  );
};

/** a colonnade: roof band + columns between x0..x1, roof top y, column height h */
const Colonnade: React.FC<{x0: number; x1: number; y: number; h: number; step: number; roof: string; col: string; dark: string; rim: string}> =
  ({x0, x1, y, h, step, roof, col, dark, rim}) => (
  <g>
    <rect x={x0} y={y + 7} width={x1 - x0} height={h} fill={dark} />
    {Array.from({length: Math.floor((x1 - x0) / step) + 1}).map((_, i) => (
      <rect key={i} x={x0 + i * step - 1.6} y={y + 7} width={3.4} height={h} fill={col} />
    ))}
    <rect x={x0 - 3} y={y} width={x1 - x0 + 6} height={8} fill={roof} />
    <rect x={x0 - 3} y={y} width={x1 - x0 + 6} height={2} fill={rim} opacity={0.8} />
  </g>
);

export const TempleMountView: React.FC<{t: number; dusk?: number}> = ({t, dusk = 0}) => {
  const SUN = {x: 150, y: 820};
  // value plan: sky light → far city haze → mid temple in warm shade with gold rims → dark Kidron → darkest near slope
  const haze = '#C98A74', hazeDk = '#A36C66';
  const wallFace = '#B98C6C', wallLine = '#7E5A48', wallHi = '#E8C29A';
  const stone = '#D9BFA0', stoneSh = '#A98A78';
  const gold = '#F2C460';
  const WALL_TOP = 1000, WALL_BOT = (x: number) => 1150 + Math.max(0, x - 600) * 0.16;   // the wall gets taller toward the SE corner
  const upper = (x: number) => 905 - Math.sin((x + 60) / 420) * 70 - x * 0.02;          // western hill (Upper City) skyline
  return (
    <g>
      <defs>
        <linearGradient id="tmSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2C2C5A" /><stop offset="0.32" stopColor="#6E4A72" /><stop offset="0.52" stopColor="#C46E62" />
          <stop offset="0.62" stopColor="#F09A5E" /><stop offset="0.7" stopColor="#FFD49A" />
        </linearGradient>
        <radialGradient id="tmSun" cx={SUN.x} cy={SUN.y} r={520} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#FFF2C8" stopOpacity={0.95} /><stop offset="0.2" stopColor="#FFD08A" stopOpacity={0.55} /><stop offset="1" stopColor="#FF9A5A" stopOpacity={0} />
        </radialGradient>
        <linearGradient id="tmKid" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5A3A3A" /><stop offset="1" stopColor="#2A1C20" /></linearGradient>
        <linearGradient id="tmSanc" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#FFF1D8" /><stop offset="0.5" stopColor="#E9D2B4" /><stop offset="1" stopColor="#C9AE98" /></linearGradient>
      </defs>
      {/* sky, sun and lit cloud bands */}
      <rect width={1080} height={1920} fill="url(#tmSky)" />
      <rect width={1080} height={1920} fill="url(#tmSun)" />
      <circle cx={SUN.x} cy={SUN.y} r={46} fill="#FFF4D2" />
      {[[60, 540, 560, 22], [520, 610, 600, 16], [260, 720, 460, 12], [700, 470, 420, 20], [-40, 660, 380, 11], [380, 420, 300, 10]].map(([x, y, w, h], i) => (
        <g key={i} transform={`translate(${Math.sin(t * 0.15 + i) * 8} 0)`} style={{filter: 'blur(5px)'}}>
          {Array.from({length: 5}).map((_, k) => (
            <ellipse key={k} cx={x + w * (0.15 + k * 0.18)} cy={y - Math.sin(k * 1.7 + i) * h * 0.4} rx={w * 0.17} ry={h * (0.8 + 0.4 * hash(k, i))} fill="#7A4A66" opacity={0.5} />
          ))}
          <ellipse cx={x + w * 0.45} cy={y + h * 0.5} rx={w * 0.42} ry={h * 0.32} fill="#FFB27A" opacity={0.55} />
        </g>
      ))}
      {/* the western hill: the Upper City, Herod's palace and its three towers (Hippicus, Phasael, Mariamne) */}
      <path d={`M 0 ${upper(0)} ${Array.from({length: 28}).map((_, i) => `L ${i * 40} ${upper(i * 40)}`).join(' ')} L 1080 1100 L 0 1100 Z`} fill={hazeDk} opacity={0.85} />
      <Houses n={70} x0={0} x1={1080} ground={(x) => upper(x) + 30} s={0.75} lit={'#E2A882'} shade={haze} seed={11} o={0.75} windows={0.25} t={t} />
      {[[44, 44, 108], [92, 34, 92], [128, 28, 76]].map(([x, w, h], i) => (
        <g key={i}>
          <rect x={x} y={upper(x) - h} width={w} height={h + 40} fill={hazeDk} />
          <rect x={x + w} y={upper(x) - h} width={6} height={h + 40} fill={'#E6AE86'} opacity={0.6} />
          {Array.from({length: 5}).map((__, k) => <rect key={k} x={x + 3 + k * (w / 5)} y={upper(x) - h - 6} width={w / 10} height={6} fill={hazeDk} />)}
        </g>
      ))}
      <rect x={0} y={860} width={1080} height={180} fill="#E8A07A" opacity={0.22} />
      {/* the Antonia Fortress at the NW corner (left back): a block with four corner towers, the SE tower tallest */}
      <g>
        <rect x={20} y={900} width={190} height={110} fill="#A77462" />
        {[[14, 48, 70], [170, 48, 60], [96, 30, 40]].map(([x, w, h], i) => (
          <g key={i}><rect x={x} y={900 - h} width={w} height={h + 20} fill="#9E6C5C" />
            <rect x={x} y={900 - h} width={w} height={3} fill="#F2B888" />
            {Array.from({length: 4}).map((__, k) => <rect key={k} x={x + 2 + k * (w / 4)} y={900 - h - 7} width={w / 8} height={7} fill="#9E6C5C" />)}
            <rect x={x + w * 0.4} y={900 - h + 16} width={5} height={9} fill="#3A2420" opacity={0.7} /></g>
        ))}
        <rect x={210} y={884} width={60} height={30} fill="#9E6C5C" />
        <rect x={20} y={900} width={190} height={3} fill="#F2B888" opacity={0.8} />
      </g>
      {/* the platform: the courts behind the porticoes, pale paving catching the last light */}
      <rect x={0} y={968} width={1080} height={40} fill="#C9A486" />
      {/* the Royal Stoa (south, right): a tall basilica, its end toward us, clerestory windows, four rows of columns */}
      <g>
        <path d="M 760 908 L 1080 900 L 1080 1002 L 760 1002 Z" fill="#B48870" />
        <path d="M 812 872 L 1080 866 L 1080 910 L 812 914 Z" fill="#A77C68" />
        {Array.from({length: 11}).map((_, i) => <rect key={i} x={826 + i * 23} y={880} width={9} height={16} fill="#4A2E2A" opacity={0.65} />)}
        <path d="M 812 872 L 1080 866" stroke={wallHi} strokeWidth={3} />
        <path d="M 760 908 L 812 905" stroke={wallHi} strokeWidth={3} />
        {Array.from({length: 14}).map((_, i) => <rect key={i} x={766 + i * 22} y={918} width={5} height={80} fill="#E8CBA8" opacity={0.85} />)}
        <rect x={760} y={914} width={320} height={6} fill="#8A6050" opacity={0.6} />
      </g>
      {/* the inner courts' walls and the East (Beautiful) Gate — the sanctuary rises behind them */}
      <g>
        <rect x={230} y={900} width={410} height={80} fill="#C6A488" />
        <rect x={230} y={900} width={410} height={3} fill={wallHi} />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <rect key={i} x={244 + i * 58} y={912} width={22} height={34} rx={11} fill="#6E4A40" opacity={0.55} />)}
        <rect x={400} y={872} width={70} height={108} fill="#CDAE90" />
        <path d="M 412 980 L 412 922 Q 435 900 458 922 L 458 980 Z" fill="#4A2E28" />
        <path d="M 412 922 Q 435 900 458 922" stroke={gold} strokeWidth={3} fill="none" />
        <rect x={400} y={872} width={70} height={3} fill={wallHi} />
      </g>
      {/* THE SANCTUARY: white stone plated with gold, the wide porch facade (100 cubits), the open doorway, the golden vine,
          golden spikes on the roof; behind it the narrower body of the house */}
      <g>
        <rect x={360} y={700} width={150} height={190} fill="#D6BCA2" />
        <rect x={300} y={650} width={270} height={252} fill="url(#tmSanc)" />
        {/* gold plates and string courses */}
        <rect x={300} y={650} width={270} height={10} fill={gold} />
        <rect x={300} y={712} width={270} height={5} fill={gold} opacity={0.85} />
        <rect x={300} y={650} width={8} height={252} fill="#FFF8E8" />
        {[318, 346, 524, 552].map((x) => <rect key={x} x={x} y={724} width={14} height={170} fill="#DCC2A6" />)}
        {/* the great open porch doorway and the gilded inner door */}
        <rect x={395} y={724} width={80} height={178} fill="#5A3424" />
        <rect x={413} y={770} width={44} height={132} fill="#C08A3A" />
        <rect x={413} y={770} width={44} height={132} fill="none" stroke={gold} strokeWidth={3} />
        {/* the golden vine with its clusters over the entrance */}
        <path d={`M 392 726 C 410 ${740 + Math.sin(t) * 2}, 425 720, 435 732 C 445 744, 460 722, 478 728`} stroke={gold} strokeWidth={4} fill="none" />
        {[400, 418, 437, 455, 472].map((x, i) => <circle key={x} cx={x} cy={742 + (i % 2) * 6} r={5} fill={gold} />)}
        {/* roof parapet with golden spikes */}
        <rect x={296} y={640} width={278} height={12} fill="#EADBC4" />
        {Array.from({length: 34}).map((_, i) => <rect key={i} x={298 + i * 8.2} y={628} width={2} height={13} fill={gold} />)}
        {/* last sun on its left edge and roof (the sun is low behind the city to the left) */}
        <rect x={296} y={640} width={278} height={3} fill="#FFF2C0" />
        <rect x={296} y={640} width={4} height={262} fill="#FFF2C0" opacity={0.85} />
        <ellipse cx={330} cy={680} rx={90} ry={60} fill="#FFE6B0" opacity={0.18} style={{filter: 'blur(14px)'}} />
      </g>
      {/* altar smoke rising from the court in front of the house (the evening offering) */}
      {Array.from({length: 5}).map((_, i) => {
        const u = ((t * 0.18 + i * 0.2) % 1);
        return <ellipse key={i} cx={560 + u * 40 + Math.sin(u * 6 + i) * 10} cy={880 - u * 200} rx={10 + u * 26} ry={8 + u * 16} fill="#E8D2C0" opacity={0.28 * (1 - u)} />;
      })}
      {/* Solomon's Portico along the east edge of the platform */}
      <Colonnade x0={0} x1={760} y={958} h={40} step={15} roof={'#A47A66'} col={'#E2C4A2'} dark={'#5E3E38'} rim={wallHi} />
      {/* the EAST retaining wall of Herodian ashlars, the Shushan Gate, the SE corner on the right */}
      <path d={`M 0 ${WALL_TOP} L 1080 ${WALL_TOP} L 1080 ${WALL_BOT(1080)} L 0 ${WALL_BOT(0)} Z`} fill={wallFace} />
      <g clipPath="url(#tmWall)">
        <defs><clipPath id="tmWall"><path d={`M 0 ${WALL_TOP} L 1080 ${WALL_TOP} L 1080 ${WALL_BOT(1080)} L 0 ${WALL_BOT(0)} Z`} /></clipPath></defs>
        <Ashlars x0={0} x1={1080} top={WALL_TOP} bottom={1260} course={13} face={wallFace} line={wallLine} hi={wallHi} seed={4} />
        {/* pilasters on the upper courses */}
        {Array.from({length: 22}).map((_, i) => <rect key={i} x={12 + i * 50} y={WALL_TOP} width={9} height={26} fill={wallHi} opacity={0.22} />)}
        {/* warm last light along the top and deepening shade low on the wall */}
        <rect x={0} y={WALL_TOP} width={1080} height={4} fill={wallHi} />
        <rect x={0} y={WALL_TOP + 80} width={1080} height={200} fill="#3A2224" opacity={0.28} />
      </g>
      <g>
        <path d="M 402 1150 L 402 1074 Q 424 1050 446 1074 L 446 1150 Z" fill="#3E2622" />
        <path d="M 452 1150 L 452 1074 Q 474 1050 496 1074 L 496 1150 Z" fill="#3E2622" />
        <path d="M 396 1072 Q 424 1042 450 1072 Q 476 1042 502 1072" stroke={wallHi} strokeWidth={3} fill="none" />
      </g>
      {/* the SE corner — the "pinnacle of the temple" above the deepest part of the Kidron */}
      <path d={`M 1000 ${WALL_TOP - 8} L 1080 ${WALL_TOP - 8} L 1080 ${WALL_BOT(1080)} L 1000 ${WALL_BOT(1000)} Z`} fill="#A47A62" opacity={0.6} />
      <rect x={1000} y={WALL_TOP - 8} width={80} height={4} fill={wallHi} />
      {/* the Kidron valley below: shade, rock-cut tombs, terraces with olive trees */}
      <path d={`M 0 1130 C 200 1160, 420 1200, 640 1190 C 820 1182, 960 1210, 1080 1230 L 1080 1920 L 0 1920 Z`} fill="url(#tmKid)" />
      {[[120, 1200], [250, 1214], [700, 1214], [840, 1230]].map(([x, y], i) => (
        <g key={i}><rect x={x} y={y} width={26} height={22} fill="#2A1A1C" opacity={0.75} /><rect x={x - 4} y={y - 3} width={34} height={3} fill="#8A6060" opacity={0.5} /></g>
      ))}
      {/* a monumental tomb in the Kidron (a pillar tomb with a conical roof, 1st c.) */}
      <g><rect x={560} y={1150} width={44} height={60} fill="#6E4A46" /><path d="M 556 1150 L 608 1150 L 596 1132 C 590 1110, 584 1100, 582 1086 C 580 1100, 574 1110, 568 1132 Z" fill="#5E3E3E" />
        <rect x={556} y={1150} width={52} height={4} fill="#B88A78" opacity={0.6} /></g>
      {Array.from({length: 22}).map((_, i) => (
        <OliveSil key={i} x={hash(i, 50) * 1080} y={1210 + hash(i, 51) * 90} s={0.55 + hash(i, 52) * 0.35} c={'#2E2428'} seed={i} rim={'#C88A6A'} />
      ))}
      {Array.from({length: 4}).map((_, i) => <path key={i} d={`M 0 ${1250 + i * 34} C 300 ${1262 + i * 34}, 700 ${1270 + i * 34}, 1080 ${1290 + i * 34}`} stroke="#4A3034" strokeWidth={3} fill="none" opacity={0.6} />)}
      {/* evening darkening */}
      {dusk > 0 && <rect width={1080} height={1920} fill="#141024" opacity={dusk} />}
    </g>
  );
};

/* ===================== Basil's world (owner 2026-12-15: "where is Basil? what's in the background … change it to where he's
   from"). Basil was bishop of CAESAREA IN CAPPADOCIA (today Kayseri, Turkey), a city on a high plain under the snow-capped
   volcano Mount Argaeus (Erciyes, 3,917 m). 4th-century churches there were basilicas: a tall nave with a red-tiled gable roof,
   lower aisles, an apse at the east end; inside, columns with capitals, arches of voussoirs, an apse with a mosaic (a gold
   cross on a starry blue ground is the style of the age), hanging POLYCANDELA (bronze rings of glass oil lamps on chains),
   an AMBO (raised marble reading desk) for preaching. Basil also built the "Basileias", a hospital and poorhouse outside the
   city. ===================== */
const Argaeus: React.FC<{t: number}> = ({t}) => {
  // Mount Argaeus (Erciyes) seen from the city on the north: a huge broad volcano, long gentle flanks, a rugged summit crest
  const ridge = 'M -120 1010 C 60 960, 200 880, 300 790 C 380 720, 430 610, 470 520 L 500 470 L 522 452 L 540 470 L 566 418 L 590 446 L 612 436 L 640 470 C 690 540, 760 610, 840 700 C 920 790, 1040 900, 1200 1010 Z';
  const snow = 'M 410 640 L 470 520 L 500 470 L 522 452 L 540 470 L 566 418 L 590 446 L 612 436 L 640 470 C 670 512, 700 548, 730 580 L 712 600 L 700 586 L 684 620 L 668 596 L 650 640 L 632 604 L 612 660 L 596 610 L 578 672 L 560 612 L 540 664 L 522 606 L 500 650 L 484 600 L 462 648 L 446 612 L 428 656 Z';
  return (
    <g>
      <path d={ridge} fill="#8C7E92" />
      {/* the shaded (west, right) side */}
      <path d="M 566 418 L 590 446 L 612 436 L 640 470 C 690 540, 760 610, 840 700 C 920 790, 1040 900, 1200 1010 L 760 1010 C 700 860, 640 640, 566 418 Z" fill="#5E5470" opacity={0.55} />
      {/* gullies running down the flanks */}
      {[[330, 780, 250, 1000], [390, 690, 340, 1000], [440, 600, 440, 1000], [520, 560, 540, 1000], [600, 560, 650, 1000], [680, 600, 780, 1000], [760, 640, 900, 1000]].map(([x1, y1, x2, y2], i) => (
        <path key={i} d={`M ${x1} ${y1} C ${x1 + (x2 - x1) * 0.2} ${y1 + 120}, ${x2 - 20} ${y2 - 160}, ${x2} ${y2}`} stroke={i < 4 ? '#A898A8' : '#4E4660'} strokeWidth={4} fill="none" opacity={0.45} />
      ))}
      <path d={snow} fill="#F4F7FA" />
      <path d="M 566 418 L 590 446 L 612 436 L 640 470 C 670 512, 700 548, 730 580 L 712 600 L 700 586 L 684 620 L 668 596 L 650 640 L 632 604 L 612 660 L 596 610 L 578 672 L 560 612 Z" fill="#B8C6DE" />
      <path d="M 470 520 L 500 470 L 522 452 L 540 470 L 566 418" stroke="#FFFFFF" strokeWidth={3} fill="none" />
      {/* a wisp of cloud on the summit */}
      <ellipse cx={640 + Math.sin(t * 0.3) * 10} cy={470} rx={90} ry={14} fill="#FFFFFF" opacity={0.55} style={{filter: 'blur(5px)'}} />
    </g>
  );
};

export const CaesareaView: React.FC<{t: number}> = ({t}) => {
  const ground = 1180;
  return (
    <g>
      <defs>
        <linearGradient id="csSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5E86B8" /><stop offset="0.5" stopColor="#A9C2DA" /><stop offset="0.72" stopColor="#F0D8BC" /></linearGradient>
        <linearGradient id="csPlain" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B8A07E" /><stop offset="1" stopColor="#7A6248" /></linearGradient>
      </defs>
      <rect width={1080} height={1920} fill="url(#csSky)" />
      {[[80, 360, 380], [560, 300, 460], [300, 520, 300]].map(([x, y, w], i) => (
        <g key={i} transform={`translate(${Math.sin(t * 0.2 + i) * 10} 0)`} style={{filter: 'blur(4px)'}}>
          {Array.from({length: 5}).map((_, k) => <ellipse key={k} cx={x + w * (0.15 + k * 0.18)} cy={y - Math.sin(k * 1.9 + i) * 14} rx={w * 0.16} ry={20 + 8 * Math.sin(k + i)} fill="#FFFFFF" opacity={0.75} />)}
        </g>
      ))}
      {/* Mount Argaeus, snow-capped, over the city */}
      <Argaeus t={t} />
      <rect x={0} y={880} width={1080} height={160} fill="#DCC8B4" opacity={0.25} style={{filter: 'blur(20px)'}} />
      {/* foothills in haze */}
      <path d="M 0 1010 C 160 960, 300 990, 420 975 C 560 960, 700 1000, 840 980 C 960 965, 1030 990, 1080 985 L 1080 1100 L 0 1100 Z" fill="#9C8C8C" opacity={0.85} />
      <path d="M 0 1060 C 200 1030, 380 1050, 560 1035 C 760 1022, 920 1048, 1080 1040 L 1080 1140 L 0 1140 Z" fill="#8E7E70" />
      {/* the plain */}
      <rect x={0} y={1100} width={1080} height={820} fill="url(#csPlain)" />
      {/* the city: wall with towers, houses, the basilica with its red-tiled roof and apse */}
      <g>
        {Array.from({length: 60}).map((_, i) => {
          const hx = (i * 0.6180339 % 1) * 1080, hy = 1120 + ((i * 0.381) % 1) * 70;
          const w = 22 + ((i * 0.73) % 1) * 30, h = 16 + ((i * 0.41) % 1) * 18;
          const tiled = i % 3 === 0;
          return <g key={i}>
            <rect x={hx} y={hy - h} width={w} height={h} fill={i % 2 ? '#D8C0A0' : '#C8AC88'} />
            <rect x={hx + w} y={hy - h + 2} width={w * 0.3} height={h - 2} fill="#A88C6E" />
            {tiled ? <path d={`M ${hx - 3} ${hy - h} L ${hx + w / 2} ${hy - h - 10} L ${hx + w + 3} ${hy - h} Z`} fill="#A8523A" /> : <rect x={hx - 1} y={hy - h - 3} width={w + 2} height={3} fill="#E8D6BC" />}
          </g>;
        })}
        {/* the great basilica */}
        <g>
          <rect x={360} y={1060} width={300} height={90} fill="#E2CCAC" />
          <path d="M 352 1062 L 510 1018 L 668 1062 Z" fill="#B0563C" />
          {Array.from({length: 10}).map((_, i) => <line key={i} x1={360 + i * 31} y1={1062 - Math.min(i, 9 - i) * 0} x2={510} y2={1018} stroke="#8A3E2A" strokeWidth={1} opacity={0.4} />)}
          {Array.from({length: 7}).map((_, i) => <rect key={i} x={378 + i * 40} y={1074} width={12} height={22} rx={6} fill="#5A4030" />)}
          <rect x={300} y={1098} width={420} height={56} fill="#D8C0A0" />
          <path d="M 294 1100 L 360 1080 L 360 1100 Z M 726 1100 L 660 1080 L 660 1100 Z" fill="#A04A34" />
          <path d="M 660 1080 L 726 1100 L 660 1100 Z" fill="#9A4632" />
          <path d="M 660 1150 L 660 1100 A 40 46 0 0 1 700 1150 Z" fill="#CDB494" />
          <rect x={360} y={1060} width={4} height={90} fill="#FFF2D8" opacity={0.7} />
          {/* a small cross on the gable */}
          <rect x={508} y={996} width={4} height={22} fill="#5A3A2A" /><rect x={502} y={1002} width={16} height={4} fill="#5A3A2A" />
        </g>
        {/* the wall and towers in front */}
        <rect x={0} y={1160} width={1080} height={40} fill="#B49878" />
        {Array.from({length: 9}).map((_, i) => <g key={i}><rect x={40 + i * 125} y={1140} width={36} height={60} fill="#A88C6C" />
          {Array.from({length: 3}).map((__, k) => <rect key={k} x={40 + i * 125 + k * 13} y={1134} width={8} height={7} fill="#A88C6C" />)}</g>)}
        {Array.from({length: 40}).map((_, i) => <rect key={i} x={i * 28} y={1156} width={14} height={5} fill="#B49878" />)}
        {/* chimney smoke of a winter morning */}
        {Array.from({length: 4}).map((_, i) => {
          const u = (t * 0.2 + i * 0.25) % 1;
          return <ellipse key={i} cx={240 + i * 190 + u * 30} cy={1110 - u * 120} rx={8 + u * 20} ry={6 + u * 12} fill="#F2EAE0" opacity={0.4 * (1 - u)} />;
        })}
        {/* poplars */}
        {[[120, 1170], [180, 1175], [860, 1172], [930, 1168], [990, 1176]].map(([x, y], i) => (
          <g key={i}><rect x={x - 2} y={y - 10} width={4} height={10} fill="#4A3A2A" /><ellipse cx={x} cy={y - 40} rx={11} ry={36} fill={i % 2 ? '#6A7A4A' : '#7A8A56'} /><ellipse cx={x - 3} cy={y - 48} rx={5} ry={22} fill="#A8B47A" opacity={0.6} /></g>
        ))}
      </g>
      {/* foreground: a dry slope and a stone road down toward the gate */}
      <path d="M 0 1300 C 260 1270, 520 1290, 760 1270 C 900 1258, 1000 1270, 1080 1262 L 1080 1920 L 0 1920 Z" fill="#6A5440" />
      <path d="M 430 1920 C 470 1600, 520 1400, 560 1290 L 600 1290 C 610 1400, 700 1600, 820 1920 Z" fill="#8A7458" opacity={0.6} />
      {Array.from({length: 26}).map((_, i) => <ellipse key={i} cx={(i * 0.6180339 % 1) * 1080} cy={1320 + ((i * 0.37) % 1) * 560} rx={8 + (i % 4) * 6} ry={4 + (i % 3) * 3} fill="#4E3E2E" opacity={0.7} />)}
    </g>
  );
};

/** the inside of Basil's basilica — v3 (owner: "2 windows showing 2 different times of day … make the inside look clear or
   realistic"): ONE time of day (late-morning daylight in every window). Left: the apse with a GOLD-GROUND mosaic conch (jewelled
   cross between two palms — a 4th/5th-c. apse theme), the synthronon bench and three bright apse windows, the altar under its
   ciborium (canopy on four columns) in front. Right: the nave arcade, a clerestory window onto snowy Mount Argaeus and its shaft
   of light. Walls: marble revetment panels below, plaster with a painted frieze above. Polycandela hang in the nave. The apse is
   beside Basil, never behind his head. */
export const BasilicaInside: React.FC<{t: number}> = ({t}) => {
  const DAY = '#E6F0F6';
  const tess = (x0: number, y0: number, w: number, h: number, step: number, col: string, op: number) =>
    Array.from({length: Math.ceil(h / step)}).map((_, i) => <line key={`h${i}`} x1={x0} y1={y0 + i * step} x2={x0 + w} y2={y0 + i * step} stroke={col} strokeWidth={1.5} opacity={op} />);
  return (
    <g>
      <defs>
        <linearGradient id="biWall3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B49E80" /><stop offset="0.55" stopColor="#D2BE9E" /><stop offset="1" stopColor="#A8927A" /></linearGradient>
        <radialGradient id="biGold3" cx="0.5" cy="0.95" r="0.95"><stop offset="0" stopColor="#F6D77E" /><stop offset="0.6" stopColor="#D8A946" /><stop offset="1" stopColor="#A87A2A" /></radialGradient>
        <linearGradient id="biShaft3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFF6E2" stopOpacity={0.6} /><stop offset="1" stopColor="#FFF6E2" stopOpacity={0} /></linearGradient>
        <linearGradient id="biMarble3" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#D8CCBA" /><stop offset="0.5" stopColor="#C2B29A" /><stop offset="1" stopColor="#D2C4AE" /></linearGradient>
        <linearGradient id="biFloor3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#A88E6E" /><stop offset="1" stopColor="#7A624A" /></linearGradient>
        <clipPath id="biConch3"><path d="M 80 760 A 250 250 0 0 1 580 760 Z" /></clipPath>
      </defs>
      {/* plastered upper wall + painted frieze */}
      <rect width={1080} height={1920} fill="url(#biWall3)" />
      <rect x={0} y={470} width={1080} height={34} fill="#7A2E22" />
      {Array.from({length: 22}).map((_, i) => <path key={i} d={`M ${i * 52} 487 q 13 -12 26 0 q 13 12 26 0`} stroke="#E2C27A" strokeWidth={3} fill="none" />)}
      {/* marble revetment panels on the lower wall (right side, between the arcade piers) */}
      {[700, 980].map((x) => <g key={x}>
        <rect x={x - 70} y={1010} width={140} height={190} fill="url(#biMarble3)" stroke="#8A7A62" strokeWidth={4} />
        <path d={`M ${x - 60} ${1040} q 40 30 20 70 q -10 40 40 70`} stroke="#9A8A72" strokeWidth={2} fill="none" opacity={0.7} />
      </g>)}
      {/* ===== the APSE (left) ===== */}
      <g>
        <path d="M 50 1200 L 50 760 A 280 280 0 0 1 610 760 L 610 1200 Z" fill="#8A7058" />
        {/* the conch: gold-ground mosaic */}
        <path d="M 80 760 A 250 250 0 0 1 580 760 Z" fill="url(#biGold3)" />
        <g clipPath="url(#biConch3)">
          {tess(80, 510, 500, 260, 11, '#A07020', 0.35)}
          {/* green ground of paradise along the base of the conch */}
          <path d="M 80 760 Q 330 720 580 760 Z" fill="#5E7A3E" />
          {/* two date palms */}
          {[150, 510].map((px, i) => <g key={px} transform={`translate(${px} 750)`}>
            <path d="M -5 0 Q -2 -70 4 -130 L 10 -130 Q 6 -70 7 0 Z" fill="#7A5A32" />
            {Array.from({length: 7}).map((_, k) => { const a = -Math.PI / 2 + (k - 3) * 0.42 + (i ? 0.05 : -0.05);
              return <path key={k} d={`M 7 -130 q ${Math.cos(a) * 40} ${Math.sin(a) * 40 - 10} ${Math.cos(a) * 70} ${Math.sin(a) * 70 + 18}`} stroke="#3E6A32" strokeWidth={10} strokeLinecap="round" fill="none" />; })}
          </g>)}
          {/* the jewelled cross in a jewelled gold medallion (no starry blue: it read as a night sky beside the daylight windows) */}
          <circle cx={330} cy={625} r={112} fill="#FBEAB4" stroke="#B88A2E" strokeWidth={6} />
          <circle cx={330} cy={625} r={100} fill="none" stroke="#E8C462" strokeWidth={4} />
          {Array.from({length: 16}).map((_, i) => { const a = (i / 16) * Math.PI * 2; return <circle key={i} cx={330 + Math.cos(a) * 106} cy={625 + Math.sin(a) * 106} r={5} fill={i % 2 ? '#C83A3A' : '#3A8AB0'} />; })}
          <g transform="translate(330 625)">
            <rect x={-11} y={-88} width={22} height={176} fill="#E0AE3A" stroke="#6A4A18" strokeWidth={3} /><rect x={-60} y={-46} width={120} height={22} fill="#E0AE3A" stroke="#6A4A18" strokeWidth={3} />
            {[[0, -88], [0, 88], [-60, -35], [60, -35], [0, -35]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={9} fill={i === 4 ? '#C83A3A' : '#5ABAD0'} stroke="#F2CE62" strokeWidth={3} />)}
          </g>
        </g>
        <path d="M 80 760 A 250 250 0 0 1 580 760" stroke="#F0D488" strokeWidth={14} fill="none" />
        <path d="M 66 760 A 264 264 0 0 1 594 760" stroke="#8A2E24" strokeWidth={8} fill="none" />
        {/* the apse wall below the conch, with three bright daylight windows */}
        <rect x={80} y={760} width={500} height={440} fill="#B89E80" />
        <rect x={80} y={760} width={500} height={16} fill="#E2CFA0" />
        {[160, 300, 440].map((x) => <g key={x}>
          <circle cx={x + 30} cy={880} r={70} fill="#FFF6DC" opacity={0.25} style={{filter: 'blur(18px)'}} />
          <path d={`M ${x} 960 L ${x} 860 A 30 30 0 0 1 ${x + 60} 860 L ${x + 60} 960 Z`} fill={DAY} />
          <path d={`M ${x} 960 L ${x} 860 A 30 30 0 0 1 ${x + 60} 860 L ${x + 60} 960 Z`} fill="none" stroke="#5A4434" strokeWidth={6} />
          <line x1={x + 30} y1={832} x2={x + 30} y2={960} stroke="#5A4434" strokeWidth={3} />
        </g>)}
        {/* the synthronon: stepped stone benches round the apse */}
        {[0, 1, 2].map((k) => <rect key={k} x={80} y={1060 + k * 46} width={500} height={46} fill={['#B8A68A', '#A8967A', '#98866A'][k]} stroke="#6A5844" strokeWidth={3} />)}
        {/* the altar under its ciborium (four columns carrying a small domed canopy) */}
        <g transform="translate(330 0)">
          <path d="M -150 905 Q 0 820 150 905 Z" fill="#C8B490" stroke="#5A4434" strokeWidth={4} />
          <rect x={-160} y={900} width={320} height={26} fill="#E2D4B4" stroke="#5A4434" strokeWidth={4} />
          <circle cx={0} cy={850} r={9} fill="#F2CE62" />
          {[-140, 140].map((cx) => <g key={cx}><rect x={cx - 11} y={926} width={22} height={256} fill="#E6DCC8" stroke="#6A5844" strokeWidth={3} /><rect x={cx - 11} y={926} width={7} height={256} fill="#FFFFFF" opacity={0.5} /></g>)}
          <rect x={-95} y={1080} width={190} height={102} fill="#F2ECDC" stroke="#6A5844" strokeWidth={3} />
          <path d="M -95 1080 L 95 1080 L 80 1140 L -80 1140 Z" fill="#FFFFFF" />
          <rect x={-8} y={1094} width={16} height={36} fill="#C8A040" /><rect x={-20} y={1104} width={40} height={10} fill="#C8A040" />
        </g>
        {/* the pier between apse and arcade */}
        <rect x={588} y={740} width={44} height={460} fill="#B8A890" /><rect x={588} y={740} width={12} height={460} fill="#E2D6C2" opacity={0.6} />
      </g>
      {/* ===== the NAVE ARCADE (right) ===== */}
      {[0, 1].map((i) => {
        const x = 975 + i * 280;
        return <g key={i}>
          <path d={`M ${x - 110} 1200 L ${x - 110} 700 A 110 110 0 0 1 ${x + 110} 700 L ${x + 110} 1200 Z`} fill="#7A644C" />
          {/* the lit side aisle beyond the arches: its own daylight window */}
          <path d={`M ${x - 40} 980 L ${x - 40} 860 A 34 34 0 0 1 ${x + 28} 860 L ${x + 28} 980 Z`} fill={DAY} opacity={0.9} />
          {Array.from({length: 11}).map((_, k) => {
            const a1 = Math.PI + (k / 11) * Math.PI, a2 = Math.PI + ((k + 1) / 11) * Math.PI;
            return <path key={k} d={`M ${x + Math.cos(a1) * 110} ${700 + Math.sin(a1) * 110} L ${x + Math.cos(a1) * 140} ${700 + Math.sin(a1) * 140} L ${x + Math.cos(a2) * 140} ${700 + Math.sin(a2) * 140} L ${x + Math.cos(a2) * 110} ${700 + Math.sin(a2) * 110} Z`}
              fill={k % 2 ? '#D4B48A' : '#A8785A'} stroke="#4A3A2E" strokeWidth={2} />;
          })}
        </g>;
      })}
      {[848, 1115].map((x) => (
        <g key={x}>
          <rect x={x - 22} y={700} width={44} height={500} fill="#D2C4B0" />
          <rect x={x - 22} y={700} width={12} height={500} fill="#F0E6D6" opacity={0.7} />
          <path d={`M ${x - 40} 700 L ${x + 40} 700 L ${x + 28} 664 L ${x - 28} 664 Z`} fill="#E0CCA2" />
          {[-24, -8, 8, 24].map((dx) => <path key={dx} d={`M ${x + dx} 698 q 6 -18 0 -30`} stroke="#8A7454" strokeWidth={3} fill="none" />)}
          <rect x={x - 44} y={656} width={88} height={10} fill="#C8B290" />
          <rect x={x - 32} y={1176} width={64} height={24} fill="#B8A88C" />
        </g>
      ))}
      {/* the clerestory window onto snowy Mount Argaeus — the same late-morning sky as every other window — and its shaft of light */}
      <g transform="translate(90 -80)">
        <path d="M 770 520 L 770 380 A 70 70 0 0 1 910 380 L 910 520 Z" fill="#A8CCEA" />
        <clipPath id="biWin3"><path d="M 770 520 L 770 380 A 70 70 0 0 1 910 380 L 910 520 Z" /></clipPath>
        <g clipPath="url(#biWin3)">
          <path d="M 760 520 L 805 430 L 830 400 L 852 420 L 870 410 L 920 520 Z" fill="#8A7A90" />
          <path d="M 805 430 L 830 400 L 852 420 L 870 410 L 880 440 L 850 445 L 820 450 Z" fill="#F4F7FA" />
          <rect x={760} y={500} width={160} height={30} fill="#B8A080" />
        </g>
        <path d="M 770 520 L 770 380 A 70 70 0 0 1 910 380 L 910 520 Z" fill="none" stroke="#4A3828" strokeWidth={10} />
        <line x1={840} y1={310} x2={840} y2={520} stroke="#4A3828" strokeWidth={5} />
        <path d="M 770 380 L 910 380 L 470 1640 L 150 1640 Z" fill="url(#biShaft3)" style={{mixBlendMode: 'screen'}} opacity={0.55} />
        {Array.from({length: 14}).map((_, i) => {
          const u = (t * 0.05 + i * 0.071) % 1;
          return <circle key={i} cx={700 - u * 320 + Math.sin(t + i) * 12} cy={460 + u * 900} r={2 + (i % 3)} fill="#FFF4DC" opacity={0.5} />;
        })}
      </g>
      {/* polycandela: bronze rings of glass oil lamps hanging on chains */}
      {[[200, 340, 0.85], [470, 290, 0.75], [980, 300, 0.85]].map(([x, y, s], i) => (
        <g key={i} transform={`translate(${x} ${y + Math.sin(t * 0.8 + i) * 3}) scale(${s})`}>
          {[-40, 0, 40].map((dx) => <line key={dx} x1={dx} y1={0} x2={0} y2={-360} stroke="#4A3A28" strokeWidth={3} />)}
          <ellipse cx={0} cy={0} rx={62} ry={16} fill="none" stroke="#9A7A3A" strokeWidth={7} />
          {Array.from({length: 6}).map((_, k) => {
            const a = (k / 6) * Math.PI * 2; const lx = Math.cos(a) * 54, ly = Math.sin(a) * 13;
            return <g key={k}><path d={`M ${lx - 9} ${ly} L ${lx + 9} ${ly} L ${lx + 4} ${ly + 22} L ${lx - 4} ${ly + 22} Z`} fill="#BFD6C8" opacity={0.75} />
              <ellipse cx={lx} cy={ly - 4 + Math.sin(t * 15 + k) * 1} rx={4} ry={8} fill="#FFE29A" /><circle cx={lx} cy={ly - 4} r={20} fill="#FFB860" opacity={0.2} style={{filter: 'blur(6px)'}} /></g>;
          })}
        </g>
      ))}
      {/* the floor: an opus sectile pavement in perspective */}
      <rect x={0} y={1200} width={1080} height={720} fill="url(#biFloor3)" />
      {Array.from({length: 11}).map((_, i) => <path key={i} d={`M ${-500 + i * 210} 1920 L ${180 + i * 75} 1200`} stroke="#4A3828" strokeWidth={3} opacity={0.5} />)}
      {[1240, 1300, 1380, 1490, 1640, 1840].map((y) => <line key={y} x1={0} y1={y} x2={1080} y2={y} stroke="#4A3828" strokeWidth={3} opacity={0.5} />)}
      <rect x={0} y={1200} width={1080} height={8} fill="#2E2218" opacity={0.6} />
    </g>
  );
};

/** the marble ambo (reading desk) in front of the preacher, with a carved cross panel */
export const Ambo: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -300 0 L 300 0 L 320 640 L -320 640 Z" fill="#D9CDBA" />
    <rect x={-320} y={-26} width={640} height={30} fill="#EDE4D4" />
    <rect x={-320} y={-26} width={640} height={6} fill="#FFFFFF" opacity={0.6} />
    <rect x={-230} y={60} width={460} height={260} fill="#C8BAA2" stroke="#A8987E" strokeWidth={8} />
    <g transform="translate(0 190)"><rect x={-14} y={-90} width={28} height={180} fill="#9A8A70" /><rect x={-80} y={-40} width={160} height={28} fill="#9A8A70" /></g>
    {[[-180, 120], [170, 240], [-120, 280]].map(([vx, vy], i) => <path key={i} d={`M ${vx} ${vy} q 40 -10 70 20`} stroke="#B8A890" strokeWidth={3} fill="none" opacity={0.7} />)}
    <rect x={150} y={-26} width={170} height={666} fill="#000" opacity={0.08} />
  </g>
);
