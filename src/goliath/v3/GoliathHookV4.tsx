/* David vs Goliath — THE NEW OPENING (2026-12-21, "hook 2"). Same voice, same words, same shots from the ledger (6.65 s) on.
   WHY: the published opening (v3) scored 100 on the hook scorecard and held about 60 % (average viewed about 105 %): a HOOK
   problem. Its frame 0 was a LABEL ("GOLIATH: 125 LB OF BRONZE") over a giant who was only standing there; nothing to wonder
   about until line 2 at 4.3 s, and the first cut (1.8 to 4.2 s) was a headless crop of the scale coat.
   NOW (docs/goliath/hook_lab.md, candidate A; opener family cold-open, device frozen-peak):
     H1 0 → 2.32   the stone is ALREADY in the air on frame 0 and stops dead a hand's width from his face (time freezes at
                   0.45 s); his eyes are on it, then come to YOU on "hundred" (1.0 s); a gold sheen runs down the bronze.
                   On screen from frame 0: HOW DID ONE STONE BEAT GOLIATH?  (the Instant Question; the voice makes the claim)
     H2 2.32 → 4.19 the SAME giant, wider: all the bronze, the stone still hanging; the proof lands on "bronze armor"
                   (5,000 SHEKELS ≈ 125 LB OF BRONZE · 1 SAMUEL 17:5, first proof 3.0 s)
     H3 4.19 → 5.40 "One stone": the stone itself, close and sharp, turning slowly; the giant soft behind it
     H4 5.40 → 6.65 "found the spot it missed": from the sling, the whole giant and the stone's path; on "missed" the stone
                   REWINDS back along its path to the sling (we go back to the start of the story; the spot is not shown)
   Goliath is not a holy figure, so the freeze, the alarm face and the eye-snap are allowed; David is not in these shots.
   Nothing here changes GoliathScenesV3.tsx, so every frame from 6.65 s on is the published picture. */
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS, FONT as THEME_FONT} from '../../theme';
import {Captions} from '../../components/Captions';
import {CAPTION_LOCK} from '../../engine/ViewerFocus';
import {type Char3, type V3} from '../../engine/Stylized3DEnvironment';
import {type Cam3, projectPoint} from '../../engine/camera/Lens';
import {Look} from '../../characters/Person';
import {Stone} from '../GoliathSets';
import {GOLIATH} from '../GoliathCast';
import {Label, Stamp} from '../../joseph/JosephScenes';
import {ARMY_FIX, DAV, Frame3D, GOL, H_GOL, P2, Rig3, T, armyChars, at3, clamp, easeIn, frameFig, lerp, lookCam, on, sineEase, smooth} from './GoliathKitV3';
import * as S from './GoliathScenesV3';
import {SHOTS_GOLIATH_V3} from './GoliathVideoV3';
import {ShotProps, GOLIATH_TOTAL, tlG} from '../goliathTimes';

export const QUESTION = ['HOW DID ONE STONE', 'BEAT GOLIATH?'];
/** the first cut: after "twenty-five" (ends 2.24 s), before "pounds" (2.40 s) — never inside a word */
export const CUT_Q = 2.32;
const CUT_H3 = T.one1 - 0.1, CUT_H4 = 5.40, CUT_B4 = T.helmet - 0.1;
const FREEZE = 0.45;            // the stone stops dead; from here only the camera, his eyes and the light move
const REWIND = T.missed + 0.22; // the published rewind time (the sound of it is already in the mix there)

type Acting = React.ComponentProps<typeof Rig3>['acting'];
type RigX = Partial<React.ComponentProps<typeof Rig3>>;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}</svg>
);
const scr = (cam: Cam3, p: V3) => { const a = projectPoint(cam, p), b = projectPoint(cam, [p[0], p[1] + 1, p[2]]); return {x: a.x, y: a.y, ppm: Math.max(0.01, a.y - b.y), depth: a.depth}; };

