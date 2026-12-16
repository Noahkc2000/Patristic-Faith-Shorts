/* QA sheets for the performance layer (src/engine/FacePerformance.tsx).
   FaceActingSheet — one PAGE per frame: 6 expressions (rows) × 4 characters (bearded man, woman, child, Christ = holy, with the
   reverence guard showing what He does instead). Render: node tools/stills.mjs FaceActingSheet out/face 0,1,2,3,4,5,6,7,8,9 1
   (and again at scale 0.33 for the phone-size check).
   FaceActingDemo — the same four people PERFORMING sequences (beats, flashes, look-at, anticipation) for timing checks. */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {CharacterStyleContext, Look, withCleanBeard} from '../characters/Person';
import {CHRIST as CHRIST_BASE} from '../characters/cast';
import {PETER_GOSPEL, GALILEAN_WOMAN} from '../lore/loreCast';
import {ActingPerson} from './FacialActingController';
import {PERF, PERF_NAMES, PerfName, performanceAt, PerformanceInput, SEQ} from './FacePerformance';

const R = (l: Look): Look => ({...l, hairReal: true} as Look);
export const SHEET_CAST: {name: string; look: Look; holy?: boolean}[] = [
  {name: 'man', look: R(withCleanBeard(PETER_GOSPEL))},
  {name: 'woman', look: R(GALILEAN_WOMAN)},
  {name: 'child', look: R({skin: '#E6BC95', skinShade: '#C99A73', robe: '#B8A07A', robeShade: '#98825C', sleeves: 'normal', sleeveColor: '#B8A07A',
    hair: '#6A4A2A', hairStyle: 'short', beard: 'none', belt: '#5A3E26',
    face: {eyeGap: 46, eyeScale: 1.12, eyeShape: 'round', nose: 'button', brow: 1.0, blush: 0.35, smile: 0.5, long: 0.92}} as Look)},
  {name: 'Christ (holy)', look: R(withCleanBeard(CHRIST_BASE)), holy: true},
];
const STYLE = {faceStyle: 'storybook' as const, headScale: 1.12, headStretch: [0.9, 1.1] as [number, number], eyeTurn: 'physical' as const};
const FONT = 'Montserrat, Arial, sans-serif';
const COLS = 4, ROWS = 6, CW = 270, HEAD = 96, RH = 300, SC = 0.8;

/** one head close-up (rig drawn so the face fills the cell) */
const Head: React.FC<{look: Look; holy?: boolean; perf: PerformanceInput; cx: number; top: number; t: number; seed: number; facing?: number; scale?: number; clipH?: number}> = ({look, holy, perf, cx, top, t, seed, facing = 1, scale = SC, clipH = RH - 34}) => {
  const id = `c${Math.round(cx)}_${Math.round(top)}`;
  return (
    <g>
      <defs><clipPath id={id}><rect x={cx - CW / 2 + 3} y={top} width={CW - 6} height={clipH} rx={14} /></clipPath></defs>
      <rect x={cx - CW / 2 + 3} y={top} width={CW - 6} height={clipH} rx={14} fill={holy ? '#E9DCC0' : '#E4D8C2'} />
      <g clipPath={`url(#${id})`}>
        <ActingPerson look={look} holy={holy} t={t} seed={seed} x={cx} y={top + 100 + 584 * scale} scale={scale} flip={facing < 0}
          performance={perf} autoPose={false} life={{blink: 0, dart: [0, 0]}} roundShoulders />
      </g>
    </g>
  );
};

