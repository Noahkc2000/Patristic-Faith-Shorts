/* =====================================================================================================================
   FaceConversationTest — QA composition for FACES, ROUND TWO (Ultra T11, 2026-12-19). 1080×1920, 30 fps, 300 frames.
   page 0 = a 10-second conversation, two people (one call: face/Conversation.ts). He speaks, she listens and UNDERSTANDS
            (beat `dawningRealization`); then she answers with hard news and he HOLDS BACK grief (beat `griefHeldBack`).
            Watch: the listener nods in the speaker's pauses, eyes on the speaker; the new speaker looks away first and
            breathes in; mouths move only on their own words; nobody is ever frozen. The strip underneath shows who has the
            floor, every blink, every nod, when the eyes are on the other person, and the two beats.
   page 1, 2 = the STORY BEATS (face/FaceBeats.ts), 7 per page, each as six moments around the second it lands.
   page 3 = ageing lines by age, teeth per person, the muscle lines on a turned head, tears / flush / sweat over time.
   page 4 = a HOLY listener: Christ listens to the same man (reverence guard on every beat; fewer, slower nods).
   Stills:  GL=angle node tools/stills_multi.mjs out/ultra/t11 1 'FaceConversationTest:120:{"page":0}' 'FaceConversationTest:0:{"page":1}'
   ===================================================================================================================== */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {Look} from '../../characters/Person';
import {CHRIST} from '../../characters/cast';
import {PETER_GOSPEL, GALILEAN_WOMAN, PILATE, FISHERMAN, SCRIBE} from '../../lore/loreCast';
import {LampstandStyle, LampRig, lampLook} from '../Lampstand';
import {conversation, ConversationResult} from './Conversation';
import {FACE_BEATS, withBeats} from './FaceBeats';
import {makeFaceLife, FaceLifePlan} from './FaceLife';
import type {AURecipe} from './AUFace';
import type {Word, MouthCue} from './faceMath';
import wordsAll from '../../data/joseph_words.json';
import mouthAll from '../../data/joseph_mouth.json';

const INK = '#1B1611', FONT = 'Montserrat, Arial, sans-serif', DUR = 10;
const W = wordsAll as Word[], M = (mouthAll as {mouthCues: MouthCue[]}).mouthCues;
/* the test borrows ten seconds of narration and hands the first sentence to him and the second to her */
const HIS = W.filter((w) => w.start < 5.6), HERS = W.filter((w) => w.start >= 5.6 && w.start < 9.0);
const T_ANYWHERE = HIS.find((w) => /anywhere/i.test(w.word))!.start, T_HIM = HERS.find((w) => /him/i.test(w.word))!.start;

const MAN = lampLook({...PETER_GOSPEL, face: {...(PETER_GOSPEL.face ?? {}), age: 38}});
const WOMAN = lampLook({...GALILEAN_WOMAN, face: {...(GALILEAN_WOMAN.face ?? {}), age: 27}});
const JESUS = lampLook(CHRIST);

const TALK: ConversationResult = conversation(
  [
    {id: 'he', facing: 1, base: 'concern', baseK: 0.45, attitude: 'grief', feel: [[0.1, 'concern', 0.55]], beats: [['griefHeldBack', T_HIM + 0.1]]},
    {id: 'she', facing: -1, base: 'curious', baseK: 0.6, attitude: 'agree', feel: [[5.7, 'concern', 0.8], [T_HIM - 0.5, 'sadness', 0.7]], beats: [['dawningRealization', T_ANYWHERE + 0.25]]},
  ],
  [{who: 'he', words: HIS, cues: M, stress: ['never', 'anywhere']}, {who: 'she', words: HERS, cues: M, stress: ['pregnant', 'him']}],
  {until: DUR});
const HOLY: ConversationResult = conversation(
  [
    {id: 'he', facing: 1, base: 'concern', baseK: 0.5, feel: [[5.8, 'sadness', 0.7]]},
    {id: 'lord', facing: -1, holy: true, beats: [['compassionMoved', T_HIM]]},
  ],
  [{who: 'he', words: W.filter((w) => w.start < 9), cues: M, stress: ['never', 'pregnant']}],
  {until: DUR});