/* ---------------- the question on screen from frame 0 (white, the two key words yellow, ink outline; no box) ---------------- */
export const QuestionHeadline: React.FC<{lines?: string[]; keys?: string[]; top?: number; sizes?: number[]}> = ({lines = QUESTION, keys = ['ONE', 'STONE'], top = 172, sizes = [82, 108]}) => {
  const frame = useCurrentFrame();
  const settle = lerp(0.965, 1, clamp(frame / 3));
  return (
    <div style={{position: 'absolute', left: 0, top, width: 1080, textAlign: 'center', fontFamily: THEME_FONT.caption, fontWeight: 900, lineHeight: 1.08,
      transform: `scale(${settle})`, transformOrigin: '50% 0%', pointerEvents: 'none'}}>
      {lines.map((line, i) => {
        const sz = sizes[Math.min(i, sizes.length - 1)];
        return (
          <div key={i} style={{fontSize: sz, letterSpacing: 1, whiteSpace: 'nowrap'}}>
            {line.split(' ').map((w, k) => (
              <span key={k} style={{color: keys.includes(w.replace(/[^A-Z0-9]/g, '')) ? '#FFD93B' : '#FFFFFF', WebkitTextStroke: `${Math.round(sz * 0.17)}px #141110`, paintOrder: 'stroke fill',
                textShadow: `0 ${Math.round(sz * 0.08)}px 0 rgba(20,17,16,0.8), 0 12px 30px rgba(0,0,0,0.5)`, marginRight: k < line.split(' ').length - 1 ? sz * 0.26 : 0, display: 'inline-block'}}>{w}</span>
            ))}
          </div>
        );
      })}
    </div>
  );
};

/* ---------------- Goliath caught mid-moment: alarm from frame 0, eyes wide open the whole time ---------------- */
const ALARM_LOOK: Look = {...GOLIATH, face: {...GOLIATH.face!, lids: 0, eyeScale: 0.98}};
const EYE_STONE: P2 = [-0.75, -0.05];
/** his face through the opening: alarm from frame 0 (the 'fear' preset half-shut his eyes: never on a first frame), and when
 *  the stone rewinds, the look he had before it flew */
const FACE: Acting = [[-1, 'shock', 0.8], [REWIND + 0.05, 'contempt', 0.6]] as Acting;
const alarmed = (cam: Cam3, t: number, o: {extra?: (x: number, y: number, s: number) => React.ReactNode; turn?: number; lean?: number} = {}): Char3 =>
  S.goliathChar(cam, t, GOL, {turn: o.turn ?? 0.35, noFace: true, extra: o.extra,
    wrap: (n, x, y, s) => <g transform={`rotate(${(o.lean ?? 0) * 1.6} ${x} ${y}) translate(${(o.lean ?? 0) * 5 * s} 0)`}>{n}</g>,
    rigX: {look: ALARM_LOOK, aim: EYE_STONE, acting: FACE, blinks: false, breathe: false, hemAt: undefined, life: {blink: 0}} as RigX});

/** where his head is on screen for a frameFig camera (crown at [crownX, crownY], figure height F px): measured on the stills —
 *  helmet spike −0.276 F, brim +0.036 F, eyes +0.156 F, chin +0.334 F from the crown; the shaft stands 0.2 F left of the head */
type Head = {cx: number; C: number; F: number};
const head = (crownX: number, crownY: number, F: number): Head => ({cx: crownX * 1080 + 0.02 * F, C: crownY, F});
/** THE STONE, hanging in clear air to the LEFT of the spear shaft at forehead height (whole, sharp, never behind the shaft;
 *  the shaft stands 0.19 F left of his head, the stone 0.29 F):
 *  `far` px still to travel (0 = hanging), `streak` 0..1 */
