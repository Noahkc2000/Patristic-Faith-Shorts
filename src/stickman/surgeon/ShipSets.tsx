/* Sets for "The navy surgeon who never went to medical school" (HMCS Cayuga, 1951).
   Clean 2D vector, same ink + flat-colour style as the Doodle Folk rig. Period notes:
   - HMCS Cayuga: Tribal-class destroyer, pennant 218 in Korea, two raked funnels, twin gun turrets, Royal Canadian Navy
     (the RCN flew the White Ensign at the stern until 1965); home port Esquimalt, B.C.
   - 1950s ship interiors: painted steel bulkheads with rivets and seams, round brass-rimmed portholes, pipes overhead,
     watertight doors with dogs (levers). Sick bay: operating table with a white sheet, a big round lamp, a glass cabinet.
   - The wounded are drawn calmly: blankets and bandages, eyes closed — no blood, no wounds. */
import React from 'react';
import {INK, shade} from '../Stick';
import {hash, Smoke} from '../bats/BaseSet';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

// ───────────────────────── sky + sea ─────────────────────────
export const SeaBack: React.FC<{t: number; horizon: number; id: string; sky?: [string, string]; sea?: [string, string]; h?: number; clouds?: boolean; roll?: number}> = ({
  t, horizon, id, sky = ['#9FB8C8', '#DCE6E8'], sea = ['#4E7891', '#2E5068'], h = 1920, clouds = true, roll = 0,
}) => {
  const hz = horizon + roll;
  return (
    <g>
      <defs>
        <linearGradient id={id + 'sk'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sky[0]} /><stop offset="1" stopColor={sky[1]} /></linearGradient>
        <linearGradient id={id + 'se'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={sea[0]} /><stop offset="1" stopColor={sea[1]} /></linearGradient>
      </defs>
      <rect x={-300} y={-300} width={1680} height={hz + 300} fill={`url(#${id}sk)`} />
      {clouds && [0, 1, 2, 3].map((k) => {
        const cx = ((hash(k * 7 + 3) * 1400 + t * (8 + k * 3)) % 1500) - 210;
        const cy = hz - 120 - hash(k * 5 + 1) * (hz * 0.55);
        const s = 0.7 + hash(k * 11) * 0.8;
        return (
          <g key={k} transform={`translate(${cx} ${cy}) scale(${s})`} opacity={0.85}>
            <path d="M -120 20 Q -120 -20 -70 -22 Q -50 -70 0 -60 Q 50 -86 86 -40 Q 132 -40 130 4 Q 132 22 110 24 L -100 24 Q -122 24 -120 20 Z" fill="#F3F6F6" stroke={shade(sky[0], -0.15)} strokeWidth={3} />
          </g>
        );
      })}
      <rect x={-300} y={hz} width={1680} height={h - hz + 600} fill={`url(#${id}se)`} />
      <rect x={-300} y={hz - 3} width={1680} height={8} fill="#FFFFFF" opacity={0.25} />
      {/* wave crests: rows spaced closer near the horizon, drifting at different speeds */}
      {Array.from({length: 11}, (_, r) => {
        const d = (r + 1) / 11;
        const y = hz + Math.pow(d, 1.7) * (h - hz + 200);
        const sp = 0.6 + d * 2.4;
        const len = 18 + d * 70, gap = 60 + d * 190;
        return Array.from({length: Math.ceil(1700 / gap) + 2}, (_, k) => {
          const x = ((k * gap + hash(r * 31 + k) * gap * 0.8 + t * sp * 14) % (1700 + gap)) - 300;
          const bob = Math.sin(t * (1.4 + d) + k + r) * 3 * d;
          return <path key={r + '-' + k} d={`M ${x} ${y + bob} q ${len / 2} ${-len * 0.16} ${len} 0`} stroke="#E6F0F2" strokeWidth={2 + d * 4} fill="none" strokeLinecap="round" opacity={0.35 + d * 0.35} />;
        });
      })}
    </g>
  );
};

// ───────────────────────── the destroyer (side view, bow to the right) ─────────────────────────
export const WhiteEnsign: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => {
  const wv = (u: number) => Math.sin(t * 6 - u * 0.08) * 6 * (u / 120);
  const pts = (u: number, v: number) => `${u} ${v + wv(u)}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={`M 0 0 L ${pts(120, 0)} L ${pts(120, 72)} L ${pts(0, 72)} Z`} fill="#F6F4EE" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      {/* red St George's cross */}
      <path d={`M ${pts(0, 31)} L ${pts(120, 31)} L ${pts(120, 41)} L ${pts(0, 41)} Z`} fill="#C8352B" />
      <path d={`M 66 ${wv(66)} L 76 ${wv(76)} L 76 ${72 + wv(76)} L 66 ${72 + wv(66)} Z`} fill="#C8352B" />
      {/* Union flag canton (simplified) */}
      <rect x={0} y={0} width={54} height={34} fill="#1F3A7A" />
      <path d="M 0 0 L 54 34 M 54 0 L 0 34" stroke="#F6F4EE" strokeWidth={7} />
      <path d="M 0 0 L 54 34 M 54 0 L 0 34" stroke="#C8352B" strokeWidth={2.5} />
      <path d="M 27 0 L 27 34 M 0 17 L 54 17" stroke="#F6F4EE" strokeWidth={10} />
      <path d="M 27 0 L 27 34 M 0 17 L 54 17" stroke="#C8352B" strokeWidth={5} />
      <path d={`M 0 0 L ${pts(120, 0)} L ${pts(120, 72)} L ${pts(0, 72)} Z`} fill="none" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    </g>
  );
};

export const Destroyer: React.FC<{x: number; y: number; s?: number; t: number; id: string; smoke?: boolean}> = ({x, y, s = 1, t, id, smoke = true}) => {
  const roll = Math.sin(t * 1.1) * 1.2, heave = Math.sin(t * 1.3 + 1) * 5;
  const hull = '#7E8B94', hullDk = '#5E6A73', sup = '#8E9AA2', deck = -78;
  return (
    <g transform={`translate(${x} ${y + heave}) scale(${s}) rotate(${roll})`}>
      {smoke && [-40, -150].map((fx, k) => (
        <g key={k} opacity={0.55}>{[0, 1].map((j) => <Smoke key={j} x={fx - 40 + j * -30} y={-290 - j * 24} s={0.26 + j * 0.08} t={t + j * 0.7 + k} k={0.7} seed={k * 3 + j} col="#A8A6A4" drift={-50} />)}</g>
      ))}
      {/* mast + radar */}
      <path d="M 120 -260 L 128 -420 M 128 -420 L 136 -260 M 96 -380 L 162 -380" stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <rect x={104} y={-436} width={52} height={14} rx={4} fill={sup} stroke={INK} strokeWidth={4} transform={`rotate(${Math.sin(t * 3) * 12} 130 -429)`} />
      <path d="M 128 -420 L 480 -100 M 128 -420 L -480 -80" stroke={INK} strokeWidth={2} opacity={0.6} />
      {/* funnels (raked aft) */}
      {[[-40, 1], [-150, 0.92]].map(([fx, k]) => (
        <g key={fx}>
          <path d={`M ${fx - 28} ${deck - 46} L ${fx - 46} ${deck - 46 - 150 * k} L ${fx + 10} ${deck - 46 - 150 * k} L ${fx + 28} ${deck - 46} Z`} fill={sup} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d={`M ${fx - 46} ${deck - 46 - 150 * k} L ${fx - 43} ${deck - 46 - 130 * k} L ${fx + 13} ${deck - 46 - 130 * k} L ${fx + 10} ${deck - 46 - 150 * k} Z`} fill="#2A2A30" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        </g>
      ))}
      {/* superstructure: deckhouse + bridge */}
      <path d={`M -230 ${deck} L -230 ${deck - 46} L 300 ${deck - 50} L 300 ${deck - 8} Z`} fill={sup} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M 140 ${deck - 50} L 140 ${deck - 150} L 250 ${deck - 150} L 286 ${deck - 50} Z`} fill={sup} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d={`M 150 ${deck - 150} L 150 ${deck - 182} L 236 ${deck - 182} L 252 ${deck - 150} Z`} fill={shade(sup, 0.08)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {[0, 1, 2, 3].map((k) => <rect key={k} x={160 + k * 22} y={deck - 172} width={14} height={12} rx={2} fill="#2E3A44" />)}
      {/* ship's boat */}
      <path d={`M -120 ${deck - 58} Q -60 ${deck - 40} 10 ${deck - 58} L 0 ${deck - 76} L -110 ${deck - 76} Z`} fill="#E8E4DA" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      {/* gun turrets: A + B forward, X aft */}
      {[[400, deck - 26, 1], [300, deck - 70, 1], [-330, deck + 6, -1]].map(([gx, gy, dir], k) => (
        <g key={k} transform={`translate(${gx} ${gy})`}>
          <path d={`M ${12 * dir} -18 L ${120 * dir} -26 M ${12 * dir} -8 L ${120 * dir} -14`} stroke={INK} strokeWidth={9} strokeLinecap="round" />
          <path d={`M ${12 * dir} -18 L ${118 * dir} -26 M ${12 * dir} -8 L ${118 * dir} -14`} stroke={hullDk} strokeWidth={4} strokeLinecap="round" />
          <path d="M -46 0 L -40 -32 Q 0 -44 40 -32 L 46 0 Z" fill={sup} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      ))}
      {/* hull: sheer rises to the bow */}
      <path d={`M -500 ${deck + 6} L -440 ${deck + 4} L 180 ${deck - 6} Q 380 ${deck - 14} 520 ${deck - 40} L 470 30 L -470 30 Q -500 0 -500 ${deck + 6} Z`} fill={hull} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M -470 -6 L 476 -6`} stroke={hullDk} strokeWidth={14} />
      {/* portholes */}
      {Array.from({length: 14}, (_, k) => <circle key={k} cx={-400 + k * 52} cy={deck + 30 - (k > 10 ? (k - 10) * 3 : 0)} r={5} fill="#2E3A44" />)}
      {/* pennant 218 */}
      <text x={400} y={deck + 50} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={44} fill="#F6F4EE" stroke={INK} strokeWidth={2} paintOrder="stroke">218</text>
      {/* rail */}
      <path d={`M -500 ${deck - 10} L -440 ${deck - 12} L 180 ${deck - 22} Q 380 ${deck - 30} 512 ${deck - 56}`} stroke={INK} strokeWidth={2.5} fill="none" opacity={0.7} />
      {/* ensign staff + White Ensign at the stern */}
      <path d={`M -492 ${deck + 6} L -500 ${deck - 110}`} stroke={INK} strokeWidth={5} strokeLinecap="round" />
      <g transform={`translate(-500 ${deck - 108}) scale(-1 1)`}><WhiteEnsign x={0} y={0} s={0.62} t={t} /></g>
      {/* bow wave */}
      <path d={`M 470 30 Q 520 6 560 18 Q 540 30 600 34 Q 540 44 470 40 Z`} fill="#F2F6F6" opacity={0.9} />
      <path d={`M -470 30 Q -540 20 -620 34`} stroke="#F2F6F6" strokeWidth={8} fill="none" strokeLinecap="round" opacity={0.7} />
    </g>
  );
};

// ───────────────────────── interiors ─────────────────────────
/** painted steel bulkhead with plates, seams and rivets */
export const Bulkhead: React.FC<{x: number; y: number; w: number; h: number; col?: string}> = ({x, y, w, h, col = '#B7C6BC'}) => (
  <g>
    <rect x={x} y={y} width={w} height={h} fill={col} />
    {Array.from({length: Math.ceil(w / 260) + 1}, (_, k) => (
      <g key={k}>
        <path d={`M ${x + k * 260} ${y} L ${x + k * 260} ${y + h}`} stroke={shade(col, -0.18)} strokeWidth={4} />
        {Array.from({length: Math.ceil(h / 60)}, (_, j) => <circle key={j} cx={x + k * 260 + 12} cy={y + 30 + j * 60} r={4} fill={shade(col, -0.22)} />)}
      </g>
    ))}
    {Array.from({length: Math.ceil(h / 300)}, (_, j) => <path key={j} d={`M ${x} ${y + j * 300 + 280} L ${x + w} ${y + j * 300 + 280}`} stroke={shade(col, -0.12)} strokeWidth={3} />)}
  </g>
);

export const Porthole: React.FC<{x: number; y: number; r?: number; t: number; id: string; sky?: string; sea?: string}> = ({x, y, r = 80, t, id, sky = '#BFD3DD', sea = '#3F6A84'}) => {
  const tilt = Math.sin(t * 1.1) * 8, rise = Math.sin(t * 1.3 + 1) * r * 0.18;
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id={id + 'pc'}><circle r={r} /></clipPath></defs>
      <circle r={r + 22} fill="#C99A44" stroke={INK} strokeWidth={6} />
      <g clipPath={`url(#${id}pc)`}>
        <rect x={-r} y={-r} width={r * 2} height={r * 2} fill={sky} />
        <g transform={`rotate(${tilt}) translate(0 ${rise})`}>
          <rect x={-r * 2} y={0} width={r * 4} height={r * 3} fill={sea} />
          {[0, 1, 2].map((k) => <path key={k} d={`M ${-r + ((t * 30 + k * 60) % (r * 2))} ${14 + k * 22} q 12 -5 24 0`} stroke="#E6F0F2" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.6} />)}
        </g>
        <path d={`M ${-r * 0.6} ${-r * 0.7} L ${-r * 0.1} ${-r * 0.95}`} stroke="#FFFFFF" strokeWidth={10} opacity={0.35} strokeLinecap="round" />
      </g>
      <circle r={r} fill="none" stroke={INK} strokeWidth={6} />
      {Array.from({length: 8}, (_, k) => <circle key={k} cx={Math.cos((k / 8) * Math.PI * 2) * (r + 11)} cy={Math.sin((k / 8) * Math.PI * 2) * (r + 11)} r={4.5} fill="#8A6626" />)}
    </g>
  );
};

