import React from 'react';
import {random} from 'remotion';
import {C, FONT} from '../theme';
import {EGYPTIAN, EGYPTIAN_2} from '../characters/cast';
import {Person} from '../characters/Person';

const INK = C.ink;

// New Kingdom Egyptian war chariot: light car, 6-spoke wheels at the rear, one horse drawn here (side view).

const leg = (hx: number, hy: number, a1: number, a2: number, col: string, key: string) => {
  const r = Math.PI / 180;
  const kx = hx + Math.sin(a1 * r) * 88;
  const ky = hy + Math.cos(a1 * r) * 88;
  const fx = kx + Math.sin((a1 - a2) * r) * 96;
  const fy = ky + Math.cos((a1 - a2) * r) * 96;
  return (
    <g key={key}>
      <polyline points={`${hx},${hy} ${kx},${ky} ${fx},${fy}`} fill="none" stroke={INK} strokeWidth={40} strokeLinecap="round" strokeLinejoin="round" />
      <polyline points={`${hx},${hy} ${kx},${ky} ${fx},${fy}`} fill="none" stroke={col} strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx={fx + 4} cy={fy + 4} rx={18} ry={10} fill="#2a1a10" stroke={INK} strokeWidth={5} />
    </g>
  );
};

export const SideHorse: React.FC<{t: number; speed?: number; color?: string; shade?: string}> = ({t, speed = 1, color = '#8A5A34', shade = '#6B4426'}) => {
  const g = t * Math.PI * 2 * 2.3 * speed;
  const legs = [
    {x: 245, o: 0, front: false},
    {x: 270, o: 0.6, front: false},
    {x: 395, o: 2.4, front: true},
    {x: 422, o: 3.0, front: true},
  ];
  const bob = speed > 0 ? Math.sin(g * 2) * 6 : 0;
  return (
    <g transform={`translate(0 ${bob})`}>
      {/* tail */}
      <path d={`M 212 -270 Q ${160 + Math.sin(g) * 10} -250 ${150 + Math.sin(g) * 16} -170`} fill="none" stroke={INK} strokeWidth={34} strokeLinecap="round" />
      <path d={`M 212 -270 Q ${160 + Math.sin(g) * 10} -250 ${150 + Math.sin(g) * 16} -170`} fill="none" stroke="#2a1a10" strokeWidth={22} strokeLinecap="round" />
      {legs.filter((l, i) => i % 2 === 0).map((l, i) => leg(l.x, -220, (l.front ? 1 : -1) * 28 * Math.sin(g + l.o) + (l.front ? 8 : -4), l.front ? -Math.max(0, Math.sin(g + l.o + 1)) * 60 : Math.max(0, Math.sin(g + l.o + 1)) * 50, shade, `b${i}`))}
      {/* body */}
      <ellipse cx={330} cy={-252} rx={128} ry={60} fill={color} stroke={INK} strokeWidth={8} />
      <path d="M 250 -205 Q 330 -190 420 -210 Q 400 -230 330 -228 Q 270 -226 250 -205 Z" fill={shade} />
      {/* blanket */}
      <path d="M 270 -306 Q 330 -318 380 -306 L 372 -250 Q 330 -244 280 -252 Z" fill={C.red} stroke={INK} strokeWidth={5} />
      <path d="M 280 -258 Q 330 -250 372 -256" stroke={C.gold} strokeWidth={6} fill="none" />
      {/* neck + head */}
      <path d="M 392 -290 Q 420 -360 452 -400 L 500 -386 Q 478 -320 460 -238 Z" fill={color} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 446 -410 Q 470 -446 506 -432 L 566 -362 Q 578 -338 552 -330 L 520 -334 Q 490 -352 470 -366 Z" fill={color} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
      <path d="M 466 -424 L 474 -462 L 490 -428 Z" fill={color} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d="M 396 -300 Q 418 -370 450 -412" fill="none" stroke="#2a1a10" strokeWidth={18} strokeLinecap="round" />
      <circle cx={502} cy={-398} r={11} fill="#FFFDF7" stroke={INK} strokeWidth={4} />
      <circle cx={505} cy={-397} r={5} fill={INK} />
      <circle cx={548} cy={-346} r={4} fill={INK} />
      {/* plume + harness */}
      <path d={`M 478 -440 Q ${470 + Math.sin(g) * 4} -500 ${460 + Math.sin(g) * 8} -540 Q 492 -500 488 -440 Z`} fill={C.red} stroke={INK} strokeWidth={5} />
      <path d={`M 486 -440 Q ${500 + Math.sin(g) * 4} -496 ${506 + Math.sin(g) * 8} -530 Q 500 -490 494 -440 Z`} fill={C.blue} stroke={INK} strokeWidth={4} />
      <path d="M 470 -366 L 520 -334 M 456 -404 L 552 -352" stroke={C.gold} strokeWidth={6} fill="none" />
      <path d="M 396 -300 Q 420 -250 450 -246" stroke="#5a3a22" strokeWidth={14} fill="none" />
      {legs.filter((l, i) => i % 2 === 1).map((l, i) => leg(l.x, -220, (l.front ? 1 : -1) * 28 * Math.sin(g + l.o) + (l.front ? 8 : -4), l.front ? -Math.max(0, Math.sin(g + l.o + 1)) * 60 : Math.max(0, Math.sin(g + l.o + 1)) * 50, color, `f${i}`))}
    </g>
  );
};