const HeadStone: React.FC<{h: Head; far?: number; rot: number; streak?: number; big?: number}> = ({h, far = 0, rot, streak = 0, big = 5.2}) => {
  const k = h.F / 2450, x = h.cx - 0.29 * h.F - far, y = h.C + 0.105 * h.F + far * 0.1, s = big * k;
  return (
    <g>
      {streak > 0.02 && <path d={`M ${x - 22 * k} ${y + 2 * k} L ${x - (22 + 520 * streak) * k} ${y + (2 + 56 * streak) * k}`} stroke="#FFFFFF" strokeWidth={46 * k} strokeLinecap="round" opacity={0.42 * Math.min(1, streak * 2)} />}
      {streak > 0.02 && <path d={`M ${x - 22 * k} ${y + 2 * k} L ${x - (22 + 300 * streak) * k} ${y + (2 + 32 * streak) * k}`} stroke="#FFFFFF" strokeWidth={18 * k} strokeLinecap="round" opacity={0.85 * Math.min(1, streak * 2)} />}
      <Stone x={x} y={y} s={s} rot={rot} />
    </g>
  );
};
/** a short line of light running down ONE piece of bronze (helmet or coat; never across his face) */
const Sheen: React.FC<{id: string; x: number; y: number; s: number; k: number; top: number; bot: number; half?: number}> = ({id, x, y, s, k, top, bot, half = 175}) => {
  if (k <= 0 || k >= 1) return null;
  const sy = y + lerp(top, bot, k) * s, cx = x - 14 * s;
  return (
    <g opacity={Math.sin(Math.PI * k)}>
      <defs><linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#FFF0A0" stopOpacity={0} /><stop offset="0.3" stopColor="#FFF0A0" stopOpacity={1} />
        <stop offset="0.7" stopColor="#FFF0A0" stopOpacity={1} /><stop offset="1" stopColor="#FFF0A0" stopOpacity={0} /></linearGradient></defs>
      <rect x={cx - half * s} y={sy - 12} width={2 * half * s} height={24} fill={`url(#${id})`} opacity={0.4} style={{filter: 'blur(6px)'}} />
      <rect x={cx - half * s} y={sy - 2.5} width={2 * half * s} height={5} fill={`url(#${id})`} />
    </g>
  );
};
/** time has all but stopped: a faint cool veil (brightness only), eased in */
const FreezeVeil: React.FC<{k: number}> = ({k}) => (k > 0.01 ? <AbsoluteFill style={{background: '#0A1420', opacity: 0.1 * k}} /> : null);
/** the world's own clock (the army, the trees): real time until the stone stops, then a crawl */
const slow = (t: number) => Math.min(t, FREEZE) + Math.max(0, t - FREEZE) * 0.12;
const stoneRot = (t: number) => -8 - Math.max(0, t - FREEZE) * 4.2;

/* ============================== H1 (0 → 2.32): the stone, already in the air, stops in front of his face ============================== */
const h1 = (t: number) => { const k = sineEase(t / CUT_Q); return {yaw: lerp(-22, -30, k), F: lerp(2000, 2200, k), C: lerp(606, 580, k), X: lerp(0.725, 0.705, k)}; };
export const h1Cam = (t: number): Cam3 => { const f = h1(t); return frameFig(GOL, H_GOL, f.yaw, 2.2, 65, f.F, f.C, f.X); };
export const H1: React.FC<ShotProps> = ({t}) => {
  const f = h1(t), cam = h1Cam(t), h = head(f.X, f.C, f.F);
  const a = Math.exp(-(t + 0.05) / 0.105);                          // it is WHOLE inside the frame on frame 0 and stops by 0.45 s
  const creep = Math.max(0, t - FREEZE) * 6;                        // …and still creeps: time is nearly, not fully, stopped
  const flinch = smooth((t - 0.2) / 0.3);                           // he pulls his head back from it
  const helm = clamp((t - 1.05) / 0.55), coat = clamp((t - 1.5) / 0.75);
  return (
    <Frame3D cam={cam} t={slow(t)} seed="v4h1" particles={null} focus={{back: 2.2, chars: (_d, id) => (id === 'goliath' ? 0 : 3)}}
      chars={[alarmed(cam, t, {lean: flinch, extra: (x, y, s) => <g><Sheen id="v4h1a" x={x} y={y} s={s} k={helm} top={-800} bot={-655} /><Sheen id="v4h1b" x={x} y={y} s={s} k={coat} top={-440} bot={-250} half={210} /></g>}),
        ...armyChars(cam, slow(t), {israel: false})]}>
      <FreezeVeil k={smooth((t - FREEZE) / 0.13)} />
      <Svg>
        <HeadStone h={h} far={150 * a - creep} rot={stoneRot(t) + 700 * a} streak={Math.min(1, a * 3)} />
        {/* the other side of the clash, counted up while he says it: one stone (above) against this much bronze (beside it) */}
        <Label x={52} y={1190} text={`${Math.round(125 * clamp((t - 1.12) / 1.0))} LB`} size={104} color="#FFD93B" t={t} at={1.1} anchor="start" />
        <Label x={56} y={1262} text="OF BRONZE" size={50} color="#FFFFFF" t={t} at={1.76} anchor="start" />
      </Svg>
    </Frame3D>
  );
};