export const FaceActingSheet: React.FC = () => {
  const page = useCurrentFrame();
  const names = PERF_NAMES.slice(page * ROWS, page * ROWS + ROWS);
  return (
    <AbsoluteFill style={{background: '#2A211A'}}>
      <CharacterStyleContext.Provider value={STYLE}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          <text x={540} y={46} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={34} fill="#F2C46D">FACE ACTING SHEET · page {page + 1}/{Math.ceil(PERF_NAMES.length / ROWS)}</text>
          {SHEET_CAST.map((c, i) => <text key={c.name} x={CW * i + CW / 2} y={84} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={22} fill="#E9DFC8">{c.name}</text>)}
          {names.map((n, r) => {
            const top = HEAD + r * RH;
            const p = PERF[n as PerfName];
            return (
              <g key={n}>
                <text x={14} y={top + 26} fontFamily={FONT} fontWeight={800} fontSize={24} fill="#FFD93B">{n}</text>
                <text x={1066} y={top + 26} textAnchor="end" fontFamily={FONT} fontWeight={600} fontSize={16} fill="#BFB29A">{p.family} · {p.tempo} · antic {p.antic}</text>
                {SHEET_CAST.map((c, i) => {
                  const perf: PerformanceInput = [[-1, n]];
                  const shown = c.holy ? performanceAt(2.4, 30, perf, {holy: true}).perf.active : n;
                  return (
                    <g key={c.name}>
                      <Head look={c.look} holy={c.holy} perf={perf} cx={CW * i + CW / 2} top={top + 34} t={2.4} seed={i * 7 + 3} />
                      {c.holy && shown !== n && <text x={CW * i + CW / 2} y={top + RH - 12} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={18} fill="#FFF3D6" stroke="#2B1D12" strokeWidth={4} paintOrder="stroke">→ {shown}</text>}
                    </g>
                  );
                })}
              </g>
            );
          })}
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};
export const FACE_SHEET_PAGES = Math.ceil(PERF_NAMES.length / ROWS);

/* ------------------------------------------------ the moving demo ------------------------------------------------ */
const DEMO: {title: string; cast: number; perf: PerformanceInput; facing?: number}[] = [
  {title: 'doubtful → convinced', cast: 0, perf: [[-1, 'listening'], ...SEQ.doubtfulThenConvinced(1.0), [5.6, 'nod'], [7, 'flash:skepticalSquint', 0.8], [8.5, 'warmJoy']]},
  {title: 'shock → grief → hope', cast: 1, perf: [[-1, 'listening'], ...SEQ.shockToGrief(1.2), [6.2, 'swallow'], [7.2, 'dawningHope'], [8.6, 'guardedHope']]},
  {title: 'tempted → resolute', cast: 2, perf: [[-1, 'curious'], ...SEQ.temptedThenResolute(1.0), [5.4, 'wideEyedWonder'], [7.4, 'shyEmbarrassed']]},
  {title: 'Christ: authority → sorrow → zeal', cast: 3, perf: {cues: [[-1, 'holyAuthority'], [2.0, 'sorrowfulGaze'], [3.6, 'blink'], [4.6, 'pondering'], [6.4, 'holyZeal'], [8.4, 'invitation']],
    look: [[0.6, [0.4, 0]], [2.0, [0, 0.1]], [4.6, [-0.4, 0.35]], [6.2, [0.45, 0]], [8.4, [0, 0]]]}},
];
export const FaceActingDemo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: '#2A211A'}}>
      <CharacterStyleContext.Provider value={STYLE}>
        <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
          {DEMO.map((d, i) => {
            const cx = i % 2 === 0 ? 270 : 810, top = i < 2 ? 140 : 1020;
            const c = SHEET_CAST[d.cast];
            const st = performanceAt(t, fps, d.perf, {holy: c.holy, seed: i});
            const id = `dm${i}`;
            return (
              <g key={i}>
                <text x={cx} y={top - 70} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill="#FFD93B">{d.title}</text>
                <text x={cx} y={top - 28} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={24} fill="#E9DFC8">{st.perf.active}{st.perf.beat ? ` + ${st.perf.beat}` : ''}</text>
                <defs><clipPath id={id}><rect x={cx - 255} y={top} width={510} height={760} rx={20} /></clipPath></defs>
                <rect x={cx - 255} y={top} width={510} height={760} rx={20} fill="#E4D8C2" />
                <g clipPath={`url(#${id})`}>
                  <ActingPerson look={c.look} holy={c.holy} t={t} seed={i * 5 + 1} x={cx} y={top + 40 + 709 * 1.8} scale={1.8} performance={d.perf} autoPose={false} roundShoulders />
                </g>
              </g>
            );
          })}
          <text x={540} y={1880} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={26} fill="#BFB29A">t = {t.toFixed(2)} s</text>
        </svg>
      </CharacterStyleContext.Provider>
    </AbsoluteFill>
  );
};
