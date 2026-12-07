/* Props for "The War Over One Pig" (San Juan Island, 1859). All origins = bottom-centre on the ground / waterline,
   y up is negative, drawn facing RIGHT unless `flip`.
   Period checks: the pig was one of the Hudson's Bay Company's BLACK boars (Smithsonian; Modern Farmer; a "Berkshire" in
   other accounts → black with white points); HMS Tribune = a steam screw frigate (three masts + a funnel, one gun deck
   with a white strake); the flagship of the Pacific Station (HMS Ganges) = a sailing ship of the line (two gun decks);
   US field guns of the 1850s = bronze barrels on wooden carriages with spoked wheels; 1859 flags: the Union flag
   (since 1801) and the US flag (13 stripes, a blue canton of stars); a muzzle-loading rifle with a wooden stock. */
import React from 'react';
import {INK, shade} from '../Stick';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// ───────────────────────── the pig ─────────────────────────
const PIG = '#2C2832', PIG_HI = '#4C4656', PIG_SNOUT = '#E8C8C4';
/** The black boar, side view facing right. root 0..1 = head down rooting in the soil; trot = legs cycle speed (0 = still);
    chew = jaw bob while munching. About 330 units long at s = 1. */
export const Pig: React.FC<{x: number; y: number; s?: number; t: number; flip?: boolean; root?: number; trot?: number; chew?: boolean; look?: number; happy?: boolean}> = ({x, y, s = 1, t, flip = false, root = 0, trot = 0, chew = false, look = 0, happy = true}) => {
  const ph = t * trot * Math.PI * 2;
  const bob = trot > 0 ? -Math.abs(Math.sin(ph)) * 6 : Math.sin(t * 2.2) * 1.5;
  const headA = root * 34 + (chew ? Math.sin(t * 14) * 3 : 0);
  const tailW = Math.sin(t * 9) * 8;
  const leg = (lx: number, phase: number, back: boolean) => {
    const sw = trot > 0 ? Math.sin(ph + phase) * 16 : 0;
    const lift = trot > 0 ? Math.max(0, -Math.cos(ph + phase)) * 10 : 0;
    return (
      <g key={lx + (back ? 'b' : 'f')} opacity={back ? 1 : 1}>
        <path d={`M ${lx} -70 L ${lx + sw} ${-12 - lift}`} stroke={back ? shade(PIG, -0.25) : PIG} strokeWidth={26} strokeLinecap="round" />
        <path d={`M ${lx + sw - 13} ${-4 - lift} Q ${lx + sw - 13} ${-22 - lift} ${lx + sw} ${-22 - lift} Q ${lx + sw + 14} ${-22 - lift} ${lx + sw + 14} ${-4 - lift} Z`} fill="#F2EEE6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <ellipse cx={0} cy={2} rx={150} ry={14} fill="#1A1410" opacity={0.25} />
      <g transform={`translate(0 ${bob})`}>
        {leg(-70, Math.PI, true)}
        {leg(78, 0, true)}
        {/* tail: a little curl */}
        <path d={`M -138 -118 q -26 -6 -26 -26 q 0 -16 14 -14 q 12 2 6 14 q ${-6 + tailW * 0.3} 10 ${-20 + tailW} 6`} stroke={INK} strokeWidth={10} fill="none" strokeLinecap="round" />
        <path d={`M -138 -118 q -26 -6 -26 -26 q 0 -16 14 -14 q 12 2 6 14 q ${-6 + tailW * 0.3} 10 ${-20 + tailW} 6`} stroke={PIG_HI} strokeWidth={5} fill="none" strokeLinecap="round" />
        {/* body */}
        <path d="M -140 -96 Q -150 -176 -40 -182 Q 60 -190 120 -150 Q 150 -120 130 -76 Q 110 -52 20 -50 Q -110 -46 -136 -70 Z" fill={PIG} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
        <path d="M -110 -160 Q -40 -178 50 -168" stroke={PIG_HI} strokeWidth={12} fill="none" strokeLinecap="round" opacity={0.7} />
        {leg(-96, 0, false)}
        {leg(96, Math.PI, false)}
        {/* head (rotates down to root) */}
        <g transform={`rotate(${headA} 118 -128)`}>
          <path d="M 96 -172 Q 150 -188 182 -150 Q 204 -124 198 -104 Q 184 -78 140 -82 Q 100 -86 92 -120 Z" fill={PIG} stroke={INK} strokeWidth={6} strokeLinejoin="round" />
          {/* snout (Berkshire white tip) */}
          <ellipse cx={206} cy={-112} rx={17} ry={22} fill={PIG_SNOUT} stroke={INK} strokeWidth={5} />
          <ellipse cx={204} cy={-120} rx={3.5} ry={5} fill={INK} />
          <ellipse cx={206} cy={-104} rx={3.5} ry={5} fill={INK} />
          {/* mouth */}
          <path d={happy ? `M 176 -92 Q 166 ${-84 + (chew ? Math.sin(t * 14) * 3 : 0)} 154 -90` : 'M 176 -90 L 156 -90'} stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
          {/* eye */}
          <ellipse cx={156} cy={-138} rx={11} ry={13} fill="#FFFFFF" stroke={INK} strokeWidth={3.5} />
          <circle cx={159 + look * 3} cy={-137} r={6} fill={INK} />
          <circle cx={161 + look * 3} cy={-140} r={2} fill="#FFFFFF" />
          {/* floppy ear */}
          <path d="M 118 -170 Q 128 -212 160 -196 Q 162 -170 146 -150 Q 130 -152 118 -170 Z" fill={shade(PIG, 0.08)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        </g>
      </g>
    </g>
  );
};

/** The pig's head as a framed portrait on an easel (gilt frame, black mourning ribbon). Origin = between the easel feet. */
export const PigPortrait: React.FC<{x: number; y: number; s?: number; t: number; ribbon?: boolean}> = ({x, y, s = 1, t, ribbon = true}) => {
  const fw = 300, fh = 360, fy = -620; // frame top-left y (frame centre at y ≈ -440)
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={4} rx={170} ry={16} fill="#1A1410" opacity={0.3} />
      {/* easel: two front legs + back leg + ledge */}
      <path d="M 0 -700 L 30 40" stroke="#5A3E28" strokeWidth={14} strokeLinecap="round" />
      <path d="M -40 -680 L -150 0 M 40 -680 L 150 0" stroke="#7A5434" strokeWidth={18} strokeLinecap="round" />
      <path d="M -40 -680 L -150 0 M 40 -680 L 150 0" stroke={INK} strokeWidth={4} strokeLinecap="round" opacity={0.25} />
      <rect x={-180} y={fy + fh - 6} width={360} height={26} rx={5} fill="#7A5434" stroke={INK} strokeWidth={5} />
      {/* frame */}
      <rect x={-fw / 2 - 26} y={fy - 26} width={fw + 52} height={fh + 52} rx={10} fill="#C9962E" stroke={INK} strokeWidth={6} />
      <rect x={-fw / 2 - 14} y={fy - 14} width={fw + 28} height={fh + 28} rx={6} fill="#E8BE52" stroke="#8A6420" strokeWidth={4} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b], i) => <circle key={i} cx={a * (fw / 2 + 12)} cy={fy + fh / 2 + b * (fh / 2 + 12)} r={14} fill="#F2D27A" stroke="#8A6420" strokeWidth={3.5} />)}
      {/* the painting: dark green ground, the pig's head and shoulders, three-quarter view */}
      <rect x={-fw / 2} y={fy} width={fw} height={fh} fill="#2E4A3A" />
      <ellipse cx={0} cy={fy + fh * 0.45} rx={fw * 0.42} ry={fh * 0.38} fill="#3E6450" opacity={0.6} />
      <g transform={`translate(0 ${fy + fh * 0.56})`}>
        <path d="M -128 180 Q -120 60 -60 40 L 60 40 Q 120 60 128 180 Z" fill={PIG} stroke={INK} strokeWidth={5} />
        <path d="M -92 -74 Q -116 -150 -60 -146 Q -40 -112 -46 -82 Z M 92 -74 Q 116 -150 60 -146 Q 40 -112 46 -82 Z" fill={shade(PIG, 0.08)} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <ellipse cx={0} cy={-20} rx={96} ry={86} fill={PIG} stroke={INK} strokeWidth={6} />
        <path d="M -56 -84 Q 0 -104 50 -86" stroke={PIG_HI} strokeWidth={10} fill="none" strokeLinecap="round" opacity={0.7} />
        <ellipse cx={0} cy={22} rx={40} ry={30} fill={PIG_SNOUT} stroke={INK} strokeWidth={5} />
        <ellipse cx={-12} cy={22} rx={6} ry={9} fill={INK} />
        <ellipse cx={12} cy={22} rx={6} ry={9} fill={INK} />
        {[-1, 1].map((sg) => (
          <g key={sg}>
            <ellipse cx={sg * 38} cy={-34} rx={15} ry={17} fill="#FFFFFF" stroke={INK} strokeWidth={4} />
            <circle cx={sg * 38 + 2} cy={-32} r={8} fill={INK} />
            <circle cx={sg * 38 + 5} cy={-36} r={2.6} fill="#FFFFFF" />
          </g>
        ))}
        <path d="M -24 62 Q 0 74 24 62" stroke={INK} strokeWidth={4.5} fill="none" strokeLinecap="round" />
        {/* a dignified bow tie, as befits a portrait */}
        <path d="M 0 112 L -40 92 L -40 132 Z M 0 112 L 40 92 L 40 132 Z" fill="#8A1E2A" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
        <circle cx={0} cy={112} r={9} fill="#A8283A" stroke={INK} strokeWidth={3.5} />
      </g>
      {/* varnish sheen */}
      <path d={`M ${-fw / 2 + 20} ${fy + 30} L ${-fw / 2 + 90} ${fy + 30} L ${-fw / 2 + 20} ${fy + 140} Z`} fill="#FFFFFF" opacity={0.08} />
      {/* brass plaque */}
      <rect x={-70} y={fy + fh + 30} width={140} height={34} rx={5} fill="#D9B24A" stroke={INK} strokeWidth={3.5} />
      <text x={0} y={fy + fh + 55} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={20} letterSpacing={2} fill="#3A2A10">1859</text>
      {/* mourning ribbon across the top-right corner */}
      {ribbon && (
        <g>
          <path d={`M ${fw / 2 - 70} ${fy - 26} L ${fw / 2 + 26} ${fy + 70} L ${fw / 2 + 26} ${fy + 26} L ${fw / 2 - 26} ${fy - 26} Z`} fill="#141218" stroke={INK} strokeWidth={3} />
          <path d={`M ${fw / 2 + 20} ${fy + 66} l 12 ${30 + Math.sin(t * 3) * 3} l 10 -8 l 4 16`} stroke="#141218" strokeWidth={9} fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

// ───────────────────────── flags ─────────────────────────
/** A flag waving on a pole. kind 'us' = 1859 US flag, 'union' = the Union flag. Origin = foot of the pole. */
export const WavingFlag: React.FC<{x: number; y: number; s?: number; t: number; kind: 'us' | 'union'; id: string; pole?: number; wind?: number; flip?: boolean; W?: number}> = ({x, y, s = 1, t, kind, id, pole = 420, wind = 1, flip = false, W = 150}) => {
  const H = W * 0.6, n = 12;
  const pts = (yy: number) => Array.from({length: n + 1}, (_, k) => {
    const u = k / n;
    return [u * W, yy + Math.sin(t * 6.5 * wind - u * 5) * 8 * u * wind] as [number, number];
  });
  const band = (y0: number, y1: number) => {
    const p = pts(y0), q = pts(y1);
    return `M ${p.map((v) => v.join(' ')).join(' L ')} L ${q.slice().reverse().map((v) => v.join(' ')).join(' L ')} Z`;
  };
  const outline = band(0, H);
  const cid = `fl-${id}`;
  // shading bands that follow the wave (folds)
  const folds = Array.from({length: n}, (_, k) => {
    const u = (k + 0.5) / n;
    const d = Math.cos(t * 6.5 * wind - u * 5);
    return <rect key={k} x={(k / n) * W} y={-30} width={W / n + 1} height={H + 60} fill={d > 0 ? '#FFFFFF' : '#000000'} opacity={Math.abs(d) * 0.12 * u} />;
  });
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <path d={`M 0 0 L 0 ${-pole}`} stroke="#6E5A44" strokeWidth={8} />
      <circle cx={0} cy={-pole - 4} r={7} fill="#D9B44A" stroke={INK} strokeWidth={3} />
      <g transform={`translate(4 ${-pole + 6})`}>
        <defs><clipPath id={cid}><path d={outline} /></clipPath></defs>
        <g clipPath={`url(#${cid})`}>
          {kind === 'us' ? (
            <g>
              <rect x={-10} y={-30} width={W + 20} height={H + 60} fill="#F7F4EE" />
              {Array.from({length: 7}, (_, k) => <path key={k} d={band((k * 2 * H) / 13, ((k * 2 + 1) * H) / 13)} fill="#B8302A" />)}
              <rect x={-10} y={-20} width={W * 0.4 + 10} height={20 + (H * 7) / 13} fill="#24386E" />
              {Array.from({length: 15}, (_, k) => <circle key={k} cx={7 + (k % 5) * 11} cy={6 + Math.floor(k / 5) * 13} r={2.2} fill="#FFFFFF" />)}
            </g>
          ) : (
            <g>
              <rect x={-10} y={-30} width={W + 20} height={H + 60} fill="#22346E" />
              <path d={`M 0 0 L ${W} ${H} M ${W} 0 L 0 ${H}`} stroke="#FFFFFF" strokeWidth={H * 0.2} />
              <path d={`M 0 0 L ${W} ${H} M ${W} 0 L 0 ${H}`} stroke="#C8302A" strokeWidth={H * 0.07} />
              <path d={`M ${W / 2} -20 L ${W / 2} ${H + 20} M -10 ${H / 2} L ${W + 10} ${H / 2}`} stroke="#FFFFFF" strokeWidth={H * 0.33} />
              <path d={`M ${W / 2} -20 L ${W / 2} ${H + 20} M -10 ${H / 2} L ${W + 10} ${H / 2}`} stroke="#C8302A" strokeWidth={H * 0.2} />
            </g>
          )}
          {folds}
        </g>
        <path d={outline} fill="none" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      </g>
    </g>
  );
};

// ───────────────────────── ships ─────────────────────────
/** An 1850s British warship, side view facing right, waterline at y = 0. decks 1 = steam frigate (with funnel), 2 = ship of
    the line (two gun decks, no funnel). ports 0..1 = gunport lids open with the muzzles out. ~900 units long at s = 1. */
export const Warship: React.FC<{x: number; y: number; s?: number; t: number; id: string; flip?: boolean; decks?: 1 | 2; ports?: number; smoke?: boolean; rock?: number}> = ({x, y, s = 1, t, id, flip = false, decks = 1, ports = 0, smoke = true, rock = 1}) => {
  const roll = Math.sin(t * 0.9 + hash(id.length) * 6) * 1.2 * rock;
  const heave = Math.sin(t * 1.1 + id.length) * 3 * rock;
  const deckY = decks === 2 ? -170 : -120;
  const hull = `M -430 ${deckY - 18} Q -300 ${deckY - 4} 0 ${deckY} Q 300 ${deckY - 4} 450 ${deckY - 22} L 420 -20 Q 400 6 360 8 L -390 8 Q -420 4 -415 -20 Z`;
  const strakes = decks === 2 ? [[-140, -112], [-80, -52]] : [[-90, -60]];
  const masts = decks === 2 ? [[-250, 600], [10, 700], [250, 640]] : [[-250, 520], [0, 600], [230, 560]];
  const sail = '#EDE6D4';
  return (
    <g transform={`translate(${x} ${y + heave}) scale(${(flip ? -1 : 1) * s} ${s}) rotate(${roll})`}>
      {/* masts, yards with furled sails, rigging */}
      {masts.map(([mx, h], i) => (
        <g key={i}>
          <path d={`M ${mx} ${deckY} L ${mx - 12} ${deckY - h}`} stroke="#4A3626" strokeWidth={11} strokeLinecap="round" />
          <path d={`M ${mx - 6} ${deckY - h * 0.6} L ${mx - 13} ${deckY - h - 40}`} stroke="#4A3626" strokeWidth={6} strokeLinecap="round" />
          {[0.36, 0.62, 0.84].map((k, j) => {
            const yy = deckY - h * k, L = [300, 230, 160][j] * (decks === 2 ? 1.1 : 1);
            const xm = mx - 12 * k;
            return (
              <g key={j}>
                <path d={`M ${xm - L / 2} ${yy} L ${xm + L / 2} ${yy}`} stroke="#3A2A1E" strokeWidth={7} strokeLinecap="round" />
                <rect x={xm - L / 2 + 8} y={yy - 6} width={L - 16} height={15} rx={7.5} fill={sail} stroke={INK} strokeWidth={3.5} />
                {[0.25, 0.5, 0.75].map((q) => <path key={q} d={`M ${xm - L / 2 + 8 + (L - 16) * q} ${yy - 6} l 0 15`} stroke="#B8AE98" strokeWidth={2.5} />)}
              </g>
            );
          })}
          {/* shrouds */}
          <path d={`M ${mx - 60} ${deckY + 6} L ${mx - 10} ${deckY - h * 0.6} L ${mx + 50} ${deckY + 6}`} stroke="#3A3030" strokeWidth={2.2} fill="none" opacity={0.75} />
          <path d={`M ${mx - 40} ${deckY + 6} L ${mx - 10} ${deckY - h * 0.6} L ${mx + 30} ${deckY + 6}`} stroke="#3A3030" strokeWidth={2} fill="none" opacity={0.55} />
        </g>
      ))}
      {/* stays + bowsprit */}
      <path d={`M 440 ${deckY - 26} L 640 ${deckY - 120}`} stroke="#4A3626" strokeWidth={10} strokeLinecap="round" />
      <path d={`M ${masts[2][0] - 12} ${deckY - masts[2][1]} L 630 ${deckY - 118} M ${masts[1][0] - 12} ${deckY - masts[1][1]} L ${masts[2][0] - 8} ${deckY - masts[2][1] * 0.62} M ${masts[0][0] - 12} ${deckY - masts[0][1]} L ${masts[1][0] - 8} ${deckY - masts[1][1] * 0.62}`} stroke="#3A3030" strokeWidth={2.2} opacity={0.7} />
      {/* funnel (steam frigate) */}
      {decks === 1 && (
        <g>
          {smoke && <g style={{filter: 'blur(4px)'}}>{Array.from({length: 7}, (_, k) => {
            const q = (t * 0.35 + k / 7) % 1;
            return <circle key={k} cx={-120 - q * 220} cy={deckY - 150 - q * 260} r={22 + q * 60} fill="#4A4648" opacity={0.55 * (1 - q)} />;
          })}</g>}
          <rect x={-146} y={deckY - 150} width={50} height={156} fill="#1C1A1E" stroke={INK} strokeWidth={4} />
          <rect x={-150} y={deckY - 158} width={58} height={14} fill="#2A282C" stroke={INK} strokeWidth={3.5} />
        </g>
      )}
      {/* hull */}
      <path d={hull} fill="#1E1C22" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
      <path d={`M -420 ${deckY - 10} Q -300 ${deckY + 4} 0 ${deckY + 8} Q 300 ${deckY + 4} 440 ${deckY - 14}`} stroke="#4A4652" strokeWidth={5} fill="none" opacity={0.8} />
      {strakes.map(([a, b], i) => (
        <g key={i}>
          <path d={`M -416 ${a + deckY * 0.0} L 430 ${a - 8} L 426 ${b - 6} L -410 ${b} Z`} fill="#EDE8DC" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          {Array.from({length: 15}, (_, k) => {
            const px = -350 + k * 50, py = (a + b) / 2 - 2 - (px + 420) * 0.008;
            return (
              <g key={k}>
                <rect x={px - 11} y={py - 11} width={22} height={20} fill="#141216" />
                {ports > 0 && <rect x={px - 12} y={py - 12 - 20 * ports} width={24} height={20 * ports} fill="#2A2628" stroke={INK} strokeWidth={2} />}
                {ports > 0.5 && <rect x={px - 4} y={py - 5} width={8 + 10 * (ports - 0.5) * 2} height={9} fill="#3A3A40" />}
              </g>
            );
          })}
        </g>
      ))}
      {/* figurehead scroll + stern windows */}
      <path d={`M 446 ${deckY - 20} q 22 10 14 40 q -6 18 -26 22`} stroke="#D9B24A" strokeWidth={7} fill="none" strokeLinecap="round" />
      <path d={`M -428 ${deckY - 14} L -418 ${deckY + 40}`} stroke="#D9B24A" strokeWidth={6} />
      {/* ensign at the stern: the Union flag (identifies the ship as British at phone size) */}
      <WavingFlag x={-450} y={deckY - 10} t={t} kind="union" id={id + 'en'} pole={150} W={120} flip />
      {/* waterline foam */}
      <path d={`M -430 4 Q -200 ${12 + Math.sin(t * 2) * 3} 0 4 Q 200 ${-2 + Math.sin(t * 2.3) * 3} 440 4`} stroke="#F4F8FA" strokeWidth={6} fill="none" opacity={0.7} strokeLinecap="round" />
    </g>
  );
};

/** A rowing boat (cutter) with soldiers' heads, oars dipping. Origin = waterline centre, facing right. */
export const Rowboat: React.FC<{x: number; y: number; s?: number; t: number; flip?: boolean; crew?: string[]}> = ({x, y, s = 1, t, flip = false, crew = ['#1E2A4E', '#1E2A4E', '#1E2A4E', '#1E2A4E']}) => {
  const row = Math.sin(t * 4);
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 1.6) * 3}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      {crew.map((c, i) => (
        <g key={i} transform={`translate(${-120 + i * 80} 0)`}>
          <path d={`M 0 -60 L ${-30 + row * 20} 30`} stroke="#7A5434" strokeWidth={7} strokeLinecap="round" />
          <circle cx={0} cy={-96} r={22} fill="#E8B892" stroke={INK} strokeWidth={4} />
          <path d="M -22 -106 L -24 -128 Q 0 -134 24 -128 L 22 -106 Z" fill={c} stroke={INK} strokeWidth={3.5} />
          <rect x={-20} y={-76} width={40} height={30} rx={8} fill={c} stroke={INK} strokeWidth={3.5} />
        </g>
      ))}
      <path d="M -220 -60 Q 0 -50 230 -80 Q 200 -10 160 6 L -190 6 Q -216 -20 -220 -60 Z" fill="#8A6038" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M -214 -48 Q 0 -38 222 -66" stroke="#B8875A" strokeWidth={5} fill="none" />
      <path d="M -200 4 Q 0 12 200 4" stroke="#F4F8FA" strokeWidth={5} fill="none" opacity={0.7} strokeLinecap="round" />
    </g>
  );
};