/* ============================== H2 (2.32 → 4.19): the same giant, all of the bronze; the proof on "bronze armor" ============================== */
export const H2: React.FC<ShotProps> = ({t}) => {
  const k = sineEase((t - CUT_Q) / (CUT_H3 - CUT_Q));
  const F = lerp(1340, 1420, k), C = lerp(432, 418, k), X = lerp(0.715, 0.695, k);
  const cam = frameFig(GOL, H_GOL, lerp(-34, -24, k), 1.5, 50, F, C, X);
  const coat = clamp((t - (CUT_Q + 0.12)) / 0.95);
  return (
    <Frame3D cam={cam} t={slow(t)} seed="v4h2" particles={null} focus={{back: 2.6, chars: (_d, id) => (id === 'goliath' ? 0 : 2.5)}}
      chars={[alarmed(cam, t, {lean: 1, extra: (x, y, s) => <Sheen id="v4h2s" x={x} y={y} s={s} k={coat} top={-455} bot={-170} half={215} />}), ...armyChars(cam, slow(t), {israel: false})]}>
      <FreezeVeil k={1} />
      <Svg>
        <HeadStone h={head(X, C, F)} far={-(t - FREEZE) * 6} rot={stoneRot(t)} />
        {/* kept left of x 918: the right 15 % below mid-height is under YouTube's buttons */}
        <Label x={520} y={1000} text="5,000 SHEKELS" size={90} color="#FFD93B" t={t} at={T.bronze1 - 0.05} />
        <Label x={520} y={1100} text="≈ 125 LB" size={76} color="#FFFFFF" t={t} at={T.bronze1 + 0.2} />
        <Stamp text="1 SAMUEL 17:5" t={t} at={T.armor1} y={300} />
      </Svg>
    </Frame3D>
  );
};

/* ============================== H3 (4.19 → 5.40): "One stone" — the stone itself, sharp; the giant's eye soft behind it ============================== */
export const H3: React.FC<ShotProps> = ({t}) => {
  const k = sineEase((t - CUT_H3) / (CUT_H4 - CUT_H3));
  const cam = frameFig(GOL, H_GOL, lerp(-40, -34, k), 1.9, 100, lerp(2500, 2650, k), lerp(250, 232, k), lerp(0.95, 0.93, k));   // his chin ends at 58 %: above the caption band
  const sx = lerp(365, 395, k), sy = lerp(690, 672, k);   // more than half a stone of clear hill between it and the spear shaft
  return (
    <Frame3D cam={cam} t={slow(t)} seed="v4h3" particles={null} focus={{back: 5, chars: () => 4}} chars={[alarmed(cam, t, {lean: 1})]}>
      <FreezeVeil k={1} />
      <Svg>
        <defs><radialGradient id="v4h3g"><stop offset="0" stopColor="#FFF3C8" stopOpacity={0.5} /><stop offset="1" stopColor="#FFF3C8" stopOpacity={0} /></radialGradient></defs>
        {/* the stone is the subject: whole, big, at 36 % of the height, level with his eyes; a soft light behind it (kept off his face) parts it from the hill */}
        <circle cx={sx} cy={sy} r={235} fill="url(#v4h3g)" />
        <Stone x={sx} y={sy} s={lerp(8.2, 9.2, k)} rot={stoneRot(t) - (t - CUT_H3) * 22} />
      </Svg>
    </Frame3D>
  );
};

