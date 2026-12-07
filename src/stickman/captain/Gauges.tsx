/* Flight-deck instruments of a 1990 BAC One-Eleven 500 ("steam gauge" cockpit) — drawn to read like the real thing:
   square bezels with screws, black faces, white ticks and numerals, white needles; coloured arcs only where the real dial
   has them (airspeed: green normal range, red VMO radial; engines: green/red limits). The captain's basic-T sits in front of
   the LEFT seat: airspeed (top-left) · attitude (top-centre) · altimeter (top-right) · compass/HSI (below the attitude) ·
   vertical speed (below the altimeter); the two-engine column (N1 · JPT · fuel flow, one gauge per engine) sits in the
   centre panel; the glareshield on top carries the autopilot/flight-director panel; gear lever + three greens below.
   Everything is built in a local space where r = the dial radius, so a scene can place and scale a whole panel. */
import React from 'react';
import {INK} from '../Stick';

const W = '#F2F2EE', FACE = '#101215', BEZ = '#2B2F36', BEZ_HI = '#4A5059';
const rad = (d: number) => (d * Math.PI) / 180;
const pol = (r: number, deg: number): [number, number] => [r * Math.sin(rad(deg)), -r * Math.cos(rad(deg))];

/** square bezel with rounded corners, 4 screws, round black face */
export const Bezel: React.FC<{r: number; children?: React.ReactNode}> = ({r, children}) => (
  <g>
    <rect x={-r * 1.18} y={-r * 1.18} width={r * 2.36} height={r * 2.36} rx={r * 0.22} fill={BEZ} stroke={INK} strokeWidth={Math.max(2, r * 0.05)} />
    <rect x={-r * 1.12} y={-r * 1.12} width={r * 2.24} height={r * 0.2} rx={r * 0.1} fill={BEZ_HI} opacity={0.5} />
    {[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sy], i) => (
      <g key={i} transform={`translate(${sx * r * 0.98} ${sy * r * 0.98})`}>
        <circle r={r * 0.07} fill="#5C636D" stroke={INK} strokeWidth={Math.max(1, r * 0.02)} />
        <path d={`M ${-r * 0.045} 0 H ${r * 0.045}`} stroke={INK} strokeWidth={Math.max(1, r * 0.02)} />
      </g>
    ))}
    <circle r={r} fill={FACE} stroke="#000" strokeWidth={Math.max(1.5, r * 0.04)} />
    {children}
    {/* glass glint */}
    <path d={`M ${-r * 0.7} ${-r * 0.45} A ${r * 0.85} ${r * 0.85} 0 0 1 ${r * 0.2} ${-r * 0.8}`} stroke="#FFFFFF" strokeWidth={r * 0.06} fill="none" opacity={0.18} strokeLinecap="round" />
  </g>
);

const Needle: React.FC<{r: number; deg: number; len?: number; w?: number; col?: string}> = ({r, deg, len = 0.82, w = 0.07, col = W}) => (
  <g transform={`rotate(${deg})`}>
    <path d={`M ${-r * w} ${r * 0.16} L 0 ${-r * len} L ${r * w} ${r * 0.16} Z`} fill={col} stroke={INK} strokeWidth={Math.max(0.8, r * 0.015)} />
    <circle r={r * 0.1} fill="#30343B" stroke={INK} strokeWidth={Math.max(0.8, r * 0.015)} />
  </g>
);

const Ticks: React.FC<{r: number; from: number; to: number; n: number; major: number; len?: number}> = ({r, from, to, n, major, len = 0.14}) => (
  <g>
    {Array.from({length: n + 1}, (_, i) => {
      const d = from + ((to - from) * i) / n;
      const big = i % major === 0;
      const [x1, y1] = pol(r * 0.92, d), [x2, y2] = pol(r * (0.92 - (big ? len : len * 0.55)), d);
      return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={W} strokeWidth={r * (big ? 0.035 : 0.02)} />;
    })}
  </g>
);