// ───────────────────────── army things ─────────────────────────
/** 1850s field gun: bronze barrel on a wooden carriage, two spoked wheels. Facing right. Origin = ground under the axle. */
export const FieldCannon: React.FC<{x: number; y: number; s?: number; flip?: boolean; recoil?: number; bird?: number; t?: number}> = ({x, y, s = 1, flip = false, recoil = 0, bird = 0, t = 0}) => (
  <g transform={`translate(${x - recoil * 20 * (flip ? -1 : 1)} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
    <ellipse cx={-30} cy={2} rx={170} ry={12} fill="#1A1410" opacity={0.25} />
    {/* trail */}
    <path d="M 10 -96 L -190 -6 L -176 8 L 20 -72 Z" fill="#6E4A2E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    {/* barrel */}
    <path d="M -70 -128 L 170 -122 Q 182 -121 182 -110 L 182 -98 Q 182 -88 170 -88 L -70 -82 Q -96 -84 -96 -105 Q -96 -126 -70 -128 Z" fill="#B88A3E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d="M -60 -120 L 160 -114" stroke="#E2B865" strokeWidth={6} strokeLinecap="round" opacity={0.8} />
    <path d="M 60 -126 L 60 -86 M 150 -123 L 150 -88" stroke="#8A6428" strokeWidth={4} />
    <circle cx={-100} cy={-105} r={9} fill="#B88A3E" stroke={INK} strokeWidth={4} />
    {/* wheel */}
    <circle cx={0} cy={-66} r={66} fill="none" stroke="#5A3A22" strokeWidth={14} />
    <circle cx={0} cy={-66} r={66} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
    {Array.from({length: 12}, (_, k) => {
      const a = (k / 12) * Math.PI * 2;
      return <path key={k} d={`M 0 -66 L ${Math.cos(a) * 60} ${-66 + Math.sin(a) * 60}`} stroke="#6E4A2E" strokeWidth={6} />;
    })}
    <circle cx={0} cy={-66} r={14} fill="#3A3030" stroke={INK} strokeWidth={4} />
    {/* a small bird sitting on the muzzle (bird 0..1 = lands) */}
    {bird > 0 && (
      <g transform={`translate(${168} ${-128 - (1 - bird) * 160}) scale(0.9)`}>
        <ellipse cx={0} cy={-16} rx={20} ry={15} fill="#8A5A3A" stroke={INK} strokeWidth={3.5} />
        <circle cx={14} cy={-30} r={11} fill="#8A5A3A" stroke={INK} strokeWidth={3.5} />
        <path d="M 24 -30 L 34 -27 L 24 -24 Z" fill="#E0A030" stroke={INK} strokeWidth={2} />
        <circle cx={16} cy={-32} r={2.6} fill={INK} />
        <ellipse cx={4} cy={-10} rx={12} ry={6} fill="#E88A5A" />
        <path d={bird < 1 ? `M -6 -20 L -30 ${-40 + Math.sin(t * 40) * 14}` : 'M -6 -20 L -24 -14'} stroke={INK} strokeWidth={5} strokeLinecap="round" />
        <path d="M 0 0 L 0 6 M 8 0 L 8 6" stroke={INK} strokeWidth={2.5} />
      </g>
    )}
  </g>
);

/** A white canvas wall tent (A-frame), front view. Origin = ground centre. */
export const Tent: React.FC<{x: number; y: number; s?: number; t: number; seed?: number}> = ({x, y, s = 1, t, seed = 1}) => {
  const fl = Math.sin(t * 2.2 + seed) * 3;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={2} rx={150} ry={12} fill="#1A1410" opacity={0.22} />
      <path d="M -130 0 L -130 -90 L 0 -210 L 130 -90 L 130 0 Z" fill="#EDE6D2" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <path d="M 0 -210 L 130 -90 L 130 0 L 60 0 Z" fill="#D2C8B0" opacity={0.7} />
      <path d={`M 0 -200 L -40 0 L ${40 + fl} 0 Z`} fill="#3A3428" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M 0 -200 L ${36 + fl} 0`} stroke="#EDE6D2" strokeWidth={10} />
      <path d="M 0 -210 L 0 -236" stroke="#6E5A44" strokeWidth={6} />
      <path d="M -130 -90 L -170 0 M 130 -90 L 170 0" stroke="#8A7A66" strokeWidth={2.5} />
    </g>
  );
};