/* ============================== H4 (5.40 → 6.65): side on — the whole giant, the stone's path; it rewinds on "missed" ============================== */
const stoneFrom: V3 = at3(DAV.X + 0.15, DAV.Z - 0.15, 1.36);
export const H4: React.FC<ShotProps> = ({t}) => {
  const k = sineEase((t - CUT_H4) / (CUT_B4 - CUT_H4));
  // from the near side of the valley, so the stone's flight (Israel → Philistines) runs left → right across the picture.
  // WIDE on purpose: the next shot (the published B4) is a 4.9 m frame of the same giant from almost the same side; at a
  // like size the cut read as a jump (qa_motion: camera jump at 6.67 s). Here he is two thirds of that size and the whole
  // man, feet to helmet spike, stands above YouTube's bottom zone and left of its buttons.
  const cam = frameFig(GOL, H_GOL, lerp(-40, -35, k), 1.3, 35, lerp(770, 810, k), lerp(700, 690, k), lerp(0.665, 0.655, k));
  const to = on(GOL, H_GOL * 0.9);
  const at = (v: number): V3 => [lerp(stoneFrom[0], to[0], v), lerp(stoneFrom[1], to[1], v) + Math.sin(v * Math.PI) * 0.5, lerp(stoneFrom[2], to[2], v)];
  const HANG = 0.84;                                               // a stone's width of clear sky between it and the spear shaft
  const back = t > REWIND ? easeIn(clamp((t - REWIND) / 0.3)) : 0;
  const v = HANG - back * 0.42;                                     // back along its own path, out of the left edge
  const tw = slow(Math.min(t, REWIND)) + Math.max(0, t - REWIND);
  const p = scr(cam, at(v));
  const sz = Math.max(2.5, (0.11 * p.ppm) / 32);                    // drawn larger than life so it reads on a phone in the wide shot
  const tail = scr(cam, at(Math.min(HANG, v + 0.06)));
  const pts = Array.from({length: 25}, (_x, i) => scr(cam, at(0.5 + (v - 0.5) * (i / 24)))).filter((q) => q.depth > 0.4);
  return (
    <Frame3D cam={cam} t={tw} seed="v4h4" particles={null} chars={[alarmed(cam, t, {lean: 1 - smooth((t - REWIND) / 0.2), turn: 0.3}), ...armyChars(cam, tw, {israel: false})]}>
      <FreezeVeil k={1 - smooth((t - REWIND) / 0.15)} />
      <Svg>
        {pts.length > 2 && <path d={'M ' + pts.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L ')} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.6 * (1 - back)} />}
        {back > 0 && back < 1 && <path d={`M ${p.x} ${p.y} L ${tail.x} ${tail.y}`} stroke="#FFFFFF" strokeWidth={Math.max(8, 18 * sz)} strokeLinecap="round" opacity={0.5} />}
        <Stone x={p.x} y={p.y} s={sz} rot={stoneRot(t) - back * 900} />
      </Svg>
    </Frame3D>
  );
};

/* ============================== the composition: the new opening + the published shots from the ledger on ============================== */
type Shot = {s: number; C: React.FC<ShotProps>; name: string};
export const SHOTS_GOLIATH_V4: Shot[] = [
  {s: 0, C: H1, name: 'H1 hook: the stone stops a hand from his face — HOW DID ONE STONE BEAT GOLIATH?'},
  {s: CUT_Q, C: H2, name: 'H2 the same giant, all the bronze — 5,000 SHEKELS ≈ 125 LB · 1 SAMUEL 17:5'},
  {s: CUT_H3, C: H3, name: 'H3 "One stone": the stone itself'},
  {s: CUT_H4, C: H4, name: 'H4 from the sling: the path; it rewinds on "missed"'},
  // the published shots from B4 on, with the owner's review fixes (2026-12-21) swapped in and the lead-up to the cast cut in
  ...SHOTS_GOLIATH_V3.filter((s) => s.s >= CUT_B4 - 1e-6).flatMap((sh): Shot[] => {
    if (sh.C === S.B6) return [{...sh, C: S.B6x}];
    if (sh.C === S.B7) return [{...sh, C: S.B7x}];
    if (sh.C === S.B8) return [{...sh, C: S.B8x}];
    if (sh.C === S.B9) return [{...sh, C: S.B9x}];
    if (sh.C === S.B16a) return [{...sh, C: S.B16ax}, {s: S.CUT_B16C, C: S.B16c, name: 'B16c David: the sling turning, his eyes on the giant'}];
    if (sh.C === S.B16b) return [sh, {s: S.CUT_B16D, C: S.B16d, name: 'B16d the cast: the stone leaves on "stone"'}];
    if (sh.C === S.B17) return [{...sh, s: S.CUT_B17X}];
    return [sh];
  }),
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['forehead.', 'Lord\'s."'], emphasisAt: [T.foreheadW, T.lords],
  keep: ['bronze armor.', 'One stone', 'iron spear tip,', 'forty days,', 'Nobody went.', 'young shepherd', 'took it off.', 'five smooth stones.', 'no stick.', 'a hair', 'not miss.', 'his forehead.', 'sank in.', 'on his face.', 'thanked the sling.'],
  hide: [['"Am', 'sticks?"'], ["Israel's", 'miss.'], ['"The battle', 'Lord\'s."']] as [string, string][],
  hideTrim: true,
};
const Body: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_GOLIATH_V4.length; i++) if (t >= SHOTS_GOLIATH_V4[i].s - 1e-6) idx = i;
  const Cur = SHOTS_GOLIATH_V4[idx].C;
  ARMY_FIX.tents = true;   // the re-cut hides soldiers that a tent covers (the published comp leaves the switch off)
  React.useEffect(() => () => { ARMY_FIX.tents = false; }, []);   // and off again when this comp leaves (Studio keeps one page for every comp)
  return <Cur t={t} T={T} />;
};
export const goliathV4Duration = Math.round(GOLIATH_TOTAL * FPS);
export const GoliathVideoV4: React.FC<{hideCaptions?: boolean; noVoice?: boolean}> = ({hideCaptions, noVoice}) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Body />
      {!hideCaptions && (t < CUT_Q
        ? <QuestionHeadline />
        : <Captions tl={tlG} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
      {!noVoice && <Audio src={staticFile('goliath/voice.mp3')} />}
    </AbsoluteFill>
  );
};