export const Wheel: React.FC<{r?: number; angle: number; blur?: number}> = ({r = 95, angle, blur = 0}) => (
  <g>
    <circle r={r} fill="none" stroke={INK} strokeWidth={30} />
    <circle r={r} fill="none" stroke="#8B5A2B" strokeWidth={18} />
    <circle r={r - 9} fill="none" stroke="#5E3A1C" strokeWidth={4} />
    <g transform={`rotate(${angle})`}>
      {[0, 60, 120].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <line x1={0} y1={-r + 6} x2={0} y2={r - 6} stroke={INK} strokeWidth={16} />
          <line x1={0} y1={-r + 6} x2={0} y2={r - 6} stroke="#A8743E" strokeWidth={8} />
        </g>
      ))}
    </g>
    {blur > 0 && <circle r={r * 0.6} fill="#A8743E" opacity={0.25 * blur} />}
    <circle r={r * 0.17} fill="#A8743E" stroke={INK} strokeWidth={7} />
    <circle r={r * 0.06} fill={C.gold} />
  </g>
);

/** Side-view chariot facing right. Origin = ground under the wheel. */
export const SideChariot: React.FC<{
  t: number;
  x?: number;
  y?: number;
  scale?: number;
  flip?: boolean;
  speed?: number;
  dark?: number;
  label?: string;
  labelP?: number;
  crew?: 1 | 2;
  seed?: number;
  dust?: boolean;
}> = ({t, x = 0, y = 0, scale = 1, flip = false, speed = 1, dark = 0, label, labelP = 0, crew = 2, seed = 0, dust = true}) => {
  const angle = t * 360 * 0.9 * speed;
  const tt = t + seed * 0.31;
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}>
      <g style={{filter: dark > 0 ? `brightness(${1 - 0.82 * dark}) saturate(${1 - 0.8 * dark}) contrast(${1 + 0.2 * dark})` : undefined}}>
        {dust &&
          speed > 0 &&
          Array.from({length: 7}).map((_, i) => {
            const life = (tt * 1.4 + i / 7) % 1;
            return <circle key={i} cx={-80 - life * 260} cy={-20 - life * 60 + random(`du${seed}${i}`) * 20} r={20 + life * 70} fill="#C9AE84" opacity={0.5 * (1 - life)} />;
          })}
        {/* pole to the yoke */}
        <path d="M 100 -130 Q 260 -150 400 -300" fill="none" stroke={INK} strokeWidth={18} strokeLinecap="round" />
        <path d="M 100 -130 Q 260 -150 400 -300" fill="none" stroke="#7a4a28" strokeWidth={9} strokeLinecap="round" />
        <SideHorse t={tt} speed={speed} />
        {/* crew stands in the car */}
        {crew === 2 && (
          <Person look={EGYPTIAN_2} x={-34} y={-124} scale={0.42} t={tt} seed={seed + 4} expression="determined" pose="spear" hideBelow lookX={0.7}
            extra={({r}) => <line x1={r[0]} y1={r[1] - 220} x2={r[0]} y2={r[1] + 120} stroke={INK} strokeWidth={10} />} />
        )}
        <Person look={EGYPTIAN} x={70} y={-118} scale={0.46} t={tt} seed={seed + 1} expression="determined" pose="reins" hideBelow lookX={0.8} />
        {/* reins */}
        <path d="M 130 -270 Q 300 -300 520 -350" stroke="#3a2416" strokeWidth={4} fill="none" />
        {/* car */}
        <path d="M -54 -108 L -54 -238 L 46 -238 Q 116 -238 116 -172 L 116 -108 Z" fill={C.red} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M -54 -238 L 46 -238 Q 116 -238 116 -172" fill="none" stroke={C.gold} strokeWidth={8} />
        <circle cx={34} cy={-172} r={22} fill="none" stroke={C.gold} strokeWidth={6} />
        <circle cx={34} cy={-172} r={7} fill={C.gold} />
        <path d="M -54 -130 L 116 -130" stroke={C.gold} strokeWidth={5} />
        <g transform="translate(0 -95)">
          <Wheel angle={angle} blur={Math.min(1, speed)} />
        </g>
      </g>
      {label && labelP > 0 && (
        <g transform={`translate(30 -600) scale(${flip ? -1 : 1} 1) scale(${0.7 + 0.3 * Math.min(1, labelP * 1.2)})`} opacity={Math.min(1, labelP * 2)}>
          <rect x={-170} y={-62} width={340} height={104} rx={14} fill={C.red} stroke={INK} strokeWidth={8} />
          <text x={0} y={18} textAnchor="middle" fontFamily={FONT.caption} fontWeight={800} fontSize={72} fill={C.offWhite} stroke={INK} strokeWidth={6} paintOrder="stroke">
            {label}
          </text>
        </g>
      )}
    </g>
  );
};

