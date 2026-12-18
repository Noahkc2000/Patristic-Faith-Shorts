/* =====================================================================================================================
   FaceMasteryTest / FaceMasterySheet — QA compositions for MASTERY 3/7 (faces, 2026-12-17). 1080×1920, 30 fps.
   FaceMasterySheet (one PAGE per frame, 2 pages): 6 emotions per page, each shown OLD (today's FacePerformance preset)
     next to NEW (the FACS action-unit face, src/engine/face/AUFace.ts) on two characters. Look for: forehead lines on
     raised brows, the grief brow kink, lines between the brows on AU4, nose creases on disgust, the cheek push of a felt
     smile, one-sided contempt, the smooth mouth.
       node tools/stills.mjs FaceMasterySheet out/mastery/faces/<new folder> 0,1 1     (and at scale 0.33 for phone size)
   FaceMasteryTest (300 frames = 10 s of the Joseph voice timings): the SAME speaker and listener driven by the same gaze,
     blink, breath and coarticulated-mouth plan — left = today's FaceLife, right = FaceLife + `au` (muscle timing,
     eyebrow flashes + nods on stressed words, smooth mouth, lid follows eye, lid-wipe blinks). HUD: mouth opening old vs
     new (the old one draws separate shapes, so its picture jumps even when the number is smooth), brow height, stress ticks.
   ===================================================================================================================== */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterStyleContext, FaceParams} from '../../characters/Person';
import {ActingPerson} from '../FacialActingController';
import {PerfName} from '../FacePerformance';
import {SHEET_CAST} from '../FaceActingSheet';
import {makeFaceLife} from './FaceLife';
import {makeAUTrack} from './AUFace';
import {phrasesOf, Word, MouthCue} from './faceMath';
import wordsAll from '../../data/joseph_words.json';
import mouthAll from '../../data/joseph_mouth.json';

const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const, hands: 'defined' as const};
const FONT = 'Montserrat, Arial, sans-serif';
const NEUTRAL: FaceParams = {bl: [0, 0, -7], br: [0, 0, -7], lid: [0.12, 0, 0], pupil: 15, m: [20, 4, 0, 0]};

/* ================================ the sheet ================================ */
type Row = {label: string; old: PerfName; au: string; k?: number; cast: [number, number]};
const ROWS: Row[][] = [[
  {label: 'joy (6+12)', old: 'warmJoy', au: 'joy', cast: [0, 1]},
  {label: 'grief (1+4+15+17)', old: 'openGrief', au: 'grief', cast: [0, 1]},
  {label: 'surprise (1+2+5+26)', old: 'stunnedSilence', au: 'surprise', cast: [2, 1]},
  {label: 'fear (1+2+4+5+7+20+26)', old: 'dread', au: 'fear', cast: [0, 2]},
  {label: 'anger (4+5+7+23+24)', old: 'indignant', au: 'anger', cast: [0, 1]},
  {label: 'disgust (9+10+15+17)', old: 'revulsion', au: 'disgust', cast: [0, 1]},
], [
  {label: 'contempt (R12+R14)', old: 'contempt', au: 'contempt', cast: [0, 1]},
  {label: 'concern (1+4+15)', old: 'soberConcern', au: 'concern', cast: [1, 2]},
  {label: 'doubt (R2 + L4 + L7 + R14)', old: 'doubtful', au: 'doubt', cast: [0, 1]},
  {label: 'awe (1+2+5+25)', old: 'wideEyedWonder', au: 'awe', cast: [2, 0]},
  {label: 'held-back tears (1+4+17+24)', old: 'suppressedGrief', au: 'heldBackTears', cast: [0, 1]},
  {label: 'CHRIST (holy): compassion · sorrow', old: 'compassion', au: 'compassion', cast: [3, 3]},
]];
/** page 3: the NEW faces in a TRUE 3/4 head turn (turnMode threeQuarter, turn ±0.5) — mouth, lines and lids must hold */
const TQ_ROWS: {label: string; au: string | Record<string, number>}[] = [
  {label: '3/4 · joy', au: 'joy'}, {label: '3/4 · surprise', au: 'surprise'}, {label: '3/4 · grief', au: 'grief'},
  {label: '3/4 · disgust', au: 'disgust'}, {label: '3/4 · contempt', au: 'contempt'}, {label: '3/4 · talking (jaw open, "ah")', au: {25: 0.6, 26: 0.6}},
];
export const FACE_MASTERY_PAGES = ROWS.length + 1;
const CW = 270, HEAD = 96, RH = 300, SC = 0.8;

