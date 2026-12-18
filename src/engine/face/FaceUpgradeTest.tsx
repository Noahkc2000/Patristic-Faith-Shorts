/* =====================================================================================================================
   FaceUpgradeTest — QA composition for the face-upgrade modules (2026-12-18, track T2). 300 frames, 1080×1920, 30 fps.
   Four close-ups on the existing rig (ActingPerson; nothing in the rig edited):
     ┌──────────────────────────────┬──────────────────────────────┐
     │ SPEAKER (Peter)              │ LISTENER (Galilean woman)     │
     │ GazeEngine 'speak' (looks     │ GazeEngine 'listen' on his    │
     │ away at phrase starts, back   │ face · backchannel nods in    │
     │ at ends) · speaking blinks +  │ his pauses · blinks entrained │
     │ phrase-end blinks · speech    │ to his pauses · performance   │
     │ breathing · coarticulated     │ 'listening' + cues            │
     │ continuous mouth (Joseph VO)  │                               │
     ├──────────────────────────────┼──────────────────────────────┤
     │ CHRIST (holy) — EmotionSpace  │ CHILD — VAD / Bible-emotion   │
     │ track peace → compassion →    │ sweep awe → fearOfGod →       │
     │ betrayal → forgiveness, with  │ recognition → joy (continuous │
     │ the reverence guard on        │ blends, not preset snaps)     │
     └──────────────────────────────┴──────────────────────────────┘
   HUD strip at the bottom: blink ticks per character, the current viseme, the breath curve, the gaze mode, a time cursor.
   Registration (src/Root.tsx — NOT edited by T2):
     import {FaceUpgradeTest} from './engine/face/FaceUpgradeTest';
     <Composition id="FaceUpgradeTest" component={FaceUpgradeTest} durationInFrames={300} fps={30} width={1080} height={1920} />
   Audio is not attached (the comp is for picture timing; add <Audio src={staticFile('audio/joseph.mp3')} /> if wanted).
   ===================================================================================================================== */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterStyleContext} from '../../characters/Person';
import {ActingPerson} from '../FacialActingController';
import {performanceAt, PerfCue} from '../FacePerformance';
import {SHEET_CAST} from '../FaceActingSheet';
import {makeFaceLife} from './FaceLife';
import {backchannelCues, pausesForBlinks} from './Backchannel';
import {aimCancelling} from './GazeEngine';
import {phrasesOf, Word, MouthCue} from './faceMath';
import wordsAll from '../../data/joseph_words.json';
import mouthAll from '../../data/joseph_mouth.json';

const FPS = 30, DUR = 10;
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const};
const FONT = 'Montserrat, Arial, sans-serif';
const PANEL_W = 510, PANEL_H = 680, SC = 1.35;

/* ---------------- the plans (pure, computed once) ---------------- */
const words: Word[] = (wordsAll as Word[]).filter((w) => w.start < DUR);
const cues: MouthCue[] = (mouthAll as {mouthCues: MouthCue[]}).mouthCues.filter((c) => c.start < DUR);
const phrases = phrasesOf(words, 0.3);
const speaking = phrases.map((p) => [p.start, p.end] as [number, number]);

const SPEAKER = makeFaceLife({
  facing: 1,
  gaze: {seed: 'peter', targets: {her: [0.5, 0]}, segments: [[-1, 'speak', {target: 'her'}]], phrases, until: DUR},
  blink: {seed: 'peter', modes: [[-1, 'speaking']], phraseEnds: phrases.map((p) => p.end), until: DUR},
  breath: {seed: 'peter', phrases, modes: [[-1, 'talk']], until: DUR},
  mouth: {cues, speaking, mode: 'continuous'},
});

const LISTEN_PERF: PerfCue[] = [[-1, 'listening'],
  ...backchannelCues(words, {seed: 'woman', stress: ['raised', 'Jesus', 'never'], attitude: 'agree'})];
const LISTENER = makeFaceLife({
  facing: -1,
  gaze: {seed: 'woman', targets: {him: [0.5, 0]}, segments: [[-1, 'listen', {target: 'him'}]], until: DUR},
  blink: {seed: 'woman', modes: [[-1, 'listening']], pauses: pausesForBlinks(words), until: DUR},
  breath: {seed: 'woman', modes: [[-1, 'calm']], until: DUR},
});