/* ============================== HOOK LAB: five first frames drawn with the real cast (docs/goliath/hook_lab.json) ============================== */
const Zones: React.FC = () => (
  <Svg>
    <rect x={0} y={0} width={1080} height={154} fill="#FF2D2D" opacity={0.22} />
    <rect x={0} y={1498} width={1080} height={422} fill="#FF2D2D" opacity={0.22} />
    <rect x={918} y={960} width={162} height={538} fill="#FF2D2D" opacity={0.22} />
  </Svg>
);
export const GoliathHookLab: React.FC<{cand?: 'A' | 'B' | 'C' | 'D' | 'E' | 'Z'; zones?: boolean}> = ({cand = 'A', zones}) => {
  const t = useCurrentFrame() / FPS;
  return (
  <AbsoluteFill style={{background: '#000'}}>
    {cand === 'A' && <><H1 t={t} T={T} /><QuestionHeadline /></>}
    {cand === 'B' && <><S.B3a t={4.42} T={T} /><QuestionHeadline lines={['ONE STONE.', 'WHERE DO YOU AIM?']} keys={['ONE', 'STONE']} sizes={[104, 84]} /></>}
    {cand === 'C' && <><S.B2 t={2.6} T={T} /><QuestionHeadline lines={['125 LB OF BRONZE.', 'ONE STONE.']} keys={['ONE', 'STONE']} sizes={[84, 108]} /></>}
    {cand === 'D' && <><S.B18 t={43.45} T={T} /><QuestionHeadline lines={['HOW DID ONE STONE', 'DO THIS?']} sizes={[82, 108]} /></>}
    {cand === 'E' && <><S.B8 t={T.king + 1.75} T={T} /><QuestionHeadline lines={['WHY DID DAVID', 'REFUSE ARMOR?']} keys={['REFUSE', 'ARMOR']} sizes={[96, 100]} /></>}
    {cand === 'Z' && <><S.B1Picture t={0} /><QuestionHeadline lines={['GOLIATH:', '125 LB OF BRONZE']} keys={['125', 'LB']} top={240} sizes={[112, 84]} /></>}
    {zones && <Zones />}
  </AbsoluteFill>
  );
};
/** the new opening with YouTube's cover zones drawn on (QA stills only) */
export const GoliathV4Zones: React.FC = () => <AbsoluteFill><GoliathVideoV4 noVoice /><Zones /></AbsoluteFill>;
