/* QA comp `SoundPlannerTest` (sound-design skill, 2026-12-18): LivingWorldTest's four places with their planned sound —
   the Goliath narration (first 24 s) on top, the world under it (SoundScene), and a CUE MAP drawn over the picture: one row
   per stream (beds, walla, every walker's steps, the donkey, boats, birds, fire), bars for loops, ticks for one-shots, the
   playhead, the words, the hook end and the Silence Rule window — so a still shows WHEN each sound plays against what is seen.
   Props: map=false hides the overlay (audio only). */
import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {LivingWorldTest} from '../world/LivingWorldTest';
import {SoundScene, availableWorldSounds} from './SoundScene';
import {livingWorldPlan, LW_FPS} from './livingWorldSound';
import {describeSound, type SoundPlan} from './planSound';
import WORDS from '../../data/goliath_words.json';

export const SOUND_TEST_FRAMES = 720;
const SILENCES = [Math.round(16.21 * LW_FPS)];
let logged = false;
const usePlan = (): SoundPlan => React.useMemo(() => {
  const p = livingWorldPlan(WORDS as {word: string; start: number; end: number}[], availableWorldSounds());
  if (!logged) { logged = true; console.log(describeSound(p).join('\n')); }
  return p;
}, []);

const CueMap: React.FC<{plan: SoundPlan}> = ({plan}) => {
  const f = useCurrentFrame();
  const W = 1000, X0 = 40, Y0 = 1180, win = 180;                     // show the current 6 s window
  const a = Math.floor(f / win) * win, b = a + win;
  const px = (fr: number) => X0 + ((fr - a) / win) * W;
  const rows = [...new Set(plan.cues.filter((c) => c.from < b && c.from + c.dur > a).map((c) => c.stream))]
    .sort((p, q) => (p.startsWith('bed') ? 0 : p.startsWith('walla') || p.startsWith('group') ? 1 : 2) - (q.startsWith('bed') ? 0 : q.startsWith('walla') || q.startsWith('group') ? 1 : 2) || p.localeCompare(q))
    .slice(0, 16);
  const rh = 26, H = 70 + rows.length * rh;
  const col = (k: string) => k.startsWith('bed') ? '#6FA8DC' : k.startsWith('walla') || k.startsWith('group') ? '#B4A7D6' : k.startsWith('steps') ? '#E6C65C' : k.startsWith('hoof') ? '#F6B26B' : k.startsWith('bird') || k.startsWith('call') || k.startsWith('amb') ? '#93C47D' : '#E06666';
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <rect x={20} y={Y0 - 40} width={1040} height={H} rx={14} fill="#000" opacity={0.72} />
      <text x={X0} y={Y0 - 14} fill="#fff" fontFamily="Montserrat, sans-serif" fontWeight={700} fontSize={20}>SOUND PLAN {(a / LW_FPS).toFixed(0)}–{(b / LW_FPS).toFixed(0)} s · frame {f}</text>
      {plan.speech.filter(([s, e]) => e * LW_FPS > a && s * LW_FPS < b).map(([s, e], i) => (
        <rect key={i} x={px(Math.max(a, s * LW_FPS))} y={Y0} width={Math.max(1, px(Math.min(b, e * LW_FPS)) - px(Math.max(a, s * LW_FPS)))} height={14} fill="#FFFFFF" opacity={0.85} />
      ))}
      <text x={X0 + W - 130} y={Y0 + 12} fill="#fff" fontSize={14} fontFamily="Montserrat, sans-serif">voice (white)</text>
      {SILENCES.filter((s) => s > a && s < b).map((s) => <rect key={s} x={px(s - 0.55 * LW_FPS)} y={Y0} width={px(s) - px(s - 0.55 * LW_FPS)} height={H - 50} fill="#FF4444" opacity={0.25} />)}
      {4.3 * LW_FPS > a && 4.3 * LW_FPS < b && <line x1={px(4.3 * LW_FPS)} x2={px(4.3 * LW_FPS)} y1={Y0} y2={Y0 + H - 50} stroke="#FF66FF" strokeWidth={3} />}
      {rows.map((k, r) => {
        const y = Y0 + 22 + r * rh;
        return (
          <g key={k}>
            <text x={X0} y={y + 16} fill="#ddd" fontSize={14} fontFamily="Montserrat, sans-serif">{k.length > 22 ? k.slice(0, 21) + '…' : k}</text>
            {plan.cues.filter((c) => c.stream === k && c.from < b && c.from + c.dur > a).map((c) => c.loop
              ? <rect key={c.id} x={Math.max(px(a) + 190, px(c.from))} y={y + 4} width={Math.max(2, px(Math.min(b, c.from + c.dur)) - Math.max(px(a) + 190, px(c.from)))} height={14} fill={col(k)} opacity={0.75} />
              : <rect key={c.id} x={px(c.from)} y={y + 2} width={4} height={18} fill={col(k)} opacity={Math.max(0.35, Math.min(1, 1 + c.rel / 40))} />)}
          </g>
        );
      })}
      <line x1={px(f)} x2={px(f)} y1={Y0 - 4} y2={Y0 + H - 46} stroke="#fff" strokeWidth={2} />
    </svg>
  );
};

export const SoundPlannerTest: React.FC<{map?: boolean; voice?: boolean}> = ({map = true, voice = true}) => {
  const PLAN = usePlan();
  return (
  <AbsoluteFill>
    <LivingWorldTest />
    {map && <CueMap plan={PLAN} />}
    {voice && <Sequence durationInFrames={SOUND_TEST_FRAMES} layout="none"><Audio src={staticFile('goliath/voice.mp3')} /></Sequence>}
    <SoundScene plan={PLAN} voiceLufs={-16} silences={SILENCES} />
  </AbsoluteFill>
  );
};