const CHRIST_LIFE = makeFaceLife({
  facing: 1, holy: true,
  gaze: {seed: 'christ', targets: {you: [0, 0]}, segments: [[-1, 'attend', {target: 'you'}], [4.6, 'down'], [5.8, 'attend', {target: 'you'}]], until: DUR},
  blink: {seed: 'christ', modes: [[-1, 'peace'], [4.6, 'grief'], [7.4, 'peace']], until: DUR},
  breath: {seed: 'christ', modes: [[-1, 'peace'], [4.6, 'grief'], [7.4, 'peace']], sighs: [4.9], until: DUR},
  emotion: {keys: [[-1, 'peace'], [2.0, 'compassion'], [4.6, 'betrayal'], [7.4, 'forgiveness']]},
});

const CHILD_LIFE = makeFaceLife({
  facing: 1,
  gaze: {seed: 'child', targets: {up: [0.2, -0.6], you: [0, 0]},
    segments: [[-1, 'attend', {target: 'up'}], [2.5, 'stare', {target: 'up'}], [5.0, 'attend', {target: 'you'}], [7.5, 'attend', {target: 'you'}]], until: DUR},
  blink: {seed: 'child', modes: [[-1, 'awe'], [2.5, 'anxious'], [5.0, 'rest'], [7.5, 'rest']], until: DUR},
  breath: {seed: 'child', modes: [[-1, 'awe'], [2.5, 'fear'], [5.0, 'calm']], gasps: [2.45], until: DUR},
  emotion: {keys: [[-1, 'awe'], [2.5, 'fearOfGod'], [5.0, 'recognition'], [7.5, 'joy']]},
});

type Panel = {title: string; sub: (t: number) => string; cast: number; life: ReturnType<typeof makeFaceLife>; facing: 1 | -1; holy?: boolean; perf?: PerfCue[]};
const PANELS: Panel[] = [
  {title: 'SPEAKER · gaze + lips + breath', cast: 0, life: SPEAKER, facing: 1, sub: (t) => `viseme ${SPEAKER.tracks.mouth?.visemeAt(t) ?? '-'} · ${SPEAKER.at(t).debug.gaze?.mode ?? ''}`},
  {title: 'LISTENER · nods + entrained blinks', cast: 1, life: LISTENER, facing: -1, perf: LISTEN_PERF,
    sub: (t) => `${performanceAt(t, FPS, LISTEN_PERF, {facing: -1, seed: 1}).perf.active} · ${LISTENER.at(t).debug.gaze?.mode ?? ''}`},
  {title: 'CHRIST (holy) · emotion track', cast: 3, life: CHRIST_LIFE, facing: 1, holy: true,
    sub: (t) => ['peace', 'compassion', 'betrayal → guarded', 'forgiveness'][t < 2 ? 0 : t < 4.6 ? 1 : t < 7.4 ? 2 : 3]},
  {title: 'CHILD · Bible-emotion sweep', cast: 2, life: CHILD_LIFE, facing: 1,
    sub: (t) => ['awe', 'fear of God', 'recognition', 'joy'][t < 2.5 ? 0 : t < 5 ? 1 : t < 7.5 ? 2 : 3]},
];

/* ---------------- HUD ---------------- */
const HUD_TOP = 1700, HUD_X0 = 70, HUD_W = 940;
const tx = (t: number) => HUD_X0 + (t / DUR) * HUD_W;