const Num: React.FC<{r: number; deg: number; at?: number; s?: number; children: React.ReactNode}> = ({r, deg, at = 0.62, s = 0.2, children}) => {
  const [x, y] = pol(r * at, deg);
  return <text x={x} y={y + r * s * 0.36} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={r * s} fill={W}>{children}</text>;
};
const Label: React.FC<{r: number; y: number; s?: number; children: React.ReactNode}> = ({r, y, s = 0.13, children}) => (
  <text x={0} y={r * y} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={r * s} letterSpacing={r * 0.01} fill="#C9CDD3">{children}</text>
);
const arc = (r: number, a0: number, a1: number) => {
  const [x0, y0] = pol(r, a0), [x1, y1] = pol(r, a1);
  return `M ${x0} ${y0} A ${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
};

/** airspeed indicator, 60–400 kt over 300° (60 kt at −150°) */
export const ASI: React.FC<{r: number; kt: number}> = ({r, kt}) => {
  const deg = (v: number) => -150 + ((Math.max(60, Math.min(400, v)) - 60) / 340) * 300;
  return (
    <Bezel r={r}>
      <path d={arc(r * 0.88, deg(130), deg(330))} stroke="#2FAE4E" strokeWidth={r * 0.07} fill="none" />
      <path d={arc(r * 0.8, deg(100), deg(190))} stroke={W} strokeWidth={r * 0.04} fill="none" />
      <line x1={pol(r * 0.93, deg(330))[0]} y1={pol(r * 0.93, deg(330))[1]} x2={pol(r * 0.72, deg(330))[0]} y2={pol(r * 0.72, deg(330))[1]} stroke="#E23B2E" strokeWidth={r * 0.07} />
      <Ticks r={r} from={-150} to={150} n={34} major={5} />
      {[100, 150, 200, 250, 300, 350].map((v) => <Num key={v} r={r} deg={deg(v)} s={0.17}>{v}</Num>)}
      <Label r={r} y={-0.2}>AIRSPEED</Label>
      <Label r={r} y={0.36}>KNOTS</Label>
      <Needle r={r} deg={deg(kt)} />
    </Bezel>
  );
};

/** attitude indicator: the horizon ball rolls and pitches behind a fixed aircraft symbol */
export const ADI: React.FC<{r: number; pitch: number; roll: number; id: string}> = ({r, pitch, roll, id}) => {
  const py = pitch * r * 0.045; // px per degree of pitch
  return (
    <Bezel r={r}>
      <defs><clipPath id={`${id}adi`}><circle r={r * 0.94} /></clipPath></defs>
      <g clipPath={`url(#${id}adi)`}>
        <g transform={`rotate(${-roll}) translate(0 ${py})`}>
          <rect x={-r * 2} y={-r * 3} width={r * 4} height={r * 3} fill="#3D8FD8" />
          <rect x={-r * 2} y={0} width={r * 4} height={r * 3} fill="#8A5A2E" />
          <line x1={-r * 2} y1={0} x2={r * 2} y2={0} stroke={W} strokeWidth={r * 0.035} />
          {[-20, -10, 10, 20].map((p) => (
            <g key={p}>
              <line x1={-r * (Math.abs(p) === 10 ? 0.22 : 0.34)} y1={-p * r * 0.045} x2={r * (Math.abs(p) === 10 ? 0.22 : 0.34)} y2={-p * r * 0.045} stroke={W} strokeWidth={r * 0.025} />
              <text x={r * 0.42} y={-p * r * 0.045 + r * 0.04} fontFamily="Montserrat" fontWeight={700} fontSize={r * 0.11} fill={W}>{Math.abs(p)}</text>
            </g>
          ))}
          {[-5, 5, -15, 15].map((p) => <line key={p} x1={-r * 0.1} y1={-p * r * 0.045} x2={r * 0.1} y2={-p * r * 0.045} stroke={W} strokeWidth={r * 0.02} />)}
        </g>
        {/* bank scale + roll pointer */}
        {[-60, -45, -30, -20, -10, 10, 20, 30, 45, 60].map((d) => {
          const [x1, y1] = pol(r * 0.93, d), [x2, y2] = pol(r * (Math.abs(d) % 30 === 0 ? 0.78 : 0.84), d);
          return <line key={d} x1={x1} y1={y1} x2={x2} y2={y2} stroke={W} strokeWidth={r * 0.03} />;
        })}
        <path d={`M 0 ${-r * 0.93} l ${-r * 0.06} ${-r * 0.0} l ${r * 0.06} ${r * 0.12} l ${r * 0.06} ${-r * 0.12} Z`} fill={W} />
        <g transform={`rotate(${-roll})`}><path d={`M 0 ${-r * 0.78} l ${-r * 0.07} ${r * 0.12} h ${r * 0.14} Z`} fill="#F2B233" stroke={INK} strokeWidth={r * 0.015} /></g>
      </g>
      {/* fixed aircraft symbol */}
      <path d={`M ${-r * 0.62} 0 H ${-r * 0.2} L ${-r * 0.1} ${r * 0.1} L 0 0 L ${r * 0.1} ${r * 0.1} L ${r * 0.2} 0 H ${r * 0.62}`} stroke={INK} strokeWidth={r * 0.1} fill="none" strokeLinejoin="round" />
      <path d={`M ${-r * 0.62} 0 H ${-r * 0.2} L ${-r * 0.1} ${r * 0.1} L 0 0 L ${r * 0.1} ${r * 0.1} L ${r * 0.2} 0 H ${r * 0.62}`} stroke="#F2B233" strokeWidth={r * 0.055} fill="none" strokeLinejoin="round" />
      <circle r={r * 0.035} fill="#F2B233" />
    </Bezel>
  );
};

