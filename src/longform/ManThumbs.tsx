// Thumbnail options for the long-form story "The Man" (1280x720). Original vector art: the man from the story (large
// jacket, odd hat, hollow eyes, crooked grin, flip knife), the rainy street, the broken bedroom door, the dark house.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Outside, OutsideRain, Glass, Room} from './RainyWindow';

const TW = 1280, TH = 720;
const TXT: React.CSSProperties = {position: 'absolute', fontFamily: "'Montserrat', sans-serif", fontWeight: 800, lineHeight: 0.95,
  paintOrder: 'stroke fill', letterSpacing: -1, whiteSpace: 'pre'};
const Words: React.FC<{lines: Array<[string, string, number]>; x: number; y: number; align?: 'left' | 'right' | 'center'; w?: number}> = ({lines, x, y, align = 'left', w = 620}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, textAlign: align}}>
    {lines.map(([t, col, size], i) => (
      <div key={i} style={{...TXT, position: 'relative', fontSize: size, color: col, WebkitTextStroke: `${Math.round(size * 0.12)}px #000`,
        textShadow: '0 6px 18px rgba(0,0,0,0.9)'}}>{t}</div>
    ))}
  </div>
);
const RED = '#E0262B', WHITE = '#F4F1EA';

/** The man's face: pale, hollow eye sockets with pin-point eyes, angled brows, a crooked yellow grin, the odd hat. */
const Face: React.FC<{x: number; y: number; s?: number; id: string; lit?: string; litSide?: 1 | -1; grin?: number; collar?: boolean}> =
  ({x, y, s = 1, id, lit = '#ffb867', litSide = 1, grin = 1, collar = true}) => {
  const mouth = `M-74 ${74 - 6 * grin} Q-10 ${132 + 20 * grin} 82 ${60 - 4 * grin} Q8 ${100 + 6 * grin} -74 ${74 - 6 * grin}Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs>
        <radialGradient id={`${id}sk`} cx={litSide === 1 ? 0.68 : 0.32} cy="0.42" r="0.8">
          <stop offset="0" stopColor="#c9c0ac" /><stop offset="0.4" stopColor="#8a8172" /><stop offset="0.75" stopColor="#3a352e" /><stop offset="1" stopColor="#100e0c" />
        </radialGradient>
        <radialGradient id={`${id}eye`}><stop offset="0" stopColor="#000" /><stop offset="0.65" stopColor="#060504" /><stop offset="1" stopColor="#2a251f" stopOpacity="0" /></radialGradient>
        <filter id={`${id}bl`} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9" /></filter>
        <clipPath id={`${id}m`}><path d={mouth} /></clipPath>
        <linearGradient id={`${id}lit`} x1={litSide === 1 ? 1 : 0} y1="0" x2={litSide === 1 ? 0 : 1} y2="0">
          <stop offset="0" stopColor={lit} stopOpacity="0.55" /><stop offset="0.4" stopColor={lit} stopOpacity="0" />
        </linearGradient>
      </defs>
      {collar && <path d="M-120 110 Q-70 205 0 212 Q70 205 120 110 L230 330 L-230 330 Z" fill="#0a0c0f" />}
      {collar && <path d="M-120 110 L-60 205 L-150 330 M120 110 L60 205 L150 330" stroke="#1d2128" strokeWidth={6} fill="none" />}
      <path d="M-96 -60 Q-104 58 -62 120 Q-22 168 2 168 Q26 168 64 120 Q104 58 96 -60 Q92 -122 0 -126 Q-92 -122 -96 -60Z" fill={`url(#${id}sk)`} />
      <path d="M-96 -60 Q-104 58 -62 120 Q-22 168 2 168 Q26 168 64 120 Q104 58 96 -60 Q92 -122 0 -126 Q-92 -122 -96 -60Z" fill={`url(#${id}lit)`} />
      <g filter={`url(#${id}bl)`}><ellipse cx={-62} cy={60} rx={22} ry={46} fill="#000" opacity={0.5} /><ellipse cx={64} cy={56} rx={20} ry={44} fill="#000" opacity={0.42} /><ellipse cx={0} cy={150} rx={70} ry={30} fill="#000" opacity={0.5} /></g>
      <ellipse cx={-40} cy={-12} rx={38} ry={30} fill={`url(#${id}eye)`} /><ellipse cx={42} cy={-14} rx={38} ry={30} fill={`url(#${id}eye)`} />
      <circle cx={-35} cy={-10} r={3.2} fill="#f6f1e4" /><circle cx={43} cy={-12} r={3.2} fill="#f6f1e4" />
      <path d="M-80 -46 Q-45 -46 -12 -30" stroke="#15120f" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M14 -32 Q48 -50 82 -50" stroke="#15120f" strokeWidth={8} fill="none" strokeLinecap="round" />
      <path d="M-4 2 Q-14 40 -16 50 Q0 58 16 50" stroke="#2f2a24" strokeWidth={3.5} fill="none" />
      <path d="M-30 40 Q-50 60 -64 66 M34 36 Q54 52 70 56" stroke="#2f2a24" strokeWidth={3} fill="none" opacity={0.7} />
      <path d={mouth} fill="#080404" />
      <g clipPath={`url(#${id}m)`}>
        {Array.from({length: 11}, (_, i) => {
          const tx = -70 + i * 14.5, ty = 70 + 8 * Math.sin((i / 10) * Math.PI) * grin - 10 + (i % 3 === 1 ? 2 : 0);
          return <rect key={i} x={tx} y={ty} width={13} height={22 + (i % 2) * 4} rx={3} fill={i % 4 === 2 ? '#a99a6c' : '#d2c49a'} stroke="#3a2e1c" strokeWidth={1.5} />;
        })}
        {Array.from({length: 9}, (_, i) => {
          const tx = -56 + i * 14.5, ty = 98 + 14 * Math.sin((i / 8) * Math.PI) * grin;
          return <rect key={i} x={tx} y={ty} width={12} height={20} rx={3} fill="#bfae80" stroke="#3a2e1c" strokeWidth={1.5} />;
        })}
      </g>
      <path d={mouth} fill="none" stroke="#1a0f0c" strokeWidth={3} />
      <ellipse cx={0} cy={-82} rx={110} ry={30} fill="#000" opacity={0.55} />
      <path d="M-160 -92 Q0 -132 160 -92 Q172 -80 150 -74 Q0 -106 -150 -74 Q-172 -80 -160 -92Z" fill="#0b0d10" />
      <path d="M-94 -96 Q-98 -178 -60 -194 Q0 -210 60 -194 Q98 -178 94 -96 Q0 -114 -94 -96Z" fill="#101216" />
      <path d="M-93 -112 Q0 -132 93 -112 L94 -96 Q0 -114 -94 -96Z" fill="#26201a" />
      <path d={`M${litSide * 60} -194 Q${litSide * 98} -178 ${litSide * 94} -96`} stroke={lit} strokeWidth={3} fill="none" opacity={0.5} />
    </g>
  );
};