/** ceiling pipes */
export const Pipes: React.FC<{y: number; w?: number}> = ({y, w = 1080}) => (
  <g>
    <rect x={-100} y={y} width={w + 200} height={26} fill="#8E9A92" stroke={INK} strokeWidth={4} />
    <rect x={-100} y={y + 34} width={w + 200} height={16} fill="#A8836A" stroke={INK} strokeWidth={4} />
    {[120, 480, 860].map((px) => <rect key={px} x={px} y={y - 6} width={22} height={64} rx={4} fill="#6E7A72" stroke={INK} strokeWidth={3.5} />)}
  </g>
);

/** the big round operating lamp, hanging on a rod (it swings a little with the ship) */
export const OpLamp: React.FC<{x: number; y: number; s?: number; t: number; lit?: number}> = ({x, y, s = 1, t, lit = 1}) => {
  const sw = Math.sin(t * 1.1) * 5;
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${sw})`}>
      <path d="M 0 -400 L 0 -40" stroke={INK} strokeWidth={10} />
      <path d="M 0 -400 L 0 -40" stroke="#9AA49E" strokeWidth={5} />
      <path d="M -130 40 Q -120 -50 0 -54 Q 120 -50 130 40 Z" fill="#DCE2DE" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <ellipse cx={0} cy={40} rx={130} ry={22} fill={lit > 0 ? '#FFF6D6' : '#C9CFCB'} stroke={INK} strokeWidth={6} />
      {lit > 0 && <path d="M -120 52 L -260 600 L 260 600 L 120 52 Z" fill="#FFF6D6" opacity={0.18 * lit} />}
    </g>
  );
};

/** glass-fronted medicine cabinet */
export const Cabinet: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={0} y={0} width={220} height={300} rx={8} fill="#E6EAE6" stroke={INK} strokeWidth={5} />
    <rect x={14} y={14} width={192} height={272} fill="#CFE0E4" stroke={INK} strokeWidth={3.5} />
    {[100, 190].map((sy) => <path key={sy} d={`M 14 ${sy} L 206 ${sy}`} stroke={INK} strokeWidth={4} />)}
    {[[30, 100, '#B9783A', 22], [64, 100, '#E8E4D8', 18], [94, 100, '#6E9A7A', 26], [140, 100, '#B9783A', 20], [176, 100, '#E8E4D8', 16],
      [34, 190, '#E8E4D8', 24], [72, 190, '#9A4A3A', 18], [110, 190, '#B9783A', 28], [156, 190, '#E8E4D8', 22]].map(([bx, by, c, bh], k) => (
      <g key={k}><rect x={(bx as number) - 11} y={(by as number) - (bh as number) * 2.2} width={22} height={(bh as number) * 2.2} rx={5} fill={c as string} stroke={INK} strokeWidth={3} />
        <rect x={(bx as number) - 7} y={(by as number) - (bh as number) * 2.2 - 8} width={14} height={9} rx={2} fill="#3A3A40" /></g>
    ))}
    <path d="M 22 24 L 60 24 M 22 34 L 44 34" stroke="#FFFFFF" strokeWidth={5} opacity={0.5} strokeLinecap="round" />
    <path d="M 110 14 L 110 286" stroke={INK} strokeWidth={3.5} />
    <circle cx={100} cy={240} r={5} fill={INK} />
  </g>
);

/** operating table; `patient` draws a resting man under a blanket (head to the left, bandaged, eyes closed) */
export const OpTable: React.FC<{x: number; y: number; s?: number; patient?: boolean; t: number}> = ({x, y, s = 1, patient = false, t}) => {
  const br = Math.sin(t * 2.2) * 2;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -260 0 L -230 170 M 260 0 L 230 170 M -200 0 L -170 170 M 200 0 L 170 170" stroke="#5E6660" strokeWidth={12} strokeLinecap="round" />
      <path d="M -260 0 L -230 170 M 260 0 L 230 170" stroke={INK} strokeWidth={4} opacity={0.5} />
      <rect x={-290} y={-34} width={580} height={40} rx={10} fill="#9AA49E" stroke={INK} strokeWidth={5} />
      <path d="M -300 -40 Q 0 -54 300 -40 L 304 30 Q 0 46 -304 30 Z" fill="#F7F7F2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {patient && (
        <g>
          <ellipse cx={-206} cy={-70} rx={64} ry={34} fill="#F7F7F2" stroke={INK} strokeWidth={4} />
          <circle cx={-200} cy={-112} r={50} fill="#D8A27A" stroke={INK} strokeWidth={5} />
          <path d="M -246 -128 Q -200 -170 -152 -128 L -154 -108 Q -200 -140 -246 -108 Z" fill="#F4F2EC" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <path d="M -224 -110 Q -216 -104 -208 -110 M -188 -112 Q -180 -106 -172 -112" stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
          <path d="M -150 ${-60 - br} Q 0 ${-104 - br} 250 -64 L 290 -40 L -150 -40 Z" fill="#6E7A5A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
          <path d="M -150 -44 Q 60 -70 270 -46" stroke={shade('#6E7A5A', -0.2)} strokeWidth={4} fill="none" />
        </g>
      )}
    </g>
  );
};

/** steel instrument tray on a stand; `bullet` shows the removed bullet in the kidney dish */
export const InstrumentTray: React.FC<{x: number; y: number; s?: number; bullet?: number}> = ({x, y, s = 1, bullet = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M 0 0 L 0 260 M -60 260 L 60 260" stroke="#5E6660" strokeWidth={10} strokeLinecap="round" />
    <rect x={-120} y={-20} width={240} height={26} rx={6} fill="#C9D0CC" stroke={INK} strokeWidth={4.5} />
    <path d="M -100 -26 L -40 -30 M -90 -36 L -30 -34" stroke="#7E8A86" strokeWidth={6} strokeLinecap="round" />
    <path d="M 10 -24 Q 60 -54 110 -24 Q 60 -10 10 -24 Z" fill="#D9DEDB" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    {bullet > 0 && <ellipse cx={62} cy={-30} rx={10} ry={6} fill="#C8963A" stroke={INK} strokeWidth={3} opacity={bullet} />}
  </g>
);

/** watertight door (oval, with dogs) + a life ring with the ship's name */
export const DeckDoor: React.FC<{x: number; y: number; s?: number; open?: number}> = ({x, y, s = 1, open = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-120} y={-420} width={240} height={420} rx={70} fill="#2A3036" stroke={INK} strokeWidth={6} />
    <g transform={`translate(-120 0) scale(${1 - open * 0.75} 1) translate(120 0)`}>
      <rect x={-110} y={-410} width={220} height={400} rx={62} fill="#8E9A94" stroke={INK} strokeWidth={6} />
      {[-300, -140].map((dy) => <g key={dy}><rect x={76} y={dy} width={40} height={14} rx={6} fill="#5E6660" stroke={INK} strokeWidth={3} /><rect x={-116} y={dy} width={40} height={14} rx={6} fill="#5E6660" stroke={INK} strokeWidth={3} /></g>)}
    </g>
  </g>
);
export const LifeRing: React.FC<{x: number; y: number; s?: number; name?: string}> = ({x, y, s = 1, name = 'H.M.C.S. CAYUGA'}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={92} fill="#F2EEE4" stroke={INK} strokeWidth={6} />
    <circle r={50} fill="#9AA6A0" stroke={INK} strokeWidth={6} />
    {[0, 1, 2, 3].map((k) => <path key={k} d={`M ${Math.cos(k * Math.PI / 2 + 0.3) * 50} ${Math.sin(k * Math.PI / 2 + 0.3) * 50} A 50 50 0 0 1 ${Math.cos(k * Math.PI / 2 + 0.75) * 50} ${Math.sin(k * Math.PI / 2 + 0.75) * 50} L ${Math.cos(k * Math.PI / 2 + 0.75) * 92} ${Math.sin(k * Math.PI / 2 + 0.75) * 92} A 92 92 0 0 0 ${Math.cos(k * Math.PI / 2 + 0.3) * 92} ${Math.sin(k * Math.PI / 2 + 0.3) * 92} Z`} fill="#D2483A" stroke={INK} strokeWidth={4} />)}
    <defs><path id={`lr${Math.round(x)}${Math.round(y)}`} d="M -71 0 A 71 71 0 1 1 71 0" /></defs>
    <text fontFamily="Montserrat" fontWeight={800} fontSize={15} letterSpacing={1} fill="#241A28"><textPath href={`#lr${Math.round(x)}${Math.round(y)}`} startOffset="50%" textAnchor="middle">{name}</textPath></text>
  </g>
);