const Cell: React.FC<{cast: number; cx: number; top: number; seed: number; mode: 'old' | 'new'; row: Row; second?: boolean; turn?: number; recipe?: Record<string, number>}> = ({cast, cx, top, seed, mode, row, second, turn, recipe}) => {
  const c = SHEET_CAST[cast];
  const holy = !!c.holy;
  // Christ's second pair shows sorrow (the guarded version) instead of a repeat of compassion
  const oldName: PerfName = holy && second ? 'quietSorrow' : row.old;
  const auName = holy && second ? 'sadness' : row.au;
  const A = React.useMemo(() => makeAUTrack([[-1, recipe ?? auName, row.k ?? 1]], {seed: `${auName}${cast}`, holy, until: 4}), [auName, cast, holy, row.k, recipe]);
  const id = `mc${Math.round(cx)}_${Math.round(top)}`;
  return (
    <g>
      <defs><clipPath id={id}><rect x={cx - CW / 2 + 3} y={top} width={CW - 6} height={RH - 34} rx={14} /></clipPath></defs>
      <rect x={cx - CW / 2 + 3} y={top} width={CW - 6} height={RH - 34} rx={14} fill={mode === 'new' ? '#EADFC6' : '#DCD0BA'} />
      <g clipPath={`url(#${id})`}>
        {mode === 'old'
          ? <ActingPerson look={c.look} holy={holy} t={2.4} seed={seed} x={cx} y={top + 100 + 584 * SC} scale={SC} performance={[[-1, oldName]]} autoPose={false} life={{blink: 0, dart: [0, 0]}} roundShoulders />
          : <ActingPerson look={c.look} holy={holy} t={2.4} seed={seed} x={cx} y={top + 100 + 584 * SC} scale={SC}
              acting={turn ? [[-1, 'neutral']] : undefined} performance={turn ? undefined : [[-1, oldName]]} autoPose={false} life={{blink: 0, dart: [0, 0]}} roundShoulders
              facePost={() => A.faceAt(3)} {...(turn ? {turn, turnMode: 'threeQuarter' as const} : {})} />}
      </g>
      <text x={cx} y={top + RH - 44} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={17} fill={mode === 'new' ? '#1F6B3A' : '#6B5A44'}>{mode === 'new' ? `NEW · ${auName}` : `old · ${oldName}`}</text>
    </g>
  );
};

export const FaceMasterySheet: React.FC = () => {
  const page = Math.min(useCurrentFrame(), FACE_MASTERY_PAGES - 1);
  if (page === ROWS.length) return (
    <AbsoluteFill style={{background: '#2A211A'}}>
      <CharacterStyleContext.Provider value={STYLE}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <text x={540} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#FFD93B">FACE MASTERY · NEW faces in a 3/4 turn</text>
          {TQ_ROWS.map((row, r) => {
            const top = HEAD + r * RH;
            const nm = typeof row.au === 'string' ? row.au : 'talk';
            const fake: Row = {label: row.label, old: 'listening', au: nm, cast: [0, 1]};
            return (
              <g key={r}>
                <text x={14} y={top + 26} fontFamily={FONT} fontWeight={800} fontSize={22} fill="#FFD93B">{row.label}</text>
                {[0, 1, 2, 3].map((col) => <Cell key={col} cast={col < 2 ? 0 : 1} cx={CW * col + CW / 2} top={top + 34} seed={col + 3} mode="new" row={fake}
                  turn={col % 2 === 0 ? 0.5 : -0.5} recipe={typeof row.au === 'string' ? undefined : row.au} />)}
              </g>
            );
          })}
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{background: '#2A211A'}}>
      <CharacterStyleContext.Provider value={STYLE}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <text x={540} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={36} fill="#FFD93B">FACE MASTERY · FACS AUs · page {page + 1}/{ROWS.length}</text>
          {ROWS[page].map((row, r) => {
            const top = HEAD + r * RH;
            return (
              <g key={r}>
                <text x={14} y={top + 26} fontFamily={FONT} fontWeight={800} fontSize={22} fill="#FFD93B">{row.label}</text>
                {[0, 1].map((k) => [0, 1].map((m) => {
                  const col = k * 2 + m;
                  return <Cell key={`${k}${m}`} cast={row.cast[k]} cx={CW * col + CW / 2} top={top + 34} seed={k * 7 + 3} mode={m === 0 ? 'old' : 'new'} row={row} second={k === 1} />;
                }))}
              </g>
            );
          })}
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};