const Knife: React.FC<{x: number; y: number; r?: number; s?: number; glint?: string; skin?: string}> = ({x, y, r = -20, s = 1, glint = '#fff', skin = '#7d7466'}) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    <path d="M-6 -2 L6 -2 Q10 -60 2 -104 Q-4 -96 -8 -60 Z" fill="#aab2bb" />
    <path d="M3 -6 Q7 -58 2 -98" stroke={glint} strokeWidth={2.5} opacity={0.85} fill="none" />
    <path d="M2 -110 L2 -92 M-7 -101 L11 -101" stroke={glint} strokeWidth={2} opacity={0.9} />
    <rect x={-9} y={-6} width={18} height={70} rx={6} fill="#121316" />
    <path d="M-30 6 Q-34 -6 -18 -8 L22 -8 Q34 -6 32 8 L32 52 Q30 66 14 68 L-18 68 Q-32 64 -30 50 Z" fill={skin} />
    <path d="M-30 20 L28 20 M-30 34 L28 34 M-28 48 L26 48" stroke="#2a251f" strokeWidth={3} opacity={0.7} />
    <path d="M-30 6 Q-40 -10 -24 -16 Q-12 -18 -10 -6" fill={skin} stroke="#2a251f" strokeWidth={2} />
    <path d="M-30 64 L-40 140 L40 140 L32 64 Z" fill="#0a0c0f" />
  </g>
);