/** An earthwork (dug-in bank of turf), seen from the front-side. Origin = ground centre. */
export const Earthwork: React.FC<{x: number; y: number; w?: number; h?: number; s?: number}> = ({x, y, w = 600, h = 110, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M ${-w / 2 - 60} 0 Q ${-w / 2} ${-h} ${-w / 2 + 60} ${-h} L ${w / 2 - 60} ${-h} Q ${w / 2} ${-h} ${w / 2 + 60} 0 Z`} fill="#7A6A3E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    <path d={`M ${-w / 2 + 40} ${-h} L ${w / 2 - 40} ${-h} L ${w / 2 - 50} ${-h + 18} L ${-w / 2 + 50} ${-h + 18} Z`} fill="#6E8A42" />
    {Array.from({length: Math.round(w / 40)}, (_, k) => <path key={k} d={`M ${-w / 2 + 30 + k * 40} ${-h + 2} l -6 -16 M ${-w / 2 + 40 + k * 40} ${-h + 2} l 4 -14`} stroke="#5A7234" strokeWidth={4} strokeLinecap="round" />)}
    <path d={`M ${-w / 2 + 20} ${-h * 0.45} L ${w / 2 - 20} ${-h * 0.45}`} stroke="#6A5A32" strokeWidth={4} opacity={0.6} />
  </g>
);

/** Muzzle-loading rifle (wooden stock, iron barrel, ramrod). Drawn from the butt (origin) along +x, ~330 units. */
export const Rifle: React.FC<{len?: number}> = ({len = 330}) => (
  <g>
    <path d={`M 0 -10 L 40 -14 L ${len * 0.62} -8 L ${len * 0.62} 4 L 70 6 Q 40 18 0 14 Z`} fill="#7A4A26" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <rect x={len * 0.3} y={-12} width={len * 0.7} height={9} rx={3} fill="#4A4A52" stroke={INK} strokeWidth={3} />
    <path d={`M ${len * 0.34} 0 L ${len * 0.92} 0`} stroke="#3A3A40" strokeWidth={3} />
    <path d={`M ${len * 0.3} 6 q 10 12 22 0`} stroke={INK} strokeWidth={3} fill="none" />
    <rect x={len * 0.3 - 6} y={-18} width={12} height={8} fill="#5A5A62" stroke={INK} strokeWidth={2.5} />
  </g>
);

/** A cartoon gunsmoke cloud with "BANG" lettering. k = 0..1 age. Origin = muzzle. */
export const BangPuff: React.FC<{x: number; y: number; k: number; s?: number}> = ({x, y, k, s = 1}) => {
  if (k <= 0 || k >= 1) return null;
  const g = 0.4 + 0.6 * (1 - Math.pow(1 - Math.min(1, k * 3), 3));
  const fade = k > 0.6 ? 1 - (k - 0.6) / 0.4 : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s * g})`} opacity={fade}>
      {k < 0.12 && <path d="M 0 0 L 70 -40 L 50 -6 L 110 0 L 50 8 L 70 44 Z" fill="#FFE070" stroke="#E07A1E" strokeWidth={4} />}
      {[[60, -10, 60], [120, -40, 70], [150, 20, 60], [200, -10, 70], [100, 40, 50]].map(([cx, cy, r], i) => (
        <circle key={i} cx={cx + k * 30} cy={cy - k * 30} r={r} fill="#E8E4DC" stroke="#B8B2A8" strokeWidth={4} />
      ))}
      <text x={135 + k * 30} y={14 - k * 30} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={64} fill="#241A28" transform={`rotate(-8 ${135 + k * 30} ${-k * 30})`}>BANG</text>
    </g>
  );
};