/** drum-pointer altimeter: the needle shows hundreds (one turn = 1,000 ft), the window shows the full number */
export const Altimeter: React.FC<{r: number; ft: number}> = ({r, ft}) => {
  const a = Math.max(0, ft);
  return (
    <Bezel r={r}>
      <Ticks r={r} from={0} to={360} n={50} major={5} />
      {Array.from({length: 10}, (_, i) => <Num key={i} r={r} deg={i * 36} s={0.2}>{i}</Num>)}
      <rect x={-r * 0.46} y={-r * 0.36} width={r * 0.92} height={r * 0.26} rx={r * 0.03} fill="#050607" stroke="#5C636D" strokeWidth={r * 0.02} />
      <text x={0} y={-r * 0.16} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={r * 0.2} fill={W}>{Math.floor(a / 1000).toString().padStart(2, '0')} {Math.floor((a % 1000) / 100)}00</text>
      <Label r={r} y={0.3}>ALT · FEET</Label>
      <rect x={-r * 0.24} y={r * 0.42} width={r * 0.48} height={r * 0.16} rx={r * 0.02} fill="#050607" />
      <text x={0} y={r * 0.55} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={r * 0.11} fill={W}>1013</text>
      <Needle r={r} deg={((a % 1000) / 1000) * 360} len={0.86} />
    </Bezel>
  );
};

/** vertical speed, ±6 (thousand ft/min) on the left half */
export const VSI: React.FC<{r: number; fpm: number}> = ({r, fpm}) => {
  const v = Math.max(-6000, Math.min(6000, fpm)) / 1000;
  const deg = -90 + Math.sign(v) * Math.min(170, Math.sqrt(Math.abs(v) / 6) * 170); // non-linear like the real dial
  const at = (k: number) => -90 + Math.sign(k) * Math.sqrt(Math.abs(k) / 6) * 170;
  return (
    <Bezel r={r}>
      {[-6, -4, -2, -1, -0.5, 0, 0.5, 1, 2, 4, 6].map((k) => {
        const d = at(k), [x1, y1] = pol(r * 0.92, d), [x2, y2] = pol(r * (Number.isInteger(k) ? 0.76 : 0.84), d);
        return <line key={k} x1={x1} y1={y1} x2={x2} y2={y2} stroke={W} strokeWidth={r * 0.03} />;
      })}
      {[0, 1, 2, 4, 6, -1, -2, -4, -6].map((k) => <Num key={k} r={r} deg={at(k)} s={0.17} at={0.6}>{Math.abs(k)}</Num>)}
      <Label r={r} y={-0.3} s={0.11}>UP</Label>
      <Label r={r} y={0.38} s={0.11}>DOWN</Label>
      <Label r={r} y={0.06} s={0.09}>×1000 FT/MIN</Label>
      <Needle r={r} deg={deg} />
    </Bezel>
  );
};