/* ================================ the talking / listening clip ================================ */
const FPS = 30, DUR = 10;
const words: Word[] = (wordsAll as Word[]).filter((w) => w.start < DUR);
const cues: MouthCue[] = (mouthAll as {mouthCues: MouthCue[]}).mouthCues.filter((c) => c.start < DUR);
const phrases = phrasesOf(words, 0.3);
const speaking = phrases.map((p) => [p.start, p.end] as [number, number]);

const speakerPlan = (au: boolean) => makeFaceLife({
  facing: 1,
  gaze: {seed: 'peter', targets: {her: [0.5, 0]}, segments: [[-1, 'speak', {target: 'her'}]], phrases, until: DUR},
  blink: {seed: 'peter', modes: [[-1, 'speaking']], phraseEnds: phrases.map((p) => p.end), until: DUR},
  breath: {seed: 'peter', phrases, modes: [[-1, 'talk']], until: DUR},
  mouth: {cues, speaking, mode: 'continuous'},
  emotion: {keys: [[-1, 'serenePeace'], [2.2, 'soberConcern'], [4.6, 'quietSorrow'], [7.4, 'dawningHope']]},
  ...(au ? {au: {seed: 'peter', until: DUR, cues: [[-1, 'serene'], [2.2, 'concern', 0.8], [4.6, 'sadness', 0.75], [7.4, 'hope', 0.9]], emphasis: {words}}} : {}),
});
const listenerPlan = (au: boolean) => makeFaceLife({
  facing: -1,
  gaze: {seed: 'woman', targets: {him: [0.5, 0]}, segments: [[-1, 'listen', {target: 'him'}]], until: DUR},
  blink: {seed: 'woman', modes: [[-1, 'listening']], until: DUR},
  breath: {seed: 'woman', modes: [[-1, 'calm']], until: DUR},
  emotion: {keys: [[-1, 'listening'], [4.9, 'quietSorrow'], [7.7, 'dawningHope']]},
  ...(au ? {au: {seed: 'woman', until: DUR, cues: [[-1, 'curious', 0.6], [4.9, 'sadness', 0.6], [7.7, 'hope', 0.8]]}} : {}),
});
const LIVES = {spOld: speakerPlan(false), spNew: speakerPlan(true), liOld: listenerPlan(false), liNew: listenerPlan(true)};

// HUD curves, computed once
const HUD_N = 300;
const curve = (life: ReturnType<typeof makeFaceLife>, f: (p: FaceParams) => number) =>
  Array.from({length: HUD_N + 1}, (_, k) => f(life.at((k / HUD_N) * DUR).facePost(NEUTRAL)));
const CURVES = {
  openOld: curve(LIVES.spOld, (p) => p.m[2]), openNew: curve(LIVES.spNew, (p) => p.m[2]),
  browNew: curve(LIVES.spNew, (p) => -(p.bl[0] + p.br[0]) / 2), browOld: curve(LIVES.spOld, (p) => -(p.bl[0] + p.br[0]) / 2),
};

const PANEL_W = 510, PANEL_H = 640, PSC = 1.3;
const PANELS = [
  {title: 'SPEAKER · today', life: LIVES.spOld, cast: 0, facing: 1 as const},
  {title: 'SPEAKER · MASTERY (AUs)', life: LIVES.spNew, cast: 0, facing: 1 as const},
  {title: 'LISTENER · today', life: LIVES.liOld, cast: 1, facing: -1 as const},
  {title: 'LISTENER · MASTERY (AUs)', life: LIVES.liNew, cast: 1, facing: -1 as const},
];