const Vig: React.FC<{k?: number; cx?: number; cy?: number}> = ({k = 0.85, cx = 0.5, cy = 0.5}) => (
  <><defs><radialGradient id="tvig" cx={cx} cy={cy} r="0.75"><stop offset="0.45" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity={k} /></radialGradient></defs>
    <rect width={TW} height={TH} fill="url(#tvig)" /></>
);
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => <svg width={TW} height={TH} style={{position: 'absolute'}}>{children}</svg>;

// A: he was waiting behind the kitchen wall
export const ManThumbA: React.FC = () => (
  <AbsoluteFill style={{background: '#050506'}}>
    <Svg>
      <defs><linearGradient id="aw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#0a0b0e" /><stop offset="1" stopColor="#1a1c22" /></linearGradient>
        <radialGradient id="ag" cx="0.6" cy="0.4" r="0.6"><stop offset="0" stopColor="#3a4a66" stopOpacity="0.55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient></defs>
      <rect width={TW} height={TH} fill="url(#ag)" />
      <Face x={820} y={340} s={1.35} id="fa" lit="#8fb0ff" litSide={-1} grin={1.2} />
      <rect x={0} y={0} width={770} height={TH} fill="url(#aw)" />
      <rect x={766} y={0} width={8} height={TH} fill="#3c4458" />
      <Knife x={1030} y={655} r={14} s={1.3} glint="#dfe8ff" skin="#6f6a62" />
      <Vig k={0.8} cx={0.55} />
    </Svg>
    <Words x={40} y={90} w={700} lines={[['HE WAS', WHITE, 116], ['ALREADY', WHITE, 116], ['INSIDE', RED, 160]]} />
  </AbsoluteFill>
);

