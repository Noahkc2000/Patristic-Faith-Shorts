/* QA composition `MotionLabTest` (motion-lab skill, 2026-12-10): driven secondary motion + sub-frame motion blur.
   Panel 1 — a bishop swings a censer: the bowl LAGS the hand, overshoots each end, settles when the hand stops (t > 3.4 s).
   Panel 2 — a church lamp: the hook is jolted at 1.0 s (a quake): it swings and dies down; the flame stays upright.
   Panel 3 — a monk gestures with a prayer rope in his hand: the tassel trails the move and swings on after he stops.
   Panel 4 — the same fast arm swing without (left) and with (right) <SubframeBlur>. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterStyleContext, Person} from '../characters/Person';
import {BISHOP_HIST, MONK} from '../characters/cast';
import {HangingCenser, HangingLamp, PrayerRopeHang, SubframeBlur} from './MotionLab';
import {swingHand} from './VerletChain';

type P2 = [number, number];
const ease = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp2 = (a: P2, b: P2, k: number): P2 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

const Panel: React.FC<{x: number; y: number; w: number; h: number; label: string; bg: string; children: React.ReactNode}> = ({x, y, w, h, label, bg, children}) => (
  <g>
    <clipPath id={`ml${x}_${y}`}><rect x={x} y={y} width={w} height={h} /></clipPath>
    <rect x={x} y={y} width={w} height={h} fill={bg} />
    <g clipPath={`url(#ml${x}_${y})`}>{children}</g>
    <rect x={x} y={y} width={w} height={h} fill="none" stroke="#16110C" strokeWidth={3} />
    <text x={x + 12} y={y + 32} fontFamily="Montserrat, Arial" fontWeight={800} fontSize={24} fill="#16110C">{label}</text>
  </g>
);

export const MotionLabTest: React.FC = () => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const t = f / fps;
  // 1 — censer: rig hand target swings 0.4–3.4 s; screen = person (x, y) + rig · scale
  const S1 = 0.95, X1 = 250, Y1 = 900;
  const handRig = swingHand([150, -268], {from: 0.4, to: 3.4, amp: 30, hz: 0.85, lift: 8});
  const handScr = (s: number): P2 => { const h = handRig(s); return [X1 + h[0] * S1, Y1 + h[1] * S1]; };
  // 2 — lamp hook jolt at 1.0 s
  const hookX = (s: number): P2 => { const u = s - 1.0; return [810 + (u > 0 ? 34 * Math.exp(-5 * u) * Math.sin(22 * u) : 0), 140]; };
  // 3 — monk gesture: right hand from rest to a raised teaching hand (1.0 → 1.4 s), back at 2.6 → 3.0 s
  const S3 = 0.7, X3 = 330, Y3 = 1530;
  const rest: P2 = [104, -218], up: P2 = [168, -330];
  const monkHand = (s: number): P2 => s < 2.6 ? lerp2(rest, up, ease((s - 1.0) / 0.4)) : lerp2(up, rest, ease((s - 2.6) / 0.4));
  const monkScr = (s: number): P2 => { const h = monkHand(s); return [X3 + h[0] * S3, Y3 + h[1] * S3 + 8]; };
  // 4 — fast swing 1.5 → 1.75 s
  const fast = (s: number): P2 => lerp2([104, -218], [175, -360], ease((s - 1.5) / 0.25));
  const fastActive = t > 1.45 && t < 1.85;
  return (
    <AbsoluteFill style={{background: '#EFE6D2'}}>
      <CharacterStyleContext.Provider value={{faceStyle: 'storybook', headScale: 1.12, headStretch: [0.9, 1.1]}}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <Panel x={0} y={0} w={560} h={960} label="censer swung (lag + overshoot)" bg="#B9A98C">
            <Person look={BISHOP_HIST} x={X1} y={Y1} scale={S1} t={t} seed={5} turn={0.35} turnMode="threeQuarter" hands={{l: [-104, -218], r: handRig(t)}} />
            <HangingCenser id="t1" t={t} hand={handScr} pxPerM={400 * S1} />
          </Panel>
          <Panel x={560} y={0} w={520} h={960} label="lamp: hook jolted at 1.0 s" bg="#3A2E26">
            <rect x={560} y={128} width={520} height={14} fill="#241C16" />
            <HangingLamp id="t2" t={t} hook={hookX} pxPerM={900} />
          </Panel>
          <Panel x={0} y={960} w={1080} h={600} label="prayer rope trails the gesture, settles after" bg="#C9BDA4">
            <Person look={MONK} x={X3} y={Y3} scale={S3} t={t} seed={8} turn={0.2} turnMode="threeQuarter" hands={{l: [-104, -218], r: monkHand(t)}} hideBelow />
            <PrayerRopeHang id="t3" t={t} hand={monkScr} pxPerM={400 * S3} />
            <text x={620} y={1200} fontFamily="Montserrat, Arial" fontWeight={700} fontSize={22} fill="#16110C">hand up 1.0–1.4 s · down 2.6–3.0 s</text>
          </Panel>
          <Panel x={0} y={1560} w={540} h={360} label="fast swing — no blur" bg="#D8CDB6">
            <Person look={MONK} x={270} y={2010} scale={0.62} t={t} seed={9} hands={{l: [-104, -218], r: fast(t)}} hideBelow />
          </Panel>
          <Panel x={540} y={1560} w={540} h={360} label="SubframeBlur (only while fast)" bg="#D8CDB6">
            <SubframeBlur t={t} active={fastActive} render={(tt) =>
              <Person look={MONK} x={810} y={2010} scale={0.62} t={tt} seed={9} hands={{l: [-104, -218], r: fast(tt)}} hideBelow />} />
          </Panel>
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};