/** a wounded soldier on a stretcher, resting (blanket, bandaged head, eyes closed). Poles end at ±(len/2). */
export const Stretcher: React.FC<{x: number; y: number; s?: number; t: number; len?: number; rot?: number; seed?: number}> = ({x, y, s = 1, t, len = 420, rot = 0, seed = 1}) => {
  const br = Math.sin(t * 2 + seed) * 2;
  const skin = ['#C98E64', '#D9A27C', '#BF8458'][seed % 3];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={`M ${-len / 2} 0 L ${len / 2} 0`} stroke="#7A5A3A" strokeWidth={14} strokeLinecap="round" />
      <path d={`M ${-len / 2} 0 L ${len / 2} 0`} stroke={INK} strokeWidth={3} opacity={0.4} />
      <rect x={-len / 2 + 50} y={-14} width={len - 100} height={20} fill="#B9A882" stroke={INK} strokeWidth={4} />
      <circle cx={-len / 2 + 96} cy={-42} r={34} fill={skin} stroke={INK} strokeWidth={4.5} />
      <path d={`M ${-len / 2 + 64} -52 Q ${-len / 2 + 96} -84 ${-len / 2 + 128} -52 L ${-len / 2 + 128} -38 Q ${-len / 2 + 96} -62 ${-len / 2 + 64} -38 Z`} fill="#F4F2EC" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <path d={`M ${-len / 2 + 82} -36 q 6 4 12 0 M ${-len / 2 + 102} -36 q 6 4 12 0`} stroke={INK} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <path d={`M ${-len / 2 + 128} ${-22 - br} Q 0 ${-56 - br} ${len / 2 - 50} -20 L ${len / 2 - 50} -6 L ${-len / 2 + 124} -6 Z`} fill="#6E7A5A" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
    </g>
  );
};