// B: looking out the rainy window — he is standing under the streetlight, looking up
export const ManThumbB: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <div style={{position: 'absolute', width: 1920, height: 1080, transform: 'scale(0.6667)', transformOrigin: '0 0'}}>
      <div style={{position: 'absolute', inset: 0, filter: 'blur(5px)'}}><Outside t={3} suv={false} /></div>
      {/* OUR side of the street: his Jeep parked at our curb, him standing beside it — real-world sizes
          (Jeep ~4.6 m long x 1.6 m tall, man ~1.8 m), so the car is a little shorter than he is */}
      <svg width={1920} height={1080} style={{position: 'absolute', filter: 'blur(2.2px)'}}>
        <defs>
          <linearGradient id="nearRoad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141a22" /><stop offset="1" stopColor="#0c1016" /></linearGradient>
          <linearGradient id="jeepRefl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#000" stopOpacity="0.55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
        </defs>
        <rect x={0} y={872} width={1920} height={10} fill="#232a33" />
        <rect x={0} y={882} width={1920} height={60} fill="#151a21" />
        <path d="M0 872 L1920 872" stroke="#ffb867" strokeWidth={1.5} opacity={0.18} />
        {/* the Jeep (side view, facing left), drawn in centimetres */}
        <g transform="translate(440 870) scale(1.674)">
          <ellipse cx={230} cy={2} rx={250} ry={7} fill="#000" opacity={0.7} />
          <rect x={0} y={2} width={460} height={30} fill="url(#jeepRefl)" />
          <path d="M6 -24 L2 -62 Q2 -80 16 -84 L118 -94 L166 -150 Q171 -158 186 -158 L440 -158 Q454 -158 456 -146 L461 -72 L459 -24 Z" fill="#06080b" />
          <path d="M162 -112 L190 -148 L274 -148 L274 -112 Z M282 -112 L282 -148 L360 -148 L360 -112 Z M368 -112 L368 -148 L436 -148 L442 -112 Z" fill="#121a26" />
          <path d="M120 -94 L164 -146" stroke="#1d2735" strokeWidth={3} />
          <path d="M278 -110 L278 -30 M364 -110 L364 -30 M176 -108 L170 -40" stroke="#000" strokeWidth={1.4} />
          <rect x={252} y={-100} width={16} height={3.5} rx={1.5} fill="#1a212b" /><rect x={338} y={-100} width={16} height={3.5} rx={1.5} fill="#1a212b" />
          <path d="M196 -164 L434 -164 M210 -158 L210 -164 M420 -158 L420 -164" stroke="#06080b" strokeWidth={3} />
          <path d="M196 -164 L434 -164" stroke="#ffb867" strokeWidth={1.2} opacity={0.45} />
          <path d="M300 -158 L440 -158 Q454 -158 456 -146 L461 -72" stroke="#ffb867" strokeWidth={1.6} fill="none" opacity={0.55} />
          <path d="M8 -60 L459 -52" stroke="#ffb867" strokeWidth={0.8} opacity={0.15} />
          <rect x={452} y={-128} width={7} height={36} rx={2} fill="#7a1616" opacity={0.55} />
          <rect x={4} y={-78} width={8} height={12} rx={2} fill="#1c222b" />
          {[95, 372].map((x) => (
            <g key={x}>
              <path d={`M${x - 48} -24 Q${x - 46} -86 ${x} -86 Q${x + 46} -86 ${x + 48} -24 Z`} fill="#020304" />
              <circle cx={x} cy={-37} r={37} fill="#030405" />
              <circle cx={x} cy={-37} r={22} fill="#0d1118" />
              <circle cx={x} cy={-37} r={6} fill="#05070a" />
              <path d={`M${x + 8} -57 A21 21 0 0 1 ${x + 21} -42`} stroke="#ffb867" strokeWidth={1.4} fill="none" opacity={0.4} />
            </g>
          ))}
        </g>
        {/* him, on the sidewalk by the back of the Jeep, looking up at the window */}
        <g transform="translate(1330 900) scale(0.82)">
          <ellipse cx={0} cy={4} rx={60} ry={10} fill="#000" opacity={0.6} />
          <path d="M-34 0 L-26 -120 L-44 -128 L-50 -250 Q-40 -292 0 -296 Q40 -292 50 -250 L44 -128 L26 -120 L34 0 L10 0 L4 -100 L-4 -100 L-10 0 Z" fill="#030405" />
          <ellipse cx={0} cy={-318} rx={26} ry={30} fill="#030405" />
          <path d="M-46 -330 Q0 -344 46 -330 Q50 -324 40 -322 Q0 -334 -40 -322 Q-50 -324 -46 -330Z" fill="#030405" />
          <path d="M-26 -332 Q-26 -366 0 -368 Q26 -366 26 -332Z" fill="#030405" />
          <path d="M44 -250 L50 -128" stroke="#ffb867" strokeWidth={3} opacity={0.6} />
          <path d="M26 -362 Q40 -336 46 -330" stroke="#ffb867" strokeWidth={2} fill="none" opacity={0.45} />
          <circle cx={-9} cy={-318} r={3.6} fill="#fff4dc" /><circle cx={9} cy={-318} r={3.6} fill="#fff4dc" />
        </g>
      </svg>
      {/* a faint glint around his eyes, unblurred so they stay sharp */}
      <svg width={1920} height={1080} style={{position: 'absolute'}}>
        <circle cx={1322.6} cy={639.2} r={6} fill="#fff1d6" opacity={0.12} /><circle cx={1337.4} cy={639.2} r={6} fill="#fff1d6" opacity={0.12} />
        <circle cx={1322.6} cy={639.2} r={2.6} fill="#fffaf0" /><circle cx={1337.4} cy={639.2} r={2.6} fill="#fffaf0" />
      </svg>
      <OutsideRain t={3} />
      <Glass t={3} />
      <Room t={3} />
    </div>
    <Svg><Vig k={0.55} /></Svg>
    <Words x={40} y={40} w={760} lines={[['HE KNOWS', WHITE, 100], ['WHERE I LIVE', RED, 100]]} />
  </AbsoluteFill>
);