// ───────────────────────── farm things ─────────────────────────
/** Split-rail (zig-zag) fence segment from x0 to x1 at ground y. */
export const RailFence: React.FC<{x0: number; x1: number; y: number; s?: number}> = ({x0, x1, y, s = 1}) => {
  const n = Math.max(1, Math.round((x1 - x0) / (130 * s)));
  const seg = (x1 - x0) / n;
  return (
    <g>
      {Array.from({length: n + 1}, (_, k) => {
        const px = x0 + k * seg, zz = (k % 2 ? 10 : -6) * s;
        return <path key={'p' + k} d={`M ${px} ${y + zz} L ${px} ${y - 120 * s + zz}`} stroke="#6A4A2E" strokeWidth={14 * s} strokeLinecap="round" />;
      })}
      {[0.35, 0.62, 0.88].map((h, j) => Array.from({length: n}, (_, k) => {
        const a = x0 + k * seg, b = a + seg, za = (k % 2 ? 10 : -6) * s, zb = ((k + 1) % 2 ? 10 : -6) * s;
        return <path key={j + '-' + k} d={`M ${a - 8} ${y - 120 * s * h + za} L ${b + 8} ${y - 120 * s * h + zb}`} stroke="#8A6440" strokeWidth={11 * s} strokeLinecap="round" />;
      }))}
    </g>
  );
};