/** compass / HSI: the card turns so the heading sits under the lubber line */
export const HSI: React.FC<{r: number; hdg: number}> = ({r, hdg}) => (
  <Bezel r={r}>
    <g transform={`rotate(${-hdg})`}>
      <Ticks r={r} from={0} to={360} n={72} major={2} len={0.1} />
      {Array.from({length: 12}, (_, i) => {
        const lab = ['N', '3', '6', 'E', '12', '15', 'S', '21', '24', 'W', '30', '33'][i];
        return <Num key={i} r={r} deg={i * 30} at={0.66} s={0.17}>{lab}</Num>;
      })}
      <path d={`M 0 ${-r * 0.5} L 0 ${r * 0.5}`} stroke="#E6C23C" strokeWidth={r * 0.05} transform={`rotate(${hdg - 10})`} />
      <path d={`M 0 ${-r * 0.56} l ${-r * 0.07} ${r * 0.12} h ${r * 0.14} Z`} fill="#E6C23C" transform={`rotate(${hdg - 10})`} />
    </g>
    <path d={`M 0 ${-r * 0.98} l ${-r * 0.06} ${-r * 0.0} l ${r * 0.06} ${r * 0.14} l ${r * 0.06} ${-r * 0.14} Z`} fill="#F2B233" />
    <path d={`M 0 ${-r * 0.2} V ${r * 0.24} M ${-r * 0.2} ${-r * 0.02} H ${r * 0.2} M ${-r * 0.08} ${r * 0.2} H ${r * 0.08}`} stroke="#F2B233" strokeWidth={r * 0.05} strokeLinecap="round" />
  </Bezel>
);

/** small round engine gauge (N1 %, JPT °C, fuel flow) with a digital counter */
export const EngineGauge: React.FC<{r: number; v: number; max: number; label: string; red?: number; digits?: (v: number) => string}> = ({r, v, max, label, red, digits}) => {
  const deg = (x: number) => -135 + (Math.max(0, Math.min(max, x)) / max) * 270;
  return (
    <Bezel r={r}>
      <path d={arc(r * 0.86, deg(max * 0.15), deg((red ?? max) * 0.98))} stroke="#2FAE4E" strokeWidth={r * 0.06} fill="none" />
      {red != null && <line x1={pol(r * 0.94, deg(red))[0]} y1={pol(r * 0.94, deg(red))[1]} x2={pol(r * 0.7, deg(red))[0]} y2={pol(r * 0.7, deg(red))[1]} stroke="#E23B2E" strokeWidth={r * 0.08} />}
      <Ticks r={r} from={-135} to={135} n={10} major={2} />
      <rect x={-r * 0.36} y={r * 0.22} width={r * 0.72} height={r * 0.24} rx={r * 0.03} fill="#050607" stroke="#5C636D" strokeWidth={r * 0.02} />
      <text x={0} y={r * 0.4} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={r * 0.18} fill={W}>{digits ? digits(v) : Math.round(v)}</text>
      <Label r={r} y={0.7} s={0.15}>{label}</Label>
      <Needle r={r} deg={deg(v)} />
    </Bezel>
  );
};

export const Clock: React.FC<{r: number; t: number}> = ({r, t}) => (
  <Bezel r={r}>
    <Ticks r={r} from={0} to={360} n={60} major={5} len={0.12} />
    {[12, 3, 6, 9].map((h) => <Num key={h} r={r} deg={(h % 12) * 30} s={0.22}>{h}</Num>)}
    <Needle r={r} deg={(7 + 33 / 60) * 30} len={0.5} w={0.09} />
    <Needle r={r} deg={33 * 6 + t * 0.1} len={0.78} w={0.06} />
    <line x1={0} y1={0} x2={pol(r * 0.85, t * 6)[0]} y2={pol(r * 0.85, t * 6)[1]} stroke="#E23B2E" strokeWidth={r * 0.03} />
  </Bezel>
);