// C: the bedroom door kicked in — his arm through the hole, reaching for the lock
export const ManThumbC: React.FC = () => (
  <AbsoluteFill style={{background: '#040404'}}>
    <Svg>
      <defs>
        <linearGradient id="cd" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#2c241c" /><stop offset="0.5" stopColor="#3a3026" /><stop offset="1" stopColor="#221b15" /></linearGradient>
        <radialGradient id="ch" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#ffe2b0" /><stop offset="0.6" stopColor="#d79a55" /><stop offset="1" stopColor="#5a3a1c" /></radialGradient>
      </defs>
      <rect x={300} y={0} width={680} height={TH} fill="url(#cd)" />
      {[[340, 40, 600, 250], [340, 380, 600, 300]].map(([x, y, w, h], i) => <rect key={i} x={x} y={y} width={w} height={h} fill="none" stroke="#17120e" strokeWidth={10} opacity={0.6} />)}
      <path d="M520 470 L560 420 L600 452 L640 404 L700 440 L748 418 L770 470 L742 520 L780 580 L720 610 L690 650 L630 625 L580 655 L548 600 L500 580 L530 530 Z" fill="url(#ch)" />
      <path d="M520 470 L560 420 L600 452 L640 404 L700 440 L748 418 L770 470 L742 520 L780 580 L720 610 L690 650 L630 625 L580 655 L548 600 L500 580 L530 530 Z" fill="none" stroke="#120d09" strokeWidth={8} />
      {[[505, 440, 470, 400], [770, 430, 810, 380], [780, 600, 830, 640], [520, 620, 470, 660], [640, 400, 650, 350]].map(([a, b, c, d], i) =>
        <path key={i} d={`M${a} ${b} L${c} ${d}`} stroke="#120d09" strokeWidth={5} />)}
      {/* his arm and hand through the hole, reaching up to the lock */}
      <path d="M640 560 Q700 520 760 470 L790 488 Q730 548 670 600 Z" fill="#07080a" />
      <path d="M760 470 Q790 446 812 452 Q830 458 826 474 Q814 480 800 478 L796 492 Z" fill="#b5a996" />
      <path d="M812 452 L842 438 M818 460 L848 452 M820 468 L846 468" stroke="#b5a996" strokeWidth={9} strokeLinecap="round" />
      <rect x={846} y={420} width={26} height={60} rx={6} fill="#a28a5a" stroke="#120d09" strokeWidth={4} />
      <circle cx={859} cy={440} r={7} fill="#3a2e1c" />
      <rect x={300} y={0} width={680} height={TH} fill="#000" opacity={0.15} />
      <Vig k={0.9} cx={0.5} cy={0.65} />
    </Svg>
    <Words x={36} y={36} w={360} lines={[['LOCK', WHITE, 120], ['YOUR', WHITE, 120], ['DOOR', RED, 150]]} />
  </AbsoluteFill>
);

// D: "I never checked it" — the grin in the rain with the flip knife, store neon on his face
export const ManThumbD: React.FC = () => (
  <AbsoluteFill style={{background: '#04070a'}}>
    <Svg>
      <defs><radialGradient id="dn" cx="0.2" cy="0.5" r="0.7"><stop offset="0" stopColor="#1f6f4a" stopOpacity="0.55" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <radialGradient id="dr" cx="0.95" cy="0.2" r="0.5"><stop offset="0" stopColor="#c0282b" stopOpacity="0.45" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient></defs>
      <rect width={TW} height={TH} fill="url(#dn)" /><rect width={TW} height={TH} fill="url(#dr)" />
      {Array.from({length: 120}, (_, i) => {
        const x = (i * 97) % TW, y = (i * 61) % TH, l = 30 + (i % 5) * 10;
        return <line key={i} x1={x} y1={y} x2={x - 6} y2={y + l} stroke="#bcd" strokeWidth={1.4} opacity={0.25} />;
      })}
      <Face x={860} y={330} s={1.4} id="fd" lit="#5fe0a0" litSide={-1} grin={1.3} />
      <Knife x={640} y={650} r={-10} s={1.5} glint="#e8fff4" skin="#6f8a78" />
      <Vig k={0.75} cx={0.6} />
    </Svg>
    <Words x={40} y={60} w={560} lines={[['"I NEVER', WHITE, 100], ['CHECKED', WHITE, 100], ['IT."', RED, 150]]} />
  </AbsoluteFill>
);