/** A row of potato plants on a mounded ridge. Origin = left end, ground. */
export const PotatoRow: React.FC<{x: number; y: number; w: number; s?: number; t: number; seed?: number; dug?: number; potatoes?: boolean}> = ({x, y, w, s = 1, t, seed = 1, dug = -1, potatoes = false}) => {
  const n = Math.round(w / (70 * s));
  return (
    <g>
      <path d={`M ${x - 20} ${y} Q ${x + w / 2} ${y - 46 * s} ${x + w + 20} ${y} Z`} fill="#6A4A30" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M ${x} ${y - 6} Q ${x + w / 2} ${y - 40 * s} ${x + w} ${y - 6}`} stroke="#8A6444" strokeWidth={5} fill="none" opacity={0.6} />
      {Array.from({length: n}, (_, k) => {
        const px = x + (k + 0.5) * (w / n), py = y - 30 * s * Math.sin(((k + 0.5) / n) * Math.PI) - 4;
        if (k === dug) return (
          <g key={k}>
            <ellipse cx={px} cy={py + 6} rx={34 * s} ry={12 * s} fill="#4A3220" />
            {[[-16, 0], [6, -6], [18, 4]].map(([a, b], i) => <ellipse key={i} cx={px + a * s} cy={py + b * s} rx={12 * s} ry={9 * s} fill="#C8A060" stroke={INK} strokeWidth={3} />)}
          </g>
        );
        const sw = Math.sin(t * 1.8 + k + seed) * 3;
        return (
          <g key={k} transform={`translate(${px} ${py}) scale(${s}) skewX(${sw})`}>
            {[[-22, -30, -30], [0, -46, 0], [22, -30, 30], [-10, -20, -60], [12, -22, 55]].map(([a, b, r], i) => (
              <ellipse key={i} cx={a} cy={b} rx={15} ry={9} transform={`rotate(${r} ${a} ${b})`} fill={i % 2 ? '#5E8A3A' : '#6E9E44'} stroke={INK} strokeWidth={3} />
            ))}
            {seed % 2 === 0 && k % 3 === 1 && <g>{[-8, 6, 16].map((a, i) => <circle key={i} cx={a} cy={-52 - i * 2} r={4.5} fill="#F2EEF6" stroke={INK} strokeWidth={1.5} />)}</g>}
            {potatoes && k % 2 === 0 && <ellipse cx={18} cy={6} rx={11} ry={8} fill="#C8A060" stroke={INK} strokeWidth={3} />}
          </g>
        );
      })}
    </g>
  );
};

/** A small log cabin. Origin = ground centre. */
export const LogCabin: React.FC<{x: number; y: number; s?: number; t: number}> = ({x, y, s = 1, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <ellipse cx={0} cy={4} rx={260} ry={18} fill="#1A1410" opacity={0.25} />
    <g style={{filter: 'blur(3px)'}}>{Array.from({length: 6}, (_, k) => {
      const q = (t * 0.25 + k / 6) % 1;
      return <circle key={k} cx={150 + q * 80} cy={-360 - q * 300} r={16 + q * 40} fill="#B8B4AE" opacity={0.5 * (1 - q)} />;
    })}</g>
    <rect x={128} y={-380} width={50} height={120} fill="#7A6A60" stroke={INK} strokeWidth={5} />
    <path d="M -260 -230 L 0 -360 L 260 -230 Z" fill="#5A4636" stroke={INK} strokeWidth={6} strokeLinejoin="round" />
    {Array.from({length: 6}, (_, k) => <path key={k} d={`M ${-220 + k * 10} ${-236 - k * 20} L ${220 - k * 10} ${-236 - k * 20}`} stroke="#3E3026" strokeWidth={3} opacity={0.6} />)}
    <rect x={-230} y={-232} width={460} height={232} fill="#8A6038" stroke={INK} strokeWidth={6} />
    {Array.from({length: 7}, (_, k) => (
      <g key={k}>
        <path d={`M -230 ${-232 + k * 33 + 33} L 230 ${-232 + k * 33 + 33}`} stroke="#5A3E24" strokeWidth={4} />
        <circle cx={-232} cy={-216 + k * 33} r={14} fill="#A07448" stroke={INK} strokeWidth={3} />
        <circle cx={232} cy={-216 + k * 33} r={14} fill="#A07448" stroke={INK} strokeWidth={3} />
      </g>
    ))}
    <rect x={-50} y={-160} width={90} height={160} fill="#4A3220" stroke={INK} strokeWidth={5} />
    <rect x={90} y={-160} width={90} height={70} fill="#C8D8E0" stroke={INK} strokeWidth={5} />
    <path d="M 135 -160 L 135 -90 M 90 -125 L 180 -125" stroke={INK} strokeWidth={4} />
  </g>
);

/** A wooden company sign on two posts. Origin = ground centre. */
export const CompanySign: React.FC<{x: number; y: number; s?: number}> = ({x, y, s = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M -170 0 L -170 -250 M 170 0 L 170 -250" stroke="#5A3E28" strokeWidth={18} strokeLinecap="round" />
    <rect x={-230} y={-330} width={460} height={150} rx={10} fill="#E8DCC0" stroke={INK} strokeWidth={6} />
    <rect x={-218} y={-318} width={436} height={126} rx={6} fill="none" stroke="#8A2A22" strokeWidth={4} />
    <text x={0} y={-270} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={34} letterSpacing={1.5} fill="#8A2A22">HUDSON'S BAY CO.</text>
    <text x={0} y={-222} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={26} letterSpacing={3} fill="#2A1F2E">BELLE VUE FARM</text>
  </g>
);

/** A sheep, side view facing right. */
export const Sheep: React.FC<{x: number; y: number; s?: number; t: number; seed?: number; flip?: boolean}> = ({x, y, s = 1, t, seed = 1, flip = false}) => {
  const graze = Math.sin(t * 0.8 + seed * 2) > 0.2;
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * s} ${s})`}>
      <ellipse cx={0} cy={2} rx={90} ry={10} fill="#1A1410" opacity={0.2} />
      {[-50, -30, 40, 60].map((lx, i) => <path key={i} d={`M ${lx} -40 L ${lx} 0`} stroke="#2A2630" strokeWidth={10} strokeLinecap="round" />)}
      {[[-50, -80, 40], [-10, -96, 44], [34, -84, 40], [0, -64, 46], [-40, -58, 34], [40, -58, 32]].map(([cx, cy, r], i) => <circle key={i} cx={cx} cy={cy} r={r} fill="#F2EEE4" stroke={INK} strokeWidth={4} />)}
      {[[-50, -80, 40], [-10, -96, 44], [34, -84, 40], [0, -64, 46], [-40, -58, 34], [40, -58, 32]].map(([cx, cy, r], i) => <circle key={'f' + i} cx={cx} cy={cy} r={r - 4} fill="#F2EEE4" />)}
      <g transform={`rotate(${graze ? 30 : 0} 70 -80)`}>
        <ellipse cx={92} cy={-84} rx={22} ry={28} fill="#2A2630" stroke={INK} strokeWidth={4} />
        <circle cx={100} cy={-90} r={4} fill="#FFFFFF" />
      </g>
    </g>
  );
};