// ───────────────────────── maps ─────────────────────────
/** Korea + neighbours (lon/lat → px). Used for "a war in Korea" and the ship arriving. */
export const kxy = (lon: number, lat: number): [number, number] => [560 + (lon - 127.5) * 62, 980 - (lat - 37.6) * 78];
const poly = (pts: [number, number][]) => pts.map(([lo, la], i) => `${i ? 'L' : 'M'} ${kxy(lo, la).join(' ')}`).join(' ') + ' Z';
const KOREA: [number, number][] = [
  [124.3, 40.0], [125.2, 40.6], [126.1, 41.4], [127.2, 41.5], [128.2, 41.9], [129.2, 42.2], [129.7, 42.4], [130.4, 42.6], [130.7, 42.3],
  [129.9, 41.4], [129.6, 40.8], [128.6, 40.3], [127.7, 39.9], [127.4, 39.3], [128.0, 38.9], [128.6, 38.2], [129.1, 37.6], [129.4, 36.8],
  [129.5, 36.0], [129.4, 35.4], [129.0, 35.1], [128.4, 34.9], [127.6, 34.7], [126.9, 34.5], [126.3, 34.4], [126.4, 34.9], [126.3, 35.4],
  [126.6, 35.9], [126.5, 36.5], [126.2, 36.8], [126.7, 37.2], [126.6, 37.7], [126.0, 37.7], [125.3, 37.7], [124.8, 38.0], [125.0, 38.6],
  [125.4, 39.2], [125.0, 39.6], [124.6, 39.8],
];
const CHINA: [number, number][] = [
  [115, 46], [124.3, 46], [130.7, 46], [131.0, 43.0], [130.7, 42.3], [130.4, 42.6], [129.7, 42.4], [129.2, 42.2], [128.2, 41.9], [127.2, 41.5],
  [126.1, 41.4], [125.2, 40.6], [124.3, 40.0], [123.0, 39.7], [122.2, 39.3], [121.3, 38.8], [121.6, 39.4], [121.9, 40.2], [121.0, 40.8],
  [120.0, 40.3], [118.9, 39.2], [118.0, 38.9], [118.9, 37.7], [119.8, 37.2], [120.8, 37.8], [122.5, 37.3], [122.3, 36.9], [120.8, 36.3],
  [119.6, 35.2], [120.2, 34.2], [120.9, 32.6], [121.9, 31.5], [121.5, 30.6], [118, 28], [115, 28],
];
const KYUSHU: [number, number][] = [[129.6, 33.2], [130.4, 33.9], [131.0, 33.9], [131.9, 33.5], [131.6, 32.3], [131.3, 31.4], [130.6, 31.0], [130.2, 31.6], [130.2, 32.6], [129.8, 32.8]];
const HONSHU: [number, number][] = [[130.9, 34.0], [131.6, 34.6], [132.6, 35.4], [133.8, 35.6], [135.2, 35.7], [136.0, 36.3], [136.8, 37.3], [137.3, 36.8], [138.5, 37.4], [139.6, 38.4], [140.0, 39.6], [140.0, 41.0], [141.5, 41.4], [141.9, 39.5], [141.0, 38.0], [140.9, 36.9], [140.6, 35.6], [139.8, 35.0], [138.8, 34.6], [137.0, 34.6], [135.8, 33.5], [135.0, 34.3], [133.5, 34.2], [132.2, 33.8], [131.2, 33.9]];
const SHIKOKU: [number, number][] = [[132.5, 33.3], [133.4, 33.4], [134.3, 33.6], [134.6, 34.2], [133.6, 34.3], [132.8, 34.0]];
export const KoreaMap: React.FC<{t: number; war?: number}> = ({t, war = 0}) => {
  const land = '#EADBB8', sea = '#9CC6D8';
  return (
    <g>
      <rect x={-400} y={-400} width={1900} height={2800} fill={sea} />
      {Array.from({length: 12}, (_, k) => <path key={k} d={`M -400 ${k * 200 - 200} L 1500 ${k * 200 - 200}`} stroke="#FFFFFF" strokeWidth={2} opacity={0.18} />)}
      {Array.from({length: 10}, (_, k) => <path key={'v' + k} d={`M ${k * 200 - 300} -400 L ${k * 200 - 300} 2400`} stroke="#FFFFFF" strokeWidth={2} opacity={0.18} />)}
      {[CHINA, KYUSHU, HONSHU, SHIKOKU].map((p, k) => <path key={k} d={poly(p)} fill={k ? '#E2D3AE' : '#E4D5B0'} stroke={INK} strokeWidth={5} strokeLinejoin="round" />)}
      <path d={poly(KOREA)} fill={war > 0 ? shade(land, -0.06 * war) : land} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      {war > 0 && [[126.9, 37.5], [127.6, 38.3], [128.4, 38.4], [127.0, 38.9], [126.5, 38.1]].map(([lo, la], k) => {
        const [px, py] = kxy(lo, la);
        const p = clamp((war - k * 0.12) * 2, 0, 1);
        const fl = 0.8 + 0.2 * Math.sin(t * 9 + k);
        return p > 0 && (
          <g key={k} transform={`translate(${px} ${py}) scale(${p * fl})`}>
            <circle r={26} fill="#F08A2A" opacity={0.35} />
            <path d="M 0 -22 L 6 -8 L 22 -6 L 9 4 L 14 20 L 0 11 L -14 20 L -9 4 L -22 -6 L -6 -8 Z" fill="#E0442E" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
          </g>
        );
      })}
      <text x={kxy(127.6, 39.6)[0]} y={kxy(127.6, 39.6)[1]} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} letterSpacing={6} fill="#6A5A40" opacity={0.9}>KOREA</text>
      <text x={kxy(122.6, 43.2)[0]} y={kxy(122.6, 43.2)[1]} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} letterSpacing={6} fill="#8A7A5E" opacity={0.75}>CHINA</text>
      <text x={kxy(137.5, 36.0)[0]} y={kxy(137.5, 36.0)[1]} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={36} letterSpacing={6} fill="#8A7A5E" opacity={0.75} transform={`rotate(-28 ${kxy(137.5, 36.0).join(' ')})`}>JAPAN</text>
      <text x={kxy(124.0, 36.0)[0]} y={kxy(124.0, 36.0)[1]} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={40} fill="#3E6E86" opacity={0.8}>Yellow Sea</text>
    </g>
  );
};