const HUD_TOP = 1440, HX0 = 70, HW = 940;
const hx = (t: number) => HX0 + (t / DUR) * HW;
const poly = (arr: number[], y0: number, k: number) => arr.map((v, i) => `${hx((i / HUD_N) * DUR).toFixed(1)},${(y0 - v * k).toFixed(1)}`).join(' ');

export const FaceMasteryTest: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  const stress = LIVES.spNew.tracks.au?.stress ?? [];
  return (
    <AbsoluteFill style={{background: '#2A211A'}}>
      <CharacterStyleContext.Provider value={STYLE}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {PANELS.map((p, i) => {
            const cx = i % 2 === 0 ? 270 : 810, top = i < 2 ? 70 : 760;
            const c = SHEET_CAST[p.cast];
            const f = p.life.at(t);
            const id = `fm${i}`;
            return (
              <g key={i}>
                <text x={cx} y={top - 14} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={24} fill={i % 2 ? '#9FE3B0' : '#FFD93B'}>{p.title}</text>
                <defs><clipPath id={id}><rect x={cx - PANEL_W / 2} y={top} width={PANEL_W} height={PANEL_H} rx={20} /></clipPath></defs>
                <rect x={cx - PANEL_W / 2} y={top} width={PANEL_W} height={PANEL_H} rx={20} fill="#E4D8C2" />
                <g clipPath={`url(#${id})`}>
                  <g transform={`translate(0 ${-f.bodyRise * PSC})`}>
                    <ActingPerson look={c.look} t={t} seed={i + 1} x={cx} y={top + 10 + 709 * PSC} scale={PSC}
                      flip={p.facing < 0} facing={p.facing} autoPose={false} roundShoulders turnMode="threeQuarter" acting={[[-1, 'neutral']]}
                      aim={f.aim} turn={f.turn} pitch={f.pitch} tilt={f.tilt} headAdd={f.headAdd}
                      life={{...f.life, breathDepth: 0.35}} facePost={f.facePost} />
                  </g>
                </g>
              </g>
            );
          })}
          {/* HUD */}
          <rect x={20} y={HUD_TOP - 20} width={1040} height={460} rx={16} fill="#1C1611" />
          <text x={HX0} y={HUD_TOP + 6} fontFamily={FONT} fontSize={18} fontWeight={700} fill="#BFB29A">mouth opening — old (orange) · new (green)  ·  stress words (blue) get a brow flash + nod</text>
          <polyline points={poly(CURVES.openOld, HUD_TOP + 150, 5)} fill="none" stroke="#E8A54B" strokeWidth={3} />
          <polyline points={poly(CURVES.openNew, HUD_TOP + 150, 5)} fill="none" stroke="#7FD69A" strokeWidth={3} />
          <text x={HX0} y={HUD_TOP + 196} fontFamily={FONT} fontSize={18} fontWeight={700} fill="#BFB29A">inner brow height — old (orange) · new (green)</text>
          <polyline points={poly(CURVES.browOld, HUD_TOP + 300, 6)} fill="none" stroke="#E8A54B" strokeWidth={3} />
          <polyline points={poly(CURVES.browNew, HUD_TOP + 300, 6)} fill="none" stroke="#7FD69A" strokeWidth={3} />
          {stress.map((s, k) => <g key={k}><line x1={hx(s.t)} x2={hx(s.t)} y1={HUD_TOP + 20} y2={HUD_TOP + 330} stroke="#6E8FB8" strokeWidth={2} strokeDasharray="6 6" />
            <text x={hx(s.t)} y={HUD_TOP + 356} textAnchor="middle" fontFamily={FONT} fontSize={16} fontWeight={700} fill="#9DB8DA">{s.word.replace(/[^A-Za-z']/g, '')}</text></g>)}
          {phrases.map((p, k) => <rect key={k} x={hx(p.start)} y={HUD_TOP + 376} width={Math.max(2, hx(p.end) - hx(p.start))} height={8} fill="#6E8FB8" />)}
          <line x1={hx(t)} x2={hx(t)} y1={HUD_TOP} y2={HUD_TOP + 390} stroke="#FF6B5B" strokeWidth={2} />
          <text x={540} y={HUD_TOP + 420} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#BFB29A">t = {t.toFixed(2)} s · {words.find((w) => w.start <= t && w.end >= t)?.word ?? ''}</text>
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};