/** Chariot charging toward the camera (two horses, front view). Origin = ground centre. */
export const FrontChariot: React.FC<{t: number; x: number; y: number; scale: number; seed?: number; opacity?: number}> = ({t, x, y, scale, seed = 0, opacity = 1}) => {
  const g = (t + seed * 0.27) * Math.PI * 2 * 2.3;
  const bob = Math.sin(g * 2) * 6;
  const horse = (hx: number, k: number) => {
    const col = k ? '#7A4E2C' : '#8A5A34';
    const l1 = Math.sin(g + k) * 22;
    const l2 = Math.sin(g + k + Math.PI) * 22;
    return (
      <g key={hx} transform={`translate(${hx} 0)`}>
        {[[-26, l1], [26, l2]].map(([lx, lift], i) => (
          <g key={i}>
            <line x1={lx} y1={-200} x2={lx} y2={-30 - Math.max(0, lift)} stroke={INK} strokeWidth={34} strokeLinecap="round" />
            <line x1={lx} y1={-200} x2={lx} y2={-30 - Math.max(0, lift)} stroke={col} strokeWidth={22} strokeLinecap="round" />
            <ellipse cx={lx} cy={-22 - Math.max(0, lift)} rx={16} ry={10} fill="#2a1a10" />
          </g>
        ))}
        <ellipse cx={0} cy={-240} rx={62} ry={76} fill={col} stroke={INK} strokeWidth={8} />
        <path d="M -30 -330 Q 0 -350 30 -330 L 26 -210 Q 0 -196 -26 -210 Z" fill={col} stroke={INK} strokeWidth={8} />
        <path d="M -30 -460 Q 0 -480 30 -460 L 30 -330 Q 0 -300 -30 -330 Z" fill={col} stroke={INK} strokeWidth={8} strokeLinejoin="round" />
        <path d="M -8 -455 L 8 -455 L 6 -340 L -6 -340 Z" fill="#F4EFE4" />
        <path d="M -28 -460 L -40 -500 L -14 -470 Z M 28 -460 L 40 -500 L 14 -470 Z" fill={col} stroke={INK} strokeWidth={5} />
        <circle cx={-32} cy={-420} r={9} fill="#FFFDF7" stroke={INK} strokeWidth={4} />
        <circle cx={32} cy={-420} r={9} fill="#FFFDF7" stroke={INK} strokeWidth={4} />
        <path d={`M -6 -472 Q ${-10 + Math.sin(g) * 4} -540 ${-4 + Math.sin(g) * 8} -580 Q 10 -530 6 -472 Z`} fill={C.red} stroke={INK} strokeWidth={4} />
        <rect x={-30} y={-300} width={60} height={14} fill={C.gold} stroke={INK} strokeWidth={4} />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={opacity}>
      <g transform={`translate(0 ${bob})`}>
        {Array.from({length: 6}).map((_, i) => {
          const life = (t * 1.2 + i / 6 + seed) % 1;
          const sd = i % 2 ? 1 : -1;
          return <circle key={i} cx={sd * (180 + life * 140)} cy={-60 - life * 140} r={40 + life * 90} fill="#C9AE84" opacity={0.55 * (1 - life)} />;
        })}
        {[-1, 1].map((sd) => (
          <g key={sd}>
            <ellipse cx={sd * 165} cy={-110} rx={20} ry={105} fill="#8B5A2B" stroke={INK} strokeWidth={8} />
            <line x1={sd * 165} y1={-200 + ((t * 600) % 180)} x2={sd * 165} y2={-190 + ((t * 600) % 180)} stroke={INK} strokeWidth={10} />
          </g>
        ))}
        <path d="M -150 -380 L 150 -380 L 150 -170 L -150 -170 Z" fill={C.red} stroke={INK} strokeWidth={8} />
        <path d="M -150 -380 L 150 -380" stroke={C.gold} strokeWidth={10} />
        <Person look={EGYPTIAN} x={0} y={-250} scale={0.42} t={t} seed={seed + 2} expression="determined" pose="hold" hideBelow />
        <path d="M -150 -300 L 150 -300 L 150 -170 L -150 -170 Z" fill={C.red} stroke={INK} strokeWidth={8} />
        {horse(-78, 0)}
        {horse(78, 1)}
      </g>
    </g>
  );
};