/** the Pacific, schematic: Esquimalt (B.C.) → Korea. `k` = how far the ship has sailed (0..1). */
export const PACIFIC_A: [number, number] = [930, 620];
export const PACIFIC_B: [number, number] = [210, 760];
export const pacificAt = (k: number): [number, number] => {
  const x = PACIFIC_A[0] + (PACIFIC_B[0] - PACIFIC_A[0]) * k;
  const y = PACIFIC_A[1] + (PACIFIC_B[1] - PACIFIC_A[1]) * k - Math.sin(k * Math.PI) * 170;
  return [x, y];
};
export const PacificMap: React.FC<{t: number; k: number}> = ({t, k}) => {
  const pts = Array.from({length: 41}, (_, i) => pacificAt(i / 40));
  const n = Math.max(1, Math.round(k * 40));
  const [sx, sy] = pacificAt(k);
  const [nx, ny] = pacificAt(Math.min(1, k + 0.02));
  const ang = (Math.atan2(ny - sy, nx - sx) * 180) / Math.PI;
  return (
    <g>
      <rect x={-400} y={-400} width={1900} height={2800} fill="#9CC6D8" />
      {Array.from({length: 12}, (_, i) => <path key={i} d={`M -400 ${i * 200 - 200} L 1500 ${i * 200 - 200}`} stroke="#FFFFFF" strokeWidth={2} opacity={0.18} />)}
      {/* Asia (left) with the Korean peninsula + Japan */}
      <path d="M -400 300 L 170 330 Q 230 420 190 560 Q 150 620 200 680 L 240 700 Q 262 760 230 830 Q 196 850 178 800 Q 150 760 110 790 Q 60 900 -400 960 Z" fill="#E4D5B0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 300 640 Q 330 600 350 560 Q 372 600 340 690 Q 318 760 286 800 Q 270 780 282 740 Q 296 700 300 640 Z" fill="#E2D3AE" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      {/* North America (right) with Vancouver Island */}
      <path d="M 1500 200 L 960 230 Q 900 330 930 430 Q 960 520 990 560 Q 1000 640 1040 720 Q 1060 820 1100 900 L 1500 980 Z" fill="#E4D5B0" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 912 560 Q 900 600 930 640 Q 952 644 950 620 Q 940 590 912 560 Z" fill="#E2D3AE" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <text x={26} y={470} textAnchor="start" fontFamily="Montserrat" fontWeight={800} fontSize={34} letterSpacing={4} fill="#8A7A5E">ASIA</text>
      <text x={1060} y={420} textAnchor="end" fontFamily="Montserrat" fontWeight={800} fontSize={34} letterSpacing={4} fill="#8A7A5E">CANADA</text>
      <text x={560} y={980} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={52} fill="#3E6E86" opacity={0.8}>Pacific Ocean</text>
      {/* route */}
      <path d={pts.slice(0, n + 1).map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ')} stroke="#C8352B" strokeWidth={7} strokeDasharray="16 12" fill="none" strokeLinecap="round" />
      <circle cx={PACIFIC_A[0]} cy={PACIFIC_A[1]} r={12} fill="#241A28" stroke="#FFF8EC" strokeWidth={4} />
      <text x={PACIFIC_A[0] - 4} y={PACIFIC_A[1] + 52} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={26} fill="#241A28">ESQUIMALT</text>
      <circle cx={PACIFIC_B[0]} cy={PACIFIC_B[1]} r={14} fill="#C8352B" stroke="#FFF8EC" strokeWidth={4} opacity={k > 0.95 ? 1 : 0.5} />
      <text x={PACIFIC_B[0] + 10} y={PACIFIC_B[1] + 56} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#241A28">KOREA</text>
      {/* the ship icon, nose-first along the route */}
      <g transform={`translate(${sx} ${sy}) rotate(${ang}) scale(0.9)`}>
        <path d="M -40 -10 L 30 -10 L 48 0 L 30 10 L -40 10 Z" fill="#7E8B94" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <rect x={-12} y={-18} width={20} height={10} fill="#8E9AA2" stroke={INK} strokeWidth={3} />
        {[0, 1, 2].map((j) => <circle key={j} cx={-50 - j * 16 - ((t * 40) % 16)} cy={Math.sin(t * 5 + j) * 3} r={5 - j} fill="#FFFFFF" opacity={0.7 - j * 0.2} />)}
      </g>
    </g>
  );
};

// ───────────────────────── land sets ─────────────────────────
/** a small-town New Brunswick street with a doctor's house-office (overcast, bare birches) */
export const ClinicStreet: React.FC<{t: number; id: string}> = ({t, id}) => (
  <g>
    <defs><linearGradient id={id + 'sk'} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#B9C6CC" /><stop offset="1" stopColor="#E6E6DE" /></linearGradient></defs>
    <rect x={-300} y={-300} width={1680} height={1500} fill={`url(#${id}sk)`} />
    {/* far wooded hills */}
    <path d="M -300 980 Q -100 880 120 930 Q 340 860 560 920 Q 800 850 1020 910 Q 1200 880 1380 920 L 1380 1440 L -300 1440 Z" fill="#8E9C8A" />
    <path d="M -300 1040 Q -60 980 200 1020 Q 460 970 720 1010 Q 980 960 1380 1010 L 1380 1440 L -300 1440 Z" fill="#76866E" />
    <path d="M -300 1200 Q 200 1170 600 1200 Q 1000 1180 1380 1210 L 1380 1440 L -300 1440 Z" fill="#8E9A74" />
    {/* the house-office: clapboard, gable roof, porch */}
    <g transform="translate(560 1420)">
      <path d="M -330 0 L -330 -420 L 330 -420 L 330 0 Z" fill="#E7E0CC" stroke={INK} strokeWidth={6} />
      {Array.from({length: 13}, (_, k) => <path key={k} d={`M -330 ${-30 - k * 30} L 330 ${-30 - k * 30}`} stroke="#C9C0A8" strokeWidth={3} />)}
      <path d="M -370 -410 L 0 -640 L 370 -410 Z" fill="#5E4E4A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <rect x={150} y={-680} width={56} height={120} fill="#9A5A44" stroke={INK} strokeWidth={5} />
      <Smoke x={178} y={-700} s={0.6} t={t} k={0.7} seed={4} col="#C9C6C0" drift={40} />
      {[[-230, -330], [130, -330]].map(([wx, wy], k) => (
        <g key={k}><rect x={wx} y={wy} width={110} height={140} fill="#9CB8C8" stroke={INK} strokeWidth={5} /><path d={`M ${wx + 55} ${wy} L ${wx + 55} ${wy + 140} M ${wx} ${wy + 70} L ${wx + 110} ${wy + 70}`} stroke={INK} strokeWidth={4} /><rect x={wx - 26} y={wy} width={20} height={140} fill="#3E5E4E" stroke={INK} strokeWidth={3} /><rect x={wx + 116} y={wy} width={20} height={140} fill="#3E5E4E" stroke={INK} strokeWidth={3} /></g>
      ))}
      <rect x={-70} y={-250} width={140} height={250} fill="#3E5E4E" stroke={INK} strokeWidth={6} />
      <circle cx={44} cy={-120} r={8} fill="#E3B33C" stroke={INK} strokeWidth={3} />
      {/* porch roof + posts */}
      <path d="M -150 -270 L 150 -270 L 180 -230 L -180 -230 Z" fill="#6E5E58" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -160 -230 L -160 0 M 160 -230 L 160 0" stroke={INK} strokeWidth={10} />
      <path d="M -160 -230 L -160 0 M 160 -230 L 160 0" stroke="#F1ECE0" strokeWidth={5} />
      {/* shingle sign */}
      <g transform={`translate(240 -200) rotate(${Math.sin(t * 1.6) * 3})`}>
        <path d="M 0 -40 L 0 -6" stroke={INK} strokeWidth={4} />
        <rect x={-96} y={-6} width={192} height={74} rx={8} fill="#F6F1E2" stroke={INK} strokeWidth={5} />
        <text x={0} y={26} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={22} fill="#241A28">J. C. CYR</text>
        <text x={0} y={54} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={20} fill="#8C3A2E">M.D.</text>
      </g>
    </g>
    {/* bare birches */}
    {[[110, 1440, 1], [990, 1460, 0.9]].map(([bx, by, bs], k) => (
      <g key={k} transform={`translate(${bx} ${by}) scale(${bs})`}>
        <path d="M 0 0 L -6 -520" stroke={INK} strokeWidth={20} strokeLinecap="round" />
        <path d="M 0 0 L -6 -520" stroke="#F1EEE6" strokeWidth={12} strokeLinecap="round" />
        {[-120, -200, -300, -380, -450].map((by2, j) => <path key={j} d={`M -4 ${by2} q ${j % 2 ? 60 : -60} -40 ${j % 2 ? 110 : -110} -90`} stroke="#5A4E48" strokeWidth={6} fill="none" strokeLinecap="round" transform={`rotate(${Math.sin(t * 1.4 + j + k) * 2} -4 ${by2})`} />)}
        {[-80, -160, -260, -350].map((my, j) => <path key={'m' + j} d={`M -12 ${my} l 10 0`} stroke="#3A3236" strokeWidth={5} />)}
      </g>
    ))}
    {/* ground + walk */}
    <rect x={-300} y={1420} width={1680} height={800} fill="#9AA27E" />
    <path d="M 490 1420 L 630 1420 L 760 1920 L 360 1920 Z" fill="#C9C0AC" stroke={INK} strokeWidth={4} />
    {Array.from({length: 14}, (_, k) => <circle key={k} cx={hash(k * 3) * 1080} cy={1460 + hash(k * 7) * 420} r={6} fill={['#C9783A', '#B9562E', '#D9A23A'][k % 3]} opacity={0.7} />)}
  </g>
);

/** overhead desk insert: the real doctor's diploma + papers */
export const DeskPapers: React.FC<{t: number; take: number; papers: number}> = ({t, take, papers}) => {
  const dx = take * 1300;
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2600} fill="#8A6244" />
      {Array.from({length: 20}, (_, k) => <path key={k} d={`M -300 ${k * 120 - 200 + Math.sin(k) * 10} Q 400 ${k * 120 - 180} 1380 ${k * 120 - 210}`} stroke="#7A5438" strokeWidth={4} fill="none" opacity={0.6} />)}
      {/* ink pot + pen stay behind */}
      {/* a fountain pen lying on the desk (cap posted at the back) */}
      <g transform="translate(880 560) rotate(-24)">
        <rect x={-150} y={-15} width={210} height={30} rx={15} fill="#1E2C52" stroke={INK} strokeWidth={5} />
        <rect x={-150} y={-15} width={70} height={30} rx={15} fill="#26365E" stroke={INK} strokeWidth={5} />
        <rect x={-96} y={-21} width={8} height={30} rx={3} fill="#C9A24A" stroke={INK} strokeWidth={2.5} />
        <rect x={56} y={-12} width={22} height={24} rx={4} fill="#C9A24A" stroke={INK} strokeWidth={4} />
        <path d="M 78 -11 L 124 0 L 78 11 Z" fill="#D9D4C6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <path d="M 84 0 L 118 0" stroke="#5A5048" strokeWidth={2.5} />
        <path d="M -136 -6 L -10 -6" stroke="#FFFFFF" strokeWidth={4} strokeLinecap="round" opacity={0.3} />
      </g>
      {/* stack of papers (lifted off on "papers") */}
      <g transform={`translate(${340 + papers * 1300} ${1180 - papers * 120}) rotate(${-8 + papers * 14})`}>
        {[0, 1, 2].map((k) => <rect key={k} x={-150 + k * 8} y={-190 + k * 6} width={300} height={390} rx={6} fill={k === 2 ? '#FFFDF6' : '#EFE9DA'} stroke={INK} strokeWidth={4} />)}
        <text x={16} y={-120} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={26} fill="#241A28">LICENCE</text>
        <text x={16} y={-88} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={18} fill="#6A5A60">TO PRACTISE MEDICINE</text>
        {[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M -110 ${-40 + k * 34} L ${130 - (k % 2) * 40} ${-40 + k * 34}`} stroke="#B8B0A4" strokeWidth={6} strokeLinecap="round" />)}
        <path d="M 40 150 q 20 -24 40 0 q 20 24 50 -6" stroke="#2F4E7A" strokeWidth={4} fill="none" />
      </g>
      {/* the diploma */}
      <g transform={`translate(${540 + dx} ${880 - take * 80}) rotate(${-3 + take * 10})`}>
        <rect x={-340} y={-230} width={680} height={460} rx={8} fill="#FBF5E4" stroke={INK} strokeWidth={6} />
        <rect x={-316} y={-206} width={632} height={412} fill="none" stroke="#C9A24A" strokeWidth={5} />
        <text x={0} y={-130} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={44} fill="#6A5A40">Diploma</text>
        <text x={0} y={-66} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} letterSpacing={3} fill="#241A28">DOCTOR OF MEDICINE</text>
        <text x={0} y={20} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={70} fill="#2F3E6A">Joseph C. Cyr</text>
        <path d="M -200 40 L 200 40" stroke="#C9A24A" strokeWidth={3} />
        {[0, 1].map((k) => <path key={k} d={`M -220 ${90 + k * 30} L 220 ${90 + k * 30}`} stroke="#C9C0AC" strokeWidth={6} strokeLinecap="round" />)}
        <circle cx={230} cy={150} r={44} fill="#C8352B" stroke={INK} strokeWidth={4} />
        <path d="M 210 186 L 196 236 L 222 220 L 238 240 L 244 190" fill="#C8352B" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
        <circle cx={230} cy={150} r={28} fill="none" stroke="#F4C8C0" strokeWidth={3} />
      </g>
    </g>
  );
};

/** navy recruiting office: poster, desk with forms, rubber stamp */
export const RecruitOffice: React.FC<{t: number; posterX?: number; posterY?: number; posterS?: number; windowX?: number}> = ({t, posterX = 300, posterY = 520, posterS = 1, windowX = 790}) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={1700} fill="#D9D2BE" />
    <rect x={-300} y={1080} width={1680} height={30} fill="#8A7A62" />
    <rect x={-300} y={1110} width={1680} height={1000} fill="#9A8A70" />
    {Array.from({length: 9}, (_, k) => <path key={k} d={`M ${k * 150 - 100} 1110 L ${k * 190 - 300} 1920`} stroke="#8A7A62" strokeWidth={3} />)}
    {/* the poster */}
    <g transform={`translate(${posterX} ${posterY}) rotate(-1.5) scale(${posterS})`}>
      <rect x={-180} y={-250} width={360} height={500} fill="#1E2C52" stroke={INK} strokeWidth={6} />
      <text x={0} y={-180} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} letterSpacing={2} fill="#F7F5EE">ROYAL CANADIAN</text>
      <text x={0} y={-136} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={48} letterSpacing={6} fill="#F7F5EE">NAVY</text>
      {/* anchor */}
      <g transform="translate(0 10)" stroke="#E3B33C" strokeWidth={12} fill="none" strokeLinecap="round">
        <path d="M 0 -80 L 0 80" /><path d="M -40 -50 L 40 -50" /><circle cx={0} cy={-96} r={16} />
        <path d="M -70 30 Q -60 90 0 90 Q 60 90 70 30" /><path d="M -84 44 L -70 30 L -56 44 M 84 44 L 70 30 L 56 44" />
      </g>
      <rect x={-160} y={140} width={320} height={86} fill="#C8352B" stroke={INK} strokeWidth={4} />
      <text x={0} y={178} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={27} letterSpacing={1} fill="#F7F5EE">MEDICAL OFFICERS</text>
      <text x={0} y={212} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={27} letterSpacing={3} fill="#FFD93B">NEEDED</text>
    </g>
    {/* window with a harbour view */}
    <g transform={`translate(${windowX} 470)`}>
      <rect x={-160} y={-200} width={320} height={380} fill="#BFD3DD" stroke={INK} strokeWidth={6} />
      <rect x={-160} y={60} width={320} height={120} fill="#5E8AA2" />
      <path d="M -120 60 L -40 20 L 40 60 Z" fill="#8E9A94" stroke={INK} strokeWidth={3} />
      <path d="M 0 -200 L 0 180 M -160 -10 L 160 -10" stroke={INK} strokeWidth={6} />
      {[0, 1, 2].map((k) => <path key={k} d={`M ${-140 + ((t * 20 + k * 90) % 280)} ${100 + k * 22} q 10 -4 20 0`} stroke="#E6F0F2" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />)}
    </g>
  </g>
);
export const RecruitDesk: React.FC<{x: number; y: number; stamp: number; t: number}> = ({x, y, stamp, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -330 0 L 330 0 L 300 -64 L -300 -64 Z" fill="#9A6E4A" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-330} y={0} width={660} height={300} fill="#7E5A3C" stroke={INK} strokeWidth={6} />
    <rect x={-290} y={40} width={250} height={110} rx={6} fill="#8A6446" stroke={INK} strokeWidth={4} />
    <circle cx={-165} cy={95} r={8} fill="#E3B33C" stroke={INK} strokeWidth={3} />
    {/* the form, lying on the desk */}
    <path d="M -40 -14 L 170 -14 L 160 -58 L -30 -58 Z" fill="#FFFDF6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <text x={66} y={-34} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={13} fill="#241A28">MEDICAL OFFICER</text>
    {stamp > 0 && <g transform={`translate(70 -26) scale(${1 + (1 - Math.min(1, stamp * 3)) * 0.8}) rotate(-8)`} opacity={Math.min(1, stamp * 3)}><rect x={-62} y={-17} width={124} height={30} rx={5} fill="none" stroke="#2F8A4A" strokeWidth={4} /><text x={0} y={6} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={20} fill="#2F8A4A">ACCEPTED</text></g>}
    {/* in-tray with forms */}
    <path d="M -280 -64 L -110 -64 L -120 -96 L -270 -96 Z" fill="#C9C0AC" stroke={INK} strokeWidth={4} />
    {[0, 1, 2].map((k) => <path key={k} d={`M -264 ${-100 - k * 6} L -126 ${-100 - k * 6}`} stroke="#FFFDF6" strokeWidth={6} />)}
  </g>
);

/** the captain's cabin: wood panelling, porthole, chart, desk lamp */
export const CaptainCabin: React.FC<{t: number; id: string}> = ({t, id}) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={1720} fill="#A87C58" />
    {Array.from({length: 10}, (_, k) => <path key={k} d={`M ${k * 140 - 100} -300 L ${k * 140 - 100} 1420`} stroke="#8E6446" strokeWidth={5} />)}
    <rect x={-300} y={1000} width={1680} height={24} fill="#7A5438" />
    <rect x={-300} y={1420} width={1680} height={800} fill="#5E4A3E" />
    <rect x={-300} y={1410} width={1680} height={16} fill="#3E3028" />
    <Porthole x={820} y={560} r={90} t={t} id={id + 'p'} />
    {/* chart on the wall */}
    <g transform="translate(250 560) rotate(-2)">
      <rect x={-170} y={-130} width={340} height={260} fill="#EFE6CC" stroke={INK} strokeWidth={5} />
      <path d="M -130 -60 Q -60 -100 0 -40 Q 60 20 120 -20" stroke="#7AA6B8" strokeWidth={6} fill="none" />
      <path d="M -120 60 L 120 60 M -120 90 L 60 90" stroke="#C9C0AC" strokeWidth={5} />
      <path d="M 40 -90 L 100 -30" stroke="#C8352B" strokeWidth={4} strokeDasharray="8 6" />
    </g>
  </g>
);
/** dental forceps (held by the handles at the origin, jaws pointing +x) */
export const Forceps: React.FC<{s?: number; open?: number; tooth?: boolean}> = ({s = 1, open = 0.2, tooth = false}) => (
  <g transform={`scale(${s})`}>
    <path d={`M -10 -10 L 70 ${-6 - open * 10} L 120 -4`} stroke="#B9C2C8" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M -10 10 L 70 ${6 + open * 10} L 120 4`} stroke="#B9C2C8" strokeWidth={10} fill="none" strokeLinecap="round" strokeLinejoin="round" />
    <path d={`M -10 -10 L 70 ${-6 - open * 10} L 120 -4 M -10 10 L 70 ${6 + open * 10} L 120 4`} stroke={INK} strokeWidth={3} fill="none" />
    <circle cx={70} cy={0} r={6} fill="#8A949A" stroke={INK} strokeWidth={2.5} />
    {tooth && <path d="M 122 -16 Q 142 -20 146 -4 L 144 14 Q 140 22 136 12 L 132 4 L 128 12 Q 124 22 120 14 L 118 -4 Q 118 -14 122 -16 Z" fill="#FBF8EE" stroke={INK} strokeWidth={3} strokeLinejoin="round" />}
  </g>
);

/** his bunk + desk: the giant SURGERY textbook with pages flying */
export const BunkRoom: React.FC<{t: number; id: string}> = ({t, id}) => (
  <g>
    <Bulkhead x={-300} y={-300} w={1680} h={1720} col="#B7C2C6" />
    <Pipes y={170} />
    <Porthole x={880} y={560} r={70} t={t} id={id + 'p'} />
    {/* bunk */}
    <rect x={-200} y={760} width={560} height={40} fill="#7E8A90" stroke={INK} strokeWidth={5} />
    <rect x={-200} y={720} width={540} height={46} rx={10} fill="#E8E4DA" stroke={INK} strokeWidth={5} />
    <rect x={-190} y={690} width={150} height={44} rx={14} fill="#F6F4EE" stroke={INK} strokeWidth={4} />
    <rect x={-200} y={1420} width={1680} height={800} fill="#5E6A66" />
    <rect x={-300} y={1410} width={1680} height={16} fill="#3E4642" />
  </g>
);
export const Textbook: React.FC<{x: number; y: number; s?: number; t: number; flip: number}> = ({x, y, s = 1, t, flip}) => {
  const pages = Array.from({length: 5}, (_, k) => ((t * (6 + flip * 18) + k * 0.2) % 1));
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -330 30 L 330 30 L 320 60 L -320 60 Z" fill="#6A2E2E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -320 30 Q -160 -10 0 26 Q 160 -10 320 30 L 320 -170 Q 160 -210 0 -174 Q -160 -210 -320 -170 Z" fill="#FBF8EE" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 0 26 L 0 -174" stroke={INK} strokeWidth={4} />
      {/* left page: a drawing of a heart + lines */}
      <path d="M -180 -120 q -30 -30 -60 0 q -20 30 60 80 q 80 -50 60 -80 q -30 -30 -60 0 Z" fill="#E7A0A0" stroke={INK} strokeWidth={3.5} />
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M -290 ${-30 + k * 22} L -40 ${-30 + k * 22}`} stroke="#C9C0B4" strokeWidth={5} strokeLinecap="round" />)}
      {[0, 1, 2, 3, 4, 5, 6].map((k) => <path key={k} d={`M 30 ${-150 + k * 24} L ${290 - (k % 3) * 40} ${-150 + k * 24}`} stroke="#C9C0B4" strokeWidth={5} strokeLinecap="round" />)}
      {/* flying pages (speed-read) */}
      {flip > 0 && pages.map((p, k) => (
        <path key={k} d={`M 0 26 Q ${300 * Math.cos(p * Math.PI)} ${-40 - Math.sin(p * Math.PI) * 120} ${320 * Math.cos(p * Math.PI)} -174 L 0 -174 Z`} fill="#FFFDF6" stroke={INK} strokeWidth={3} opacity={0.95} />
      ))}
      {/* spine label */}
      <g transform="translate(0 110)">
        <rect x={-150} y={-32} width={300} height={64} rx={8} fill="#6A2E2E" stroke={INK} strokeWidth={4} />
        <text x={0} y={14} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={36} letterSpacing={6} fill="#E8C66A">SURGERY</text>
      </g>
    </g>
  );
};

/** cartoon chest X-ray: ribs, heart, the bullet ¼ inch away; forceps take it out (`pull` 0..1) */
export const ChestXray: React.FC<{t: number; show: number; pull: number}> = ({t, show, pull}) => {
  const beat = 1 + Math.max(0, Math.sin(t * 7)) * 0.06;
  const bx = 742 + pull * 180, by = 762 - pull * 380;
  return (
    <g>
      <rect x={-300} y={-300} width={1680} height={2600} fill="#14243A" />
      {Array.from({length: 30}, (_, k) => <path key={k} d={`M -300 ${k * 80 - 200} L 1380 ${k * 80 - 200}`} stroke="#1E3452" strokeWidth={2} />)}
      <g opacity={show}>
        {/* torso outline */}
        <path d="M 300 440 Q 300 380 380 360 L 700 360 Q 780 380 780 440 L 800 1220 Q 540 1290 280 1220 Z" fill="#1E3A5A" stroke="#9EC4E0" strokeWidth={5} opacity={0.9} />
        <path d="M 540 380 L 540 1180" stroke="#BFDCF0" strokeWidth={14} opacity={0.8} />
        {Array.from({length: 7}, (_, k) => (
          <g key={k} stroke="#CFE6F6" strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.8}>
            <path d={`M 530 ${470 + k * 90} Q 400 ${450 + k * 90} 340 ${520 + k * 92}`} />
            <path d={`M 550 ${470 + k * 90} Q 680 ${450 + k * 90} 740 ${520 + k * 92}`} />
          </g>
        ))}
        {/* heart */}
        <g transform={`translate(590 860) scale(${beat})`}>
          <path d="M 0 40 Q -110 -30 -60 -90 Q -20 -120 0 -70 Q 20 -120 60 -90 Q 110 -30 0 40 Z" fill="#E0442E" stroke="#FFD0C8" strokeWidth={5} opacity={0.9} />
        </g>
        {/* the bullet */}
        <g transform={`translate(${bx} ${by}) rotate(${-30 + pull * 40})`}>
          <path d="M -22 -9 L 10 -9 Q 26 0 10 9 L -22 9 Z" fill="#E0B45A" stroke="#FFF0C8" strokeWidth={3.5} />
        </g>
        {/* ¼ inch measure (before it comes out) */}
        {pull < 0.05 && (
          <g>
            <path d="M 700 786 L 722 772 M 697 780 L 703 792 M 719 766 L 725 778" stroke="#FFD93B" strokeWidth={4} strokeLinecap="round" />
            <text x={690} y={712} fontFamily="Montserrat" fontWeight={800} fontSize={36} fill="#FFD93B" stroke="#14243A" strokeWidth={8} paintOrder="stroke">¼ INCH</text>
          </g>
        )}
      </g>
    </g>
  );
};

/** 1951 newspaper (front page). Truth rule: no invented headline — the masthead is generic and the headline is drawn as
    unreadable print; only the photo caption (the name he used) is readable. */
export const Newspaper: React.FC<{t: number; photo: React.ReactNode; grey?: number}> = ({photo, grey = 0}) => (
  <g style={{filter: grey ? `saturate(${1 - grey})` : undefined}}>
    <rect x={-380} y={-470} width={760} height={940} fill="#F1ECDD" stroke={INK} strokeWidth={6} />
    <text x={0} y={-386} textAnchor="middle" fontFamily="EB Garamond, serif" fontWeight={700} fontSize={70} letterSpacing={10} fill="#241A28">NEWS</text>
    <path d="M -350 -364 L 350 -364 M -350 -350 L 350 -350" stroke={INK} strokeWidth={3} />
    <text x={-340} y={-326} fontFamily="Montserrat" fontWeight={700} fontSize={18} fill="#4A3E44">1951</text>
    <text x={340} y={-326} textAnchor="end" fontFamily="Montserrat" fontWeight={700} fontSize={18} fill="#4A3E44">FIVE CENTS</text>
    {/* headline as heavy print bars (unreadable on purpose) */}
    <rect x={-330} y={-300} width={660} height={56} rx={6} fill="#3A3036" />
    <rect x={-250} y={-228} width={500} height={34} rx={5} fill="#5A5056" />
    <rect x={-330} y={-170} width={360} height={400} fill="#BDB6A8" stroke={INK} strokeWidth={4} />
    <g>{photo}</g>
    <rect x={-330} y={240} width={360} height={46} fill="#241A28" />
    <text x={-150} y={273} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={23} fill="#FFF8EC">SURG.-LT. JOSEPH CYR</text>
    {Array.from({length: 15}, (_, k) => <path key={k} d={`M 60 ${-160 + k * 28} L ${340 - (k % 4 === 3 ? 90 : 0)} ${-160 + k * 28}`} stroke="#9A9286" strokeWidth={7} strokeLinecap="round" />)}
    {Array.from({length: 5}, (_, k) => <path key={'b' + k} d={`M -330 ${320 + k * 28} L ${340 - (k % 3) * 60} ${320 + k * 28}`} stroke="#9A9286" strokeWidth={7} strokeLinecap="round" />)}
  </g>
);
/** newspaper photo window (local coords) — callers clip their portrait to this */
export const PAPER_PHOTO = {x: -330, y: -170, w: 360, h: 400};

/** a warm New Brunswick kitchen (1951): wallpaper, window with autumn trees, clock, radio, table */
export const Kitchen: React.FC<{t: number; id: string}> = ({t, id}) => (
  <g>
    <rect x={-300} y={-300} width={1680} height={1720} fill="#EBD9B4" />
    {Array.from({length: 16}, (_, k) => <path key={k} d={`M ${k * 90 - 300} -300 L ${k * 90 - 300} 1420`} stroke="#E0C99C" strokeWidth={18} />)}
    {Array.from({length: 16}, (_, k) => Array.from({length: 14}, (_, j) => <circle key={k + '-' + j} cx={k * 90 - 255} cy={j * 110 - 240 + (k % 2) * 55} r={6} fill="#C99A6A" opacity={0.6} />))}
    <rect x={-300} y={1020} width={1680} height={400} fill="#D9C49A" />
    <rect x={-300} y={1010} width={1680} height={16} fill="#A8865A" />
    <rect x={-300} y={1420} width={1680} height={800} fill="#B8664A" />
    {Array.from({length: 10}, (_, k) => Array.from({length: 6}, (_, j) => <rect key={k + '-' + j} x={k * 160 - 300 + (j % 2) * 80} y={1420 + j * 90} width={80} height={45} fill="#F1E6CE" opacity={0.85} />))}
    {/* window */}
    <g transform="translate(760 520)">
      <rect x={-200} y={-230} width={400} height={420} fill="#CFE0EA" stroke={INK} strokeWidth={7} />
      <path d="M -200 120 Q -100 80 0 110 Q 100 70 200 100 L 200 190 L -200 190 Z" fill="#8E9C6A" />
      {[[-120, 60, '#D9822E'], [10, 40, '#C9562E'], [130, 70, '#E3A23C']].map(([tx, ty, c], k) => (
        <g key={k} transform={`translate(${tx} ${ty}) rotate(${Math.sin(t * 1.6 + k) * 2})`}>
          <path d="M 0 60 L 0 0" stroke="#5A4234" strokeWidth={8} />
          <circle cx={0} cy={-20} r={48} fill={c as string} stroke={INK} strokeWidth={4} />
        </g>
      ))}
      <path d="M 0 -230 L 0 190 M -200 -20 L 200 -20" stroke="#F6F1E4" strokeWidth={14} />
      <path d="M 0 -230 L 0 190 M -200 -20 L 200 -20" stroke={INK} strokeWidth={3} opacity={0.4} />
      <rect x={-222} y={-252} width={444} height={464} fill="none" stroke="#F6F1E4" strokeWidth={18} />
      <rect x={-232} y={-262} width={464} height={484} fill="none" stroke={INK} strokeWidth={5} />
      {/* curtains */}
      <path d={`M -250 -270 Q -200 -60 ${-240 + Math.sin(t * 1.3) * 4} 220 L -170 220 Q -190 0 -150 -270 Z`} fill="#D9706A" stroke={INK} strokeWidth={4} />
      <path d={`M 250 -270 Q 200 -60 ${240 + Math.sin(t * 1.3 + 1) * 4} 220 L 170 220 Q 190 0 150 -270 Z`} fill="#D9706A" stroke={INK} strokeWidth={4} />
    </g>
    {/* wall clock */}
    <g transform="translate(250 380)">
      <circle r={82} fill="#F6F1E4" stroke={INK} strokeWidth={7} />
      <path d={`M 0 0 L ${Math.cos(t * 0.5) * 44} ${Math.sin(t * 0.5) * 44} M 0 0 L 0 -60`} stroke={INK} strokeWidth={6} strokeLinecap="round" />
      <circle r={7} fill="#C8352B" />
    </g>
  </g>
);
export const KitchenTable: React.FC<{x: number; y: number; t: number}> = ({x, y, t}) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M -420 0 L 420 0 L 380 -60 L -380 -60 Z" fill="#E9E2D0" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    <path d="M -380 -60 L 380 -60 L 420 0 L -420 0 Z" fill="none" stroke="#C8352B" strokeWidth={5} strokeDasharray="22 22" opacity={0.6} />
    <rect x={-420} y={0} width={840} height={30} fill="#C9C0AC" stroke={INK} strokeWidth={5} />
    <path d="M -380 30 L -380 400 M 380 30 L 380 400" stroke="#8A6446" strokeWidth={22} />
    {/* teacup + steam */}
    <g transform="translate(250 -64)">
      <path d="M -40 -70 L 40 -70 L 30 0 L -30 0 Z" fill="#F6F4EE" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M 38 -56 Q 66 -50 34 -20" stroke={INK} strokeWidth={5} fill="none" />
      <ellipse cx={0} cy={2} rx={60} ry={10} fill="#F6F4EE" stroke={INK} strokeWidth={4} />
      {[0, 1].map((k) => <path key={k} d={`M ${-12 + k * 22} -82 q ${Math.sin(t * 2 + k) * 10} -24 0 -50`} stroke="#FFFFFF" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.7} />)}
    </g>
  </g>
);

/** the real Dr. Cyr's consulting room (Grand Falls, N.B.): diploma, eye chart, examination couch */
export const CyrRoom: React.FC<{t: number}> = () => (
  <g>
    <rect x={-300} y={-300} width={1680} height={1720} fill="#DCE4DC" />
    <rect x={-300} y={1000} width={1680} height={420} fill="#C6D2C6" />
    <rect x={-300} y={994} width={1680} height={14} fill="#9AA89A" />
    <rect x={-300} y={1420} width={1680} height={800} fill="#8A7A66" />
    <g transform="translate(260 520)">
      <rect x={-140} y={-100} width={280} height={200} fill="#FBF5E4" stroke={INK} strokeWidth={6} />
      <rect x={-124} y={-84} width={248} height={168} fill="none" stroke="#C9A24A" strokeWidth={4} />
      <text x={0} y={-30} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={18} fill="#241A28">DOCTOR OF MEDICINE</text>
      <text x={0} y={20} textAnchor="middle" fontFamily="Caveat" fontWeight={700} fontSize={36} fill="#2F3E6A">Joseph C. Cyr</text>
      <circle cx={90} cy={56} r={18} fill="#C8352B" />
    </g>
    <g transform="translate(820 520)">
      <rect x={-90} y={-170} width={180} height={340} fill="#FFFFFF" stroke={INK} strokeWidth={5} />
      {['E', 'F P', 'T O Z', 'L P E D', 'P E C F D'].map((r, k) => <text key={k} x={0} y={-110 + k * 56} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={48 - k * 8} fill="#241A28">{r}</text>)}
    </g>
  </g>
);