const Hud: React.FC<{t: number}> = ({t}) => {
  const rows = PANELS.map((p, i) => {
    const y = HUD_TOP + 22 + i * 30;
    const ev = (p.life.tracks.blink?.events ?? []).filter((e) => e.t < DUR);
    return (
      <g key={i}>
        <text x={HUD_X0 - 8} y={y + 5} textAnchor="end" fontFamily={FONT} fontSize={16} fontWeight={700} fill="#BFB29A">{['P', 'W', 'C', 'K'][i]}</text>
        <line x1={HUD_X0} x2={HUD_X0 + HUD_W} y1={y} y2={y} stroke="#4A3E33" strokeWidth={2} />
        {ev.map((e, j) => <line key={j} x1={tx(e.t)} x2={tx(e.t)} y1={y - 10 * e.amp} y2={y + 10 * e.amp} stroke={e.t <= t ? '#FFD93B' : '#8A7A62'} strokeWidth={3} />)}
      </g>
    );
  });
  // speaker breath curve + phrase bars
  const pts: string[] = [];
  for (let k = 0; k <= 200; k++) { const tt = (k / 200) * DUR; pts.push(`${tx(tt).toFixed(1)},${(HUD_TOP + 176 - (SPEAKER.tracks.breath?.at(tt).fill ?? 0) * 40).toFixed(1)}`); }
  return (
    <g>
      <rect x={20} y={HUD_TOP - 14} width={1040} height={210} rx={16} fill="#1C1611" />
      {rows}
      {phrases.map((p, i) => <rect key={i} x={tx(p.start)} y={HUD_TOP + 180} width={Math.max(2, tx(p.end) - tx(p.start))} height={8} fill="#6E8FB8" />)}
      <polyline points={pts.join(' ')} fill="none" stroke="#9FD3A8" strokeWidth={3} />
      <text x={HUD_X0 - 8} y={HUD_TOP + 160} textAnchor="end" fontFamily={FONT} fontSize={14} fontWeight={700} fill="#9FD3A8">breath</text>
      <line x1={tx(t)} x2={tx(t)} y1={HUD_TOP - 8} y2={HUD_TOP + 192} stroke="#FF6B5B" strokeWidth={2} />
    </g>
  );
};

/* ---------------- the composition ---------------- */
export const FaceUpgradeTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: '#2A211A'}}>
      <CharacterStyleContext.Provider value={STYLE}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {PANELS.map((p, i) => {
            const cx = i % 2 === 0 ? 270 : 810, top = i < 2 ? 110 : 910;
            const c = SHEET_CAST[p.cast];
            const f = p.life.at(t);
            let aim = f.aim;
            if (p.perf) {
              // the performance preset has its own gaze; keep only 25 % of it so GazeEngine leads the eyes
              const PF = performanceAt(t, fps, p.perf, {facing: p.facing, seed: i});
              aim = aimCancelling(f.aim, {x: PF.out.lookX * p.facing, y: PF.out.lookY}, 0.25);
            }
            const id = `fu${i}`;
            const rise = f.bodyRise * SC;
            return (
              <g key={i}>
                <text x={cx} y={top - 56} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill="#FFD93B">{p.title}</text>
                <text x={cx} y={top - 20} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={22} fill="#E9DFC8">{p.sub(t)}</text>
                <defs><clipPath id={id}><rect x={cx - PANEL_W / 2} y={top} width={PANEL_W} height={PANEL_H} rx={20} /></clipPath></defs>
                <rect x={cx - PANEL_W / 2} y={top} width={PANEL_W} height={PANEL_H} rx={20} fill={p.holy ? '#E9DCC0' : '#E4D8C2'} />
                <g clipPath={`url(#${id})`}>
                  <g transform={`translate(0 ${-rise})`}>
                    <ActingPerson look={c.look} holy={p.holy} t={t} seed={i * 5 + 1} x={cx} y={top + 30 + 709 * SC} scale={SC}
                      flip={p.facing < 0} facing={p.facing} autoPose={false} roundShoulders turnMode="threeQuarter"
                      {...(p.perf ? {performance: p.perf} : {acting: [[-1, 'neutral']]})}
                      aim={aim} turn={f.turn} pitch={f.pitch} tilt={f.tilt} headAdd={f.headAdd}
                      life={{...f.life, breathDepth: p.life.tracks.breath ? 0.35 : 1}} facePost={f.facePost} />
                  </g>
                </g>
              </g>
            );
          })}
          <Hud t={t} />
          <text x={540} y={1652} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={24} fill="#BFB29A">t = {t.toFixed(2)} s · yellow ticks = blinks so far</text>
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};