// E: on the phone with 911, back to the kitchen — he is right behind
export const ManThumbE: React.FC = () => (
  <AbsoluteFill style={{background: '#030304'}}>
    <Svg>
      <defs><radialGradient id="ep" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stopColor="#bcd4ff" stopOpacity="0.7" /><stop offset="1" stopColor="#bcd4ff" stopOpacity="0" /></radialGradient>
        <linearGradient id="ew" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a2233" /><stop offset="1" stopColor="#0a0d14" /></linearGradient></defs>
      <rect x={760} y={60} width={460} height={520} fill="url(#ew)" />
      <path d="M990 60 V580 M760 330 H1220" stroke="#05070b" strokeWidth={14} />
      <rect x={740} y={40} width={500} height={560} fill="none" stroke="#05070b" strokeWidth={30} />
      <Face x={470} y={390} s={1.15} id="fe" lit="#9fb8ff" litSide={1} grin={1.15} />
      <rect x={0} y={0} width={200} height={TH} fill="#050506" />
      {/* Jack from behind, phone at his ear */}
      <path d="M780 720 Q790 560 880 520 Q960 500 1040 520 Q1130 560 1140 720 Z" fill="#0b0c0f" />
      <rect x={925} y={455} width={56} height={70} fill="#0b0c0f" />
      <ellipse cx={955} cy={400} rx={78} ry={92} fill="#0e0f12" />
      <path d="M878 380 Q890 300 960 304 Q1030 310 1034 392 Q1000 350 960 346 Q910 348 878 380Z" fill="#050506" />
      <path d="M1040 560 Q1080 500 1048 430" stroke="#0b0c0f" strokeWidth={46} fill="none" strokeLinecap="round" />
      <rect x={1022} y={372} width={30} height={60} rx={6} fill="#dce8ff" transform="rotate(12 1037 402)" />
      <circle cx={1037} cy={402} r={110} fill="url(#ep)" />
      <Vig k={0.8} cx={0.45} />
    </Svg>
    <Words x={30} y={20} w={1220} align="center" lines={[["DON'T TURN AROUND", WHITE, 92]]} />
  </AbsoluteFill>
);

// F: the front door left unlocked — slightly open, his eye and grin in the gap
export const ManThumbF: React.FC = () => (
  <AbsoluteFill style={{background: '#020203'}}>
    <Svg>
      <defs><linearGradient id="fdoor" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#1d1813" /><stop offset="1" stopColor="#2e261e" /></linearGradient>
        <clipPath id="gap"><rect x={700} y={0} width={170} height={TH} /></clipPath></defs>
      <rect x={0} y={0} width={TW} height={TH} fill="#08080a" />
      <rect x={0} y={0} width={702} height={TH} fill="#0b0b0d" />
      <rect x={688} y={0} width={14} height={TH} fill="#1c1a17" />
      <g clipPath="url(#gap)"><rect x={700} y={0} width={170} height={TH} fill="#0e1420" /><Face x={790} y={340} s={1.5} id="ff" lit="#ffb867" litSide={-1} grin={1.2} /></g>
      <rect x={860} y={0} width={420} height={TH} fill="url(#fdoor)" />
      <rect x={910} y={60} width={320} height={260} fill="none" stroke="#120f0b" strokeWidth={10} opacity={0.7} />
      <rect x={910} y={390} width={320} height={290} fill="none" stroke="#120f0b" strokeWidth={10} opacity={0.7} />
      <circle cx={892} cy={380} r={16} fill="#8f7a52" stroke="#120f0b" strokeWidth={4} />
      <rect x={886} y={330} width={12} height={22} rx={3} fill="#8f7a52" />
      <Vig k={0.85} cx={0.55} />
    </Svg>
    <Words x={36} y={110} w={640} lines={[['THE DOOR', WHITE, 110], ['WAS', WHITE, 110], ['UNLOCKED', RED, 104]]} />
  </AbsoluteFill>
);

export const MAN_THUMBS = {ManThumbA, ManThumbB, ManThumbC, ManThumbD, ManThumbE, ManThumbF};
