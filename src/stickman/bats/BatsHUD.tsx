/* On-screen storytelling layer for "the bats that burned their own base" (house style: the Clock, Decision stamps + tally,
   Receipts, labels). All in the safe zone: Clock top-left (below YouTube's top bar), receipts top-right, stamps upper-middle,
   nothing in the bottom 22 % or right of x ≈ 920 except the receipt's edge. */
import React from 'react';
import {INK} from '../Stick';

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
const easeInOut = (k: number) => {
  const x = clamp(k, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};

/** Value of a keyed track [[t, v]…] with eased steps of `dur` seconds. */
export function track(keys: [number, number][], t: number, dur = 0.35) {
  let v = keys[0][1];
  for (let i = 0; i < keys.length; i++) {
    const [kt, kv] = keys[i];
    if (t < kt) break;
    const prev = i > 0 ? keys[i - 1][1] : kv;
    v = prev + (kv - prev) * easeInOut((t - kt) / dur);
  }
  return v;
}
function stepped<T>(keys: [number, T][], t: number): {cur: T; prev: T; since: number} {
  let i = 0;
  while (i + 1 < keys.length && keys[i + 1][0] <= t) i++;
  return {cur: keys[i][1], prev: i > 0 ? keys[i - 1][1] : keys[i][1], since: i > 0 ? t - keys[i][0] : 99};
}

// ───────────── THE CLOCK: a bomb-timer dial with a burning fuse ring + a flip date ─────────────
export const BombClock: React.FC<{t: number; fuse: number; dates: [number, string][]; alarm?: boolean; grey?: number; show?: number; spin?: number}> = ({t, fuse, dates, alarm = false, grey = 0, show = 1, spin = 0}) => {
  const cx = 150, cy = 258, R = 76;
  const f = clamp(fuse, 0, 1);
  const a0 = -Math.PI / 2, a1 = a0 + Math.PI * 2 * f;
  const ringR = R - 9;
  const arc = f > 0.999 ? `M ${cx} ${cy - ringR} A ${ringR} ${ringR} 0 1 1 ${cx - 0.01} ${cy - ringR}` :
    `M ${cx + ringR * Math.cos(a0)} ${cy + ringR * Math.sin(a0)} A ${ringR} ${ringR} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${cx + ringR * Math.cos(a1)} ${cy + ringR * Math.sin(a1)}`;
  const sp: [number, number] = [cx + ringR * Math.cos(a1), cy + ringR * Math.sin(a1)];
  const flick = 0.75 + 0.25 * Math.sin(t * 41) * Math.sin(t * 17);
  const flash = alarm && Math.floor(t * 5) % 2 === 0;
  const handA = (f * 360) - 90 + spin;
  const {cur, prev, since} = stepped(dates, t);
  const flipK = clamp(since / 0.32, 0, 1);
  const pop = show < 1 ? easeOut(show) : 1;
  return (
    <g transform={`translate(${cx} ${cy}) scale(${pop}) translate(${-cx} ${-cy})`} opacity={show > 0 ? 1 : 0} style={{filter: grey > 0 ? `saturate(${1 - grey})` : undefined}}>
      {/* casing */}
      <circle cx={cx + 5} cy={cy + 7} r={R + 8} fill="#120A14" opacity={0.35} />
      <circle cx={cx} cy={cy} r={R + 8} fill="#4E4A52" stroke={INK} strokeWidth={6} />
      <rect x={cx - 16} y={cy - R - 26} width={32} height={22} rx={5} fill="#6E6A72" stroke={INK} strokeWidth={5} />
      <circle cx={cx} cy={cy} r={R} fill={flash ? '#FF4A3A' : '#FFF8EC'} stroke={INK} strokeWidth={5} />
      {/* ticks */}
      {Array.from({length: 12}, (_, k) => {
        const a = (k / 12) * Math.PI * 2 - Math.PI / 2;
        return <path key={k} d={`M ${cx + Math.cos(a) * (R - 26)} ${cy + Math.sin(a) * (R - 26)} L ${cx + Math.cos(a) * (R - 34)} ${cy + Math.sin(a) * (R - 34)}`} stroke={INK} strokeWidth={k % 3 === 0 ? 5 : 3} strokeLinecap="round" />;
      })}
      {/* burnt track + live fuse */}
      <circle cx={cx} cy={cy} r={ringR} fill="none" stroke="#3A3036" strokeWidth={11} opacity={0.85} />
      {f > 0.002 && <path d={arc} fill="none" stroke="#E0442E" strokeWidth={11} strokeLinecap="round" />}
      {f > 0.002 && f < 0.999 && (
        <g>
          <circle cx={sp[0]} cy={sp[1]} r={13 * flick} fill="#FFD25A" opacity={0.55} />
          <circle cx={sp[0]} cy={sp[1]} r={6.5} fill="#FFF3B0" />
          {[0, 1, 2, 3].map((k) => {
            const a = t * 7 + k * 1.7;
            const d = 9 + ((t * 3 + k * 0.25) % 1) * 14;
            return <circle key={k} cx={sp[0] + Math.cos(a) * d} cy={sp[1] + Math.sin(a) * d} r={2.2} fill="#FFB347" />;
          })}
        </g>
      )}
      {/* hand */}
      <path d={`M ${cx} ${cy} L ${cx + Math.cos((handA * Math.PI) / 180) * (R - 30)} ${cy + Math.sin((handA * Math.PI) / 180) * (R - 30)}`} stroke={INK} strokeWidth={7} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={9} fill="#D93A2B" stroke={INK} strokeWidth={4} />
      {/* flip date */}
      <g transform={`translate(${cx} ${cy + R + 44})`}>
        <rect x={-118} y={-30} width={236} height={60} rx={10} fill="#241A28" stroke="#FFF8EC" strokeWidth={3} />
        <path d="M -118 0 L 118 0" stroke="#000" strokeWidth={2} opacity={0.5} />
        <g transform={`scale(1 ${flipK < 0.5 ? 1 - flipK * 2 : (flipK - 0.5) * 2})`}>
          <text x={0} y={11} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={29} letterSpacing={0.5} fill="#FFF8EC">{flipK < 0.5 ? prev : cur}</text>
        </g>
      </g>
    </g>
  );
};

// ───────────── DECISION stamps (slam in, then fly to a tally under the Clock) ─────────────
export type Decision = {t: number; n: number; line: string; grade?: {t: number; good: boolean}};
const TALLY_Y = 450;
const tallyX = (n: number) => 74 + (n - 1) * 52;

export const Stamps: React.FC<{t: number; list: Decision[]; y?: number; grey?: number}> = ({t, list, y = 560, grey = 0}) => (
  <g style={{filter: grey > 0 ? `saturate(${1 - grey})` : undefined}}>
    {/* tally boxes already earned */}
    {list.map((d) => {
      const arrive = d.t + 1.25;
      if (t < arrive) return null;
      const g = d.grade && t >= d.grade.t ? d.grade : null;
      const gk = g ? easeOut((t - g.t) / 0.15) : 0;
      return (
        <g key={d.n} transform={`translate(${tallyX(d.n)} ${TALLY_Y})`}>
          <rect x={-21} y={-21} width={42} height={42} rx={7} fill="#FFF8EC" stroke="#C8352B" strokeWidth={5} transform="rotate(-6)" />
          <text x={0} y={11} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={30} fill="#C8352B" transform="rotate(-6)">{d.n}</text>
          {g && (
            <g transform={`translate(14 -16) scale(${gk})`}>
              <circle r={14} fill={g.good ? '#3DA35D' : '#D93A2B'} stroke={INK} strokeWidth={3.5} />
              <path d={g.good ? 'M -6 0 L -1.5 5 L 7 -5' : 'M -5 -5 L 5 5 M 5 -5 L -5 5'} stroke="#FFFFFF" strokeWidth={4} fill="none" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          )}
        </g>
      );
    })}
    {/* the live stamp */}
    {list.map((d) => {
      const a = t - d.t;
      if (a < 0 || a > 1.25) return null;
      const slam = a < 0.14 ? 1.9 - 0.9 * easeOut(a / 0.14) : 1;
      const fly = a > 0.95 ? easeInOut((a - 0.95) / 0.3) : 0;
      const x = 540 + (tallyX(d.n) - 540) * fly;
      const yy = y + (TALLY_Y - y) * fly;
      const sc = slam * (1 - fly * 0.84);
      return (
        <g key={'s' + d.n} transform={`translate(${x} ${yy}) rotate(${-7 + fly * 1}) scale(${sc})`} opacity={a < 0.04 ? a / 0.04 : 1}>
          <rect x={-250} y={-74} width={500} height={148} rx={14} fill="#FFF8EC" opacity={0.94} />
          <rect x={-250} y={-74} width={500} height={148} rx={14} fill="none" stroke="#C8352B" strokeWidth={9} />
          <rect x={-238} y={-62} width={476} height={124} rx={9} fill="none" stroke="#C8352B" strokeWidth={3} />
          <text x={0} y={-6} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={58} letterSpacing={4} fill="#C8352B">DECISION {d.n}</text>
          <text x={0} y={42} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={27} letterSpacing={1.5} fill="#241A28">{d.line}</text>
        </g>
      );
    })}
  </g>
);

// ───────────── RECEIPTS (a paper slip slides in top-right) ─────────────
export type Receipt = {t: number; dur: number; top: string; main: string; sub?: string};
export const Receipts: React.FC<{t: number; list: Receipt[]}> = ({t, list}) => (
  <g>
    {list.map((r, i) => {
      const a = t - r.t;
      if (a < 0 || a > r.dur) return null;
      const inK = easeOut(a / 0.22), outK = a > r.dur - 0.2 ? easeInOut((a - (r.dur - 0.2)) / 0.2) : 0;
      const dx = (1 - inK) * 520 + outK * 520;
      const w = 420, h = r.sub ? 168 : 136;
      const mainFs = Math.min(36, (w - 44) / (r.main.length * 0.72));
      const subFs = r.sub ? Math.min(25, (w - 44) / (r.sub.length * 0.6)) : 0;
      const zig = Array.from({length: 17}, (_, k) => `L ${w - k * (w / 16)} ${h + (k % 2 ? 10 : 0)}`).join(' ');
      return (
        <g key={i} transform={`translate(${500 + dx} 172) rotate(2.5)`}>
          <path d={`M 6 10 L ${w + 6} 10 L ${w + 6} ${h + 8} L 6 ${h + 8} Z`} fill="#120A14" opacity={0.3} />
          <path d={`M 0 0 L ${w} 0 L ${w} ${h} ${zig} L 0 ${h} Z`} fill="#FFFDF6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          <text x={22} y={38} fontFamily="Montserrat" fontWeight={800} fontSize={21} letterSpacing={3} fill="#8A7F86">RECEIPT · {r.top}</text>
          <path d={`M 22 52 L ${w - 22} 52`} stroke="#8A7F86" strokeWidth={2.5} strokeDasharray="7 6" />
          <text x={22} y={98} fontFamily="Montserrat" fontWeight={800} fontSize={mainFs} fill="#241A28">{r.main}</text>
          {r.sub && <text x={22} y={138} fontFamily="Montserrat" fontWeight={800} fontSize={subFs} fill="#C8352B">{r.sub}</text>}
        </g>
      );
    })}
  </g>
);

// ───────────── LABELS (place stamps, name tags, big numbers) ─────────────
export type LabelDef = {t0: number; t1: number; text: string; x: number; y: number; kind?: 'place' | 'name' | 'big' | 'tag'; sub?: string; rot?: number};
export const Labels: React.FC<{t: number; list: LabelDef[]}> = ({t, list}) => (
  <g>
    {list.map((l, i) => {
      if (t < l.t0 || t >= l.t1) return null;
      const a = (t - l.t0) * 30;
      const pop = a < 3 ? 0.8 + 0.2 * (a / 3) : 1;
      const kind = l.kind ?? 'place';
      if (kind === 'big') {
        return (
          <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.rot ?? -4}) scale(${pop})`}>
            <text x={0} y={0} textAnchor="middle" fontFamily="Fredoka" fontWeight={700} fontSize={150} fill="#FFF8EC" stroke="#241A28" strokeWidth={22} paintOrder="stroke" strokeLinejoin="round">{l.text}</text>
            {l.sub && <text x={0} y={70} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={40} letterSpacing={3} fill="#FFD93B" stroke="#241A28" strokeWidth={10} paintOrder="stroke">{l.sub}</text>}
          </g>
        );
      }
      const fs = kind === 'name' ? 38 : kind === 'tag' ? 40 : 36;
      const w = l.text.length * fs * 0.68 + 44;
      const subW = l.sub ? l.sub.length * 26 * 0.7 + 34 : 0;
      const bg = kind === 'tag' ? '#C8352B' : '#241A28';
      return (
        <g key={i} transform={`translate(${l.x} ${l.y}) rotate(${l.rot ?? 0}) scale(${pop})`}>
          <rect x={-w / 2 + 4} y={-fs * 0.95 + 6} width={w} height={fs * 1.6} rx={12} fill="#120A14" opacity={0.3} />
          <rect x={-w / 2} y={-fs * 0.95} width={w} height={fs * 1.6} rx={12} fill={bg} stroke="#FFF8EC" strokeWidth={3.5} />
          <text x={0} y={fs * 0.12 + 6} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={fs} letterSpacing={2} fill="#FFF8EC">{l.text}</text>
          {l.sub && (
            <g transform={`translate(0 ${fs * 1.18})`}>
              <rect x={-subW / 2} y={-4} width={subW} height={42} rx={8} fill="#FFD93B" stroke="#241A28" strokeWidth={3} />
              <text x={0} y={27} textAnchor="middle" fontFamily="Montserrat" fontWeight={800} fontSize={26} letterSpacing={1.5} fill="#241A28">{l.sub}</text>
            </g>
          )}
        </g>
      );
    })}
  </g>
);