/* ------------------------------------------------ page 0 / 4: the conversation ------------------------------------------------ */
const hx = (t: number) => 70 + (t / DUR) * 940;
const Strip: React.FC<{C: ConversationResult; ids: [string, string]; names: [string, string]; t: number; top: number}> = ({C, ids, names, t, top}) => {
  const rows: React.ReactNode[] = [];
  ids.forEach((id, i) => {
    const y0 = top + 40 + i * 190, fl = C[id], plan = C.$plans[id];
    const col = i === 0 ? '#2E5E8C' : '#9A4A34';
    rows.push(<text key={`n${id}`} x={70} y={y0 - 8} fontFamily={FONT} fontWeight={800} fontSize={22} fill={col}>{names[i]}</text>);
    // speaking
    C.$turns.filter((x) => x.who === id).forEach((x, k) => rows.push(<rect key={`sp${id}${k}`} x={hx(x.start)} y={y0} width={hx(x.end) - hx(x.start)} height={22} rx={5} fill={col} opacity={0.85} />));
    rows.push(<text key={`l1${id}`} x={62} y={y0 + 17} textAnchor="end" fontFamily={FONT} fontSize={14} fontWeight={700} fill={INK}>talks</text>);
    // eyes on the other person (sampled)
    const N = 200, tg = (plan.gaze?.targets?.them as [number, number]) ?? [0.5, 0];
    for (let k = 0; k < N; k++) {
      const tt = (k / N) * DUR, g = fl.tracks.gaze?.at(tt);
      if (g && Math.hypot(g.gaze[0] - tg[0], g.gaze[1] - tg[1]) < 0.12) rows.push(<rect key={`g${id}${k}`} x={hx(tt)} y={y0 + 34} width={940 / N + 0.6} height={16} fill="#3E8A52" />);
    }
    rows.push(<text key={`l2${id}`} x={62} y={y0 + 47} textAnchor="end" fontFamily={FONT} fontSize={14} fontWeight={700} fill={INK}>eyes on</text>);
    // blinks
    (fl.tracks.blink?.events ?? []).filter((e) => e.t >= 0 && e.t < DUR).forEach((e, k) => rows.push(<rect key={`b${id}${k}`} x={hx(e.t) - 1.5} y={y0 + 62} width={3 + 2} height={16} fill={INK} />));
    rows.push(<text key={`l3${id}`} x={62} y={y0 + 75} textAnchor="end" fontFamily={FONT} fontSize={14} fontWeight={700} fill={INK}>blinks</text>);
    // nods and other head moves
    (plan.head ?? []).filter((h) => h[0] >= 0 && h[0] < DUR).forEach((h, k) => rows.push(
      h[1] === 'nod' || h[1] === 'nods'
        ? <path key={`h${id}${k}`} d={`M ${hx(h[0])} ${y0 + 90} l 7 14 l 7 -14`} fill="none" stroke="#B2701C" strokeWidth={3.5} strokeLinecap="round" />
        : <text key={`h${id}${k}`} x={hx(h[0])} y={y0 + 104} fontFamily={FONT} fontSize={13} fontWeight={700} fill="#7A4E12">{h[1]}</text>));
    rows.push(<text key={`l4${id}`} x={62} y={y0 + 103} textAnchor="end" fontFamily={FONT} fontSize={14} fontWeight={700} fill={INK}>head</text>);
    // beats
    C.$beats[id].forEach((b, k) => rows.push(<g key={`bt${id}${k}`}>
      <rect x={hx(Math.max(0, b.from))} y={y0 + 116} width={hx(Math.min(DUR, b.to)) - hx(Math.max(0, b.from))} height={24} rx={6} fill="#E0BE4A" opacity={0.7} />
      <line x1={hx(b.land)} x2={hx(b.land)} y1={y0 + 112} y2={y0 + 144} stroke="#9E2B22" strokeWidth={3} />
      <text x={hx(Math.max(0, b.from)) + 6} y={y0 + 134} fontFamily={FONT} fontSize={15} fontWeight={800} fill={INK}>{b.name}</text></g>));
    rows.push(<text key={`l5${id}`} x={62} y={y0 + 133} textAnchor="end" fontFamily={FONT} fontSize={14} fontWeight={700} fill={INK}>beat</text>);
  });
  const word = W.find((w) => w.start <= t && w.end >= t)?.word ?? '';
  return (
    <g>
      <rect x={10} y={top} width={1060} height={450} rx={16} fill="#F6EFDD" stroke={INK} strokeWidth={2} />
      {rows}
      {[0, 2, 4, 6, 8, 10].map((s) => <text key={s} x={hx(s)} y={top + 420} textAnchor="middle" fontFamily={FONT} fontSize={15} fontWeight={700} fill={INK}>{s} s</text>)}
      <line x1={hx(t)} x2={hx(t)} y1={top + 14} y2={top + 400} stroke="#9E2B22" strokeWidth={2.5} />
      <text x={540} y={top + 442} textAnchor="middle" fontFamily={FONT} fontSize={20} fontWeight={800} fill={INK}>{t.toFixed(2)} s · {word}</text>
    </g>
  );
};