/** a row of square annunciator lights (dark unless lit) */
export const Annunciators: React.FC<{w: number; h: number; lit?: number[]; warn?: boolean; t?: number}> = ({w, h, lit = [], warn = false, t = 0}) => {
  const n = 8, cw = w / n;
  return (
    <g>
      <rect x={-w / 2 - 6} y={-h / 2 - 6} width={w + 12} height={h + 12} rx={4} fill="#1A1C20" stroke={INK} strokeWidth={3} />
      {Array.from({length: n}, (_, i) => {
        const on = lit.includes(i) || (warn && i < 3 && Math.sin(t * 12) > 0);
        const col = i < 3 ? '#E8432F' : i < 6 ? '#F2A93B' : '#3FCF6A';
        return <rect key={i} x={-w / 2 + i * cw + 2} y={-h / 2} width={cw - 4} height={h} rx={2} fill={on ? col : '#2A2D33'} opacity={on ? 1 : 0.9} />;
      })}
    </g>
  );
};

export type PanelValues = {kt: number; ft: number; pitch: number; roll: number; fpm: number; hdg: number; n1: number; jpt: number; ff: number};

/** The captain's half of the main panel + the centre engine column (local units: 1 = 1 px at scale 1, ~1000 × 560).
    Origin = the panel's top-left corner. warn = master-warning lights flashing (after the bang). */
export const CaptainPanel: React.FC<{v: PanelValues; t: number; id: string; warn?: boolean}> = ({v, t, id, warn = false}) => {
  const R = 62;
  return (
    <g>
      {/* panel face: matte dark grey with a slightly lighter shroud */}
      <rect x={0} y={0} width={1000} height={560} rx={18} fill="#24272D" stroke={INK} strokeWidth={6} />
      <rect x={10} y={10} width={980} height={24} rx={8} fill="#30343B" />
      {/* the basic T */}
      <g transform={`translate(${110} ${130})`}><ASI r={R} kt={v.kt} /></g>
      <g transform={`translate(${270} ${130})`}><ADI r={R * 1.1} pitch={v.pitch} roll={v.roll} id={id} /></g>
      <g transform={`translate(${430} ${130})`}><Altimeter r={R} ft={v.ft} /></g>
      <g transform={`translate(${110} ${310})`}><Clock r={R * 0.78} t={t} /></g>
      <g transform={`translate(${270} ${310})`}><HSI r={R * 1.1} hdg={v.hdg} /></g>
      <g transform={`translate(${430} ${310})`}><VSI r={R} fpm={v.fpm} /></g>
      {/* master warning / caution */}
      <g transform="translate(270 470)"><Annunciators w={300} h={26} warn={warn} t={t} lit={[6, 7]} /></g>
      {/* centre panel: engine column, one gauge per engine (1 left, 2 right) */}
      <rect x={560} y={40} width={300} height={500} rx={10} fill="#1F2227" stroke={INK} strokeWidth={4} />
      <text x={710} y={70} textAnchor="middle" fontFamily="Montserrat" fontWeight={700} fontSize={18} fill="#C9CDD3">ENG 1 · ENG 2</text>
      {([['N1 %', v.n1, 110, 104], ['JPT °C', v.jpt, 700, 640], ['FF ×100', v.ff, 40, undefined]] as [string, number, number, number | undefined][]).map(([lab, val, max, red], row) =>
        [0, 1].map((e) => (
          <g key={`${row}-${e}`} transform={`translate(${640 + e * 140} ${140 + row * 140})`}>
            <EngineGauge r={52} v={val + (e ? -0.6 : 0.4) * (max / 110)} max={max} label={lab} red={red} digits={lab === 'N1 %' ? (x) => x.toFixed(1) : undefined} />
          </g>
        )),
      )}
      {/* gear lever + three greens (gear up in flight → lights off) */}
      <g transform="translate(930 330)">
        <rect x={-34} y={-150} width={68} height={300} rx={12} fill="#1F2227" stroke={INK} strokeWidth={4} />
        <path d="M 0 -120 V 40" stroke="#9AA2AC" strokeWidth={12} strokeLinecap="round" />
        <circle cx={0} cy={-120} r={22} fill="#E8E8E2" stroke={INK} strokeWidth={4} />
        {[0, 1, 2].map((i) => <circle key={i} cx={-18 + i * 18} cy={100} r={8} fill={v.ft < 50 ? '#3FCF6A' : '#26302A'} stroke={INK} strokeWidth={2} />)}
      </g>
    </g>
  );
};