// ───────────────────────── money + arrest ─────────────────────────
/** A gold $10 coin (US "eagle"). */
export const GoldCoin: React.FC<{x: number; y: number; s?: number; label?: string; spin?: number}> = ({x, y, s = 1, label = '$10', spin = 0}) => (
  <g transform={`translate(${x} ${y}) scale(${s * (0.35 + 0.65 * Math.abs(Math.cos(spin)))} ${s})`}>
    <circle r={46} fill="#D9A93B" stroke={INK} strokeWidth={5} />
    <circle r={36} fill="none" stroke="#F2CE6A" strokeWidth={4} />
    <text x={0} y={12} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#5A3E10">{label}</text>
    <path d="M -26 -28 Q -10 -40 8 -36" stroke="#FFF2B8" strokeWidth={5} fill="none" strokeLinecap="round" opacity={0.8} />
  </g>
);

/** A balance scale. tip −1..1 (+1 = right pan down). Origin = foot. */
export const Balance: React.FC<{x: number; y: number; s?: number; tip: number; left?: React.ReactNode; right?: React.ReactNode}> = ({x, y, s = 1, tip, left, right}) => {
  const a = tip * 18, rad = (a * Math.PI) / 180;
  const L = 230;
  const pan = (sg: number, content?: React.ReactNode) => {
    const px = sg * L * Math.cos(rad), py = -420 + sg * L * Math.sin(rad);
    return (
      <g transform={`translate(${px} ${py})`}>
        <path d="M 0 0 L -80 150 M 0 0 L 80 150" stroke="#8A6A2E" strokeWidth={4} />
        <path d="M -100 150 Q 0 200 100 150 Z" fill="#C9962E" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <g transform="translate(0 150)">{content}</g>
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M -90 0 L 90 0 L 50 -30 L -50 -30 Z" fill="#7A5A2A" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
      <rect x={-12} y={-430} width={24} height={402} fill="#B88A3E" stroke={INK} strokeWidth={5} />
      <g transform={`rotate(${a} 0 -420)`}>
        <rect x={-L - 10} y={-430} width={2 * L + 20} height={20} rx={10} fill="#C9962E" stroke={INK} strokeWidth={5} />
      </g>
      <circle cx={0} cy={-420} r={18} fill="#E8BE52" stroke={INK} strokeWidth={5} />
      {pan(-1, left)}
      {pan(1, right)}
    </g>
  );
};

/** Iron manacles (a pair of cuffs on a short chain), dangling. Origin = the top link (held in a hand). */
export const Manacles: React.FC<{t: number; s?: number}> = ({t, s = 1}) => {
  const sw = Math.sin(t * 5) * 10;
  return (
    <g transform={`scale(${s}) rotate(${sw})`}>
      {[0, 1, 2].map((k) => <ellipse key={k} cx={0} cy={14 + k * 22} rx={k % 2 ? 4 : 9} ry={12} fill="none" stroke="#4A4A52" strokeWidth={5} />)}
      {[-1, 1].map((sg) => (
        <g key={sg} transform={`translate(${sg * 26} 100) rotate(${sg * 18})`}>
          <circle r={28} fill="none" stroke="#5A5A62" strokeWidth={12} />
          <circle r={28} fill="none" stroke={INK} strokeWidth={3} opacity={0.5} />
          <rect x={-6} y={-36} width={12} height={14} fill="#5A5A62" stroke={INK} strokeWidth={2.5} />
        </g>
      ))}
      <path d="M -26 72 Q 0 54 26 72" stroke="#4A4A52" strokeWidth={5} fill="none" />
    </g>
  );
};

// ───────────────────────── celebrations ─────────────────────────
/** A string of bunting between two points, with alternating red/white/blue pennants. */
export const Bunting: React.FC<{a: [number, number]; b: [number, number]; sag?: number; t: number; n?: number}> = ({a, b, sag = 80, t, n = 12}) => {
  const P = (u: number): [number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * sag];
  const cols = ['#C8302A', '#F4F0E6', '#24386E'];
  return (
    <g>
      <path d={`M ${a[0]} ${a[1]} Q ${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 + sag * 2} ${b[0]} ${b[1]}`} stroke="#5A4A3A" strokeWidth={3} fill="none" />
      {Array.from({length: n}, (_, k) => {
        const u = (k + 0.5) / n, [px, py] = P(u);
        const sw = Math.sin(t * 4 + k) * 6;
        return <path key={k} d={`M ${px - 22} ${py} L ${px + 22} ${py} L ${px + sw} ${py + 52} Z`} fill={cols[k % 3]} stroke={INK} strokeWidth={3} strokeLinejoin="round" />;
      })}
    </g>
  );
};

/** A tin cup (raised in a toast). */
export const TinCup: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M -22 -50 L 22 -50 L 18 8 L -18 8 Z" fill="#B8BCC4" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
    <path d="M 22 -38 q 20 4 16 22 q -4 14 -18 12" stroke={INK} strokeWidth={4} fill="none" />
    <path d="M -14 -44 L -12 0" stroke="#E8ECF2" strokeWidth={5} strokeLinecap="round" />
  </g>
);

/** A quill pen (feather + nib), drawn from the nib (origin) up/right. */
export const Quill: React.FC<{s?: number}> = ({s = 1}) => (
  <g transform={`scale(${s})`}>
    <path d="M 0 0 L 10 -18" stroke="#2A2630" strokeWidth={4} />
    <path d="M 8 -16 Q 40 -90 110 -150 Q 90 -80 20 -10 Z" fill="#F4F0E6" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
    <path d="M 12 -18 Q 60 -80 108 -148" stroke="#B8B0A0" strokeWidth={2.5} fill="none" />
  </g>
);

export const clampP = clamp;