const Talk: React.FC<{holy?: boolean}> = ({holy}) => {
  const t = useCurrentFrame() / 30;
  const C = holy ? HOLY : TALK, right = holy ? 'lord' : 'she';
  const SC = 1.42, FY = 1215;
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        <text x={540} y={52} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={30} fill={INK}>{holy ? 'A HOLY LISTENER · reverence guard on' : 'TWO PEOPLE TALKING · one call builds both faces'}</text>
        <clipPath id="fcp"><rect x={20} y={80} width={1040} height={940} rx={22} /></clipPath>
        <rect x={20} y={80} width={1040} height={940} rx={22} fill="#D9C9A8" />
        <g clipPath="url(#fcp)">
          <rect x={20} y={80} width={1040} height={940} fill="#CDBB98" />
          <rect x={20} y={700} width={1040} height={320} fill="#B9A682" />
          <LampstandStyle close>
            <LampRig look={MAN} t={t} seed={3} x={300} y={FY} scale={SC} turn={0.42} fl={C.he} />
            <LampRig look={holy ? JESUS : WOMAN} holy={holy} t={t} seed={8} x={780} y={FY} scale={SC} flip turn={0.42} fl={C[right]} />
          </LampstandStyle>
        </g>
        <Strip C={C} ids={['he', right]} names={[holy ? 'THE MAN (speaks)' : 'HE (speaks first)', holy ? 'CHRIST (listens)' : 'SHE (listens, then answers)']} t={t} top={1050} />
        <text x={540} y={1548} textAnchor="middle" fontFamily={FONT} fontSize={19} fontWeight={700} fill={INK}>bar = talking · green = eyes on the other · black = blink · V = nod · gold = story beat</text>
        {!holy && <>
          <text x={540} y={1600} textAnchor="middle" fontFamily={FONT} fontSize={21} fontWeight={800} fill={INK}>THE SAME SHOT AT PHONE SIZE</text>
          <g transform="translate(366 1620) scale(0.3)">
            <clipPath id="fcp2"><rect x={20} y={80} width={1040} height={940} rx={22} /></clipPath>
            <g clipPath="url(#fcp2)">
              <rect x={20} y={80} width={1040} height={940} fill="#CDBB98" /><rect x={20} y={700} width={1040} height={320} fill="#B9A682" />
              <LampstandStyle close>
                <LampRig look={MAN} t={t} seed={3} x={300} y={FY} scale={SC} turn={0.42} fl={C.he} />
                <LampRig look={WOMAN} t={t} seed={8} x={780} y={FY} scale={SC} flip turn={0.42} fl={C.she} />
              </LampstandStyle>
            </g>
          </g>
        </>}
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ pages 1–2: the story beats ------------------------------------------------ */
const LAND = 3;
const CAST: {look: Look; holy?: boolean}[] = [{look: MAN}, {look: WOMAN}, {look: lampLook(FISHERMAN)}, {look: lampLook(PILATE)}, {look: lampLook(SCRIBE)}, {look: MAN}, {look: WOMAN}];
const basePlan = (seed: string, holy = false): FaceLifePlan => ({
  facing: 1, holy, chest: true,
  gaze: {seed, targets: {them: [0.45, 0]}, segments: [[-1, 'attend', {target: 'them'}]], until: 8},
  blink: {seed, modes: [[-1, 'rest']], until: 8, rateScale: 0.01},
  breath: {seed, modes: [[-1, 'calm']], until: 8},
  au: {seed, until: 8, cues: [[-1, 'neutral']]},
});
const BEAT_NAMES = Object.keys(FACE_BEATS);
const BEAT_LIVES = Object.fromEntries(BEAT_NAMES.map((n) => [n, makeFaceLife(withBeats(basePlan(n), [[n, LAND]], {target: 'them'}))]));
const momentsOf = (n: string) => { const d = FACE_BEATS[n]; return [-d.lead * 0.62, -d.lead * 0.3, -0.1, 0.25, 0.75, d.settle]; };

const Beats: React.FC<{page: number}> = ({page}) => {
  const names = BEAT_NAMES.slice(page * 7, page * 7 + 7);
  const RH = 258, SC = 0.56;
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        <text x={540} y={44} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill={INK}>STORY BEATS · six moments around the second it lands ({page + 1}/2)</text>
        {names.map((n, r) => {
          const top = 62 + r * RH, d = FACE_BEATS[n], c = CAST[(r + page * 3) % CAST.length], life = BEAT_LIVES[n];
          return (
            <g key={n}>
              <text x={16} y={top + 22} fontFamily={FONT} fontWeight={800} fontSize={21} fill="#9E2B22">{n}</text>
              <text x={16 + n.length * 13.4 + 14} y={top + 22} fontFamily={FONT} fontWeight={600} fontSize={14.5} fill={INK}>{d.what.length > 112 ? d.what.slice(0, 110) + '…' : d.what}</text>
              {momentsOf(n).map((dt, k) => {
                const cx = 98 + k * 177, fy = top + 30 + 196 + 545 * SC - 96, tt = LAND + dt;
                const id = `bc${page}${r}${k}`;
                return (
                  <g key={k}>
                    <clipPath id={id}><rect x={cx - 86} y={top + 30} width={172} height={196} rx={10} /></clipPath>
                    <rect x={cx - 86} y={top + 30} width={172} height={196} rx={10} fill={dt >= -0.11 && dt < 0.3 ? '#F3E2A8' : '#E0D3B5'} />
                    <g clipPath={`url(#${id})`}>
                      <LampstandStyle close><LampRig look={c.look} t={tt} seed={r + 2} x={cx - 8} y={fy} scale={SC} turn={0.3} fl={life} weight={false} rim={false} shadow={false} /></LampstandStyle>
                    </g>
                    <text x={cx} y={top + 244} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={14} fill={INK}>{dt >= 0 ? '+' : '−'}{Math.abs(dt).toFixed(2)} s</text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------ page 3: ages, teeth, lines on a turned head, tears / flush / sweat ------------------------------------------------ */
const still = (seed: string, cue: string | AURecipe, k = 1, holy = false) => makeFaceLife({...basePlan(seed, holy), au: {seed, until: 8, cues: [[-1, 'neutral'], [1, cue, k]]}});
const NEUTRAL_LIFE = makeFaceLife(basePlan('n0'));
const LAUGH = still('laugh', {12: 0.9, 6: 0.7, 25: 0.7, 26: 0.55});
const GRIEF = still('gr', 'grief'), SURPRISE = still('su', 'surprise'), SHAME = still('sh', 'shame'), FEAR = still('fe', 'fear');
const withFace = (l: Look, f: NonNullable<Look['face']>): Look => ({...l, face: {...(l.face ?? {}), ...f}});

const Details: React.FC = () => {
  const SC = 0.6;
  const cell = (key: string, cx: number, top: number, look: Look, life: ReturnType<typeof makeFaceLife>, tt: number, label: string, extra: Record<string, unknown> = {}) => (
    <g key={key}>
      <clipPath id={`dc${key}`}><rect x={cx - 100} y={top} width={200} height={216} rx={10} /></clipPath>
      <rect x={cx - 100} y={top} width={200} height={216} rx={10} fill="#E0D3B5" />
      <g clipPath={`url(#dc${key})`}>
        <LampstandStyle close><LampRig look={look} t={tt} seed={4} x={cx} y={top + 216 + 545 * SC - 104} scale={SC} fl={life} weight={false} rim={false} shadow={false} {...extra} /></LampstandStyle>
      </g>
      <text x={cx} y={top + 236} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={15} fill={INK}>{label}</text>
    </g>
  );
  const X = [112, 326, 540, 754, 968];
  const head = (y: number, s: string) => <text x={16} y={y} fontFamily={FONT} fontWeight={800} fontSize={21} fill="#9E2B22">{s}</text>;
  const PIL = lampLook(PILATE), FISH = lampLook(FISHERMAN);
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        <text x={540} y={40} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill={INK}>FACES, ROUND TWO · the details</text>
        {head(72, 'AGE LINES come in by age (face.age) — the same man, the same woman')}
        {[25, 40, 55, 70, 85].map((a, i) => cell(`a${i}`, X[i], 82, withFace(MAN, {age: a}), NEUTRAL_LIFE, 2, `${a} years`))}
        {[25, 40, 55, 70, 85].map((a, i) => cell(`b${i}`, X[i], 332, withFace(WOMAN, {age: a}), NEUTRAL_LIFE, 2, `${a} years`))}
        {head(600, 'TEETH per person (face.teeth) — the same laugh')}
        {cell('t0', X[0], 610, PIL, LAUGH, 3, 'default')}
        {cell('t1', X[1], 610, withFace(FISH, {teeth: {shade: '#E3D5B4'}}), LAUGH, 3, 'worn, darker')}
        {cell('t2', X[2], 610, withFace(PIL, {teeth: {gaps: [0.28]}}), LAUGH, 3, 'one missing')}
        {cell('t3', X[3], 610, withFace(FISH, {teeth: {shade: '#DCCBA4', gaps: [-0.3, 0.22]}}), LAUGH, 3, 'old labourer')}
        {cell('t4', X[4], 610, WOMAN, LAUGH, 3, 'default')}
        {head(878, 'MUSCLE LINES on a turned head — grief (top) and surprise: front · 3/4 · 35° · 60° · 90°')}
        {[{}, {turn: 0.5}, {yaw: 35}, {yaw: 60}, {yaw: 90}].map((e, i) => cell(`g${i}`, X[i], 888, PIL, GRIEF, 3, ['front', '3/4 turn', 'yaw 35°', 'yaw 60°', 'yaw 90°'][i], e))}
        {[{}, {turn: 0.5}, {yaw: 35}, {yaw: 60}, {yaw: 90}].map((e, i) => cell(`s${i}`, X[i], 1138, MAN, SURPRISE, 3, ['front', '3/4 turn', 'yaw 35°', 'yaw 60°', 'yaw 90°'][i], e))}
        {head(1406, 'TEARS, FLUSH, SWEAT come and go on the face\'s own clock')}
        {cell('x0', X[0], 1416, WOMAN, GRIEF, 1.3, 'grief +0.3 s')}
        {cell('x1', X[1], 1416, WOMAN, GRIEF, 2.0, '+1.0 s: eyes fill')}
        {cell('x2', X[2], 1416, WOMAN, GRIEF, 3.5, '+2.5 s: a tear')}
        {cell('x3', X[3], 1416, PIL, SHAME, 4, 'shame: flush')}
        {cell('x4', X[4], 1416, FISH, FEAR, 4, 'fear: sweat')}
        {head(1686, 'A HOLY FACE: every beat passes the reverence guard')}
        {cell('h0', X[0], 1696, JESUS, makeFaceLife(withBeats(basePlan('h0', true), [['griefHeldBack', LAND]])), LAND + 0.9, 'grief held', {holy: true})}
        {cell('h1', X[1], 1696, JESUS, makeFaceLife(withBeats(basePlan('h1', true), [['shame', LAND]])), LAND + 0.9, '"shame" → guarded', {holy: true})}
        {cell('h2', X[2], 1696, JESUS, makeFaceLife(withBeats(basePlan('h2', true), [['compassionMoved', LAND]])), LAND + 0.6, 'compassion', {holy: true})}
        {cell('h3', X[3], 1696, JESUS, makeFaceLife(withBeats(basePlan('h3', true), [['betrayalFelt', LAND]])), LAND + 0.5, 'betrayal felt', {holy: true})}
        {cell('h4', X[4], 1696, JESUS, makeFaceLife(withBeats(basePlan('h4', true), [['resolveHardens', LAND]])), LAND + 0.6, 'sets His face', {holy: true})}
      </svg>
    </AbsoluteFill>
  );
};

export const FaceConversationTest: React.FC<{page?: number}> = ({page = 0}) =>
  page === 1 ? <Beats page={0} /> : page === 2 ? <Beats page={1} /> : page === 3 ? <Details /> : page === 4 ? <Talk holy /> : <Talk />;
