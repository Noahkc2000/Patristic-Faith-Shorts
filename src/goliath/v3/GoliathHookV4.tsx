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
import * as THREE from 'three';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {FPS, FONT as THEME_FONT} from '../../theme';
import {Captions} from '../../components/Captions';
import {CAPTION_LOCK} from '../../engine/ViewerFocus';
import {type Char3, type V3} from '../../engine/Stylized3DEnvironment';
import {type Cam3, projectPoint} from '../../engine/camera/Lens';
import {Look} from '../../characters/Person';
import {Stone} from '../GoliathSets';
import {GOLIATH} from '../GoliathCast';
import {GOLD_L, Label} from '../../joseph/JosephScenes';
import {ARMY_FIX, RecutLook, GOL_TRUE, DAV, Frame3D, GOL, H_GOL, P2, Rig3, T, armyChars, at3, clamp, easeIn, frameFig, lerp, lookCam, on, sineEase, smooth} from './GoliathKitV3';
import * as S from './GoliathScenesV3';
import {SHOTS_GOLIATH_V3} from './GoliathVideoV3';
import {ShotProps, GOLIATH_TOTAL, tlR, TR} from '../goliathTimes';

export const QUESTION = ['HOW DID ONE STONE', 'BEAT GOLIATH?'];
/** the first cut: after "twenty-five" (ends 2.24 s), before "pounds" (2.40 s) — never inside a word */
export const CUT_Q = 2.32;
const CUT_H3 = T.one1 - 0.1, CUT_H4 = 5.40, CUT_B4 = T.helmet - 0.1;
const FREEZE = 0.40;            // the stone stops dead; from here only the camera, his face, the light and a slow creep move
const REWIND = T.missed + 0.22; // the published rewind time (the sound of it is already in the mix there)

type Acting = React.ComponentProps<typeof Rig3>['acting'];
type RigX = Partial<React.ComponentProps<typeof Rig3>>;
const Svg: React.FC<{children: React.ReactNode}> = ({children}) => (
  <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{children}</svg>
);
const scr = (cam: Cam3, p: V3) => { const a = projectPoint(cam, p), b = projectPoint(cam, [p[0], p[1] + 1, p[2]]); return {x: a.x, y: a.y, ppm: Math.max(0.01, a.y - b.y), depth: a.depth}; };

/* ---------------- the question on screen from frame 0 (white, the two key words yellow, ink outline; no box) ---------------- */
export const QuestionHeadline: React.FC<{lines?: string[]; keys?: string[]; top?: number; sizes?: number[]; /** space between words, as a share of the letter size */ gap?: number}> = ({lines = QUESTION, keys = ['ONE', 'STONE'], top = 172, sizes = [82, 108], gap = 0.26}) => {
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
                textShadow: `0 ${Math.round(sz * 0.08)}px 0 rgba(20,17,16,0.8), 0 12px 30px rgba(0,0,0,0.5)`, marginRight: k < line.split(' ').length - 1 ? sz * gap : 0, display: 'inline-block'}}>{w}</span>
            ))}
          </div>
        );
      })}
    </div>
  );
};

/* ---------------- Goliath: sure of himself on frame 0, alarmed the moment the stone stops at his brow ---------------- */
/* THIRD PASS (owner 2026-12-21: "aim for or exceed the goal of each intro being engaging"). The first re-cut passed every
   check and was still weak to the eye: the stone was small, grey, already beside his head on frame 0 and moved 90 px in six
   frames, with the spear shaft standing between it and his face; nothing else happened for two seconds. Now:
     · the stone is on the side AWAY from the spear (the viewer's right), in clear sky, with nothing between it and his brow;
     · on frame 0 it is BIG and near the lens, already flying at his head; it crosses a third of the frame in 0.4 s,
       shrinking as it goes in, and stops dead a hand from his brow (a ring of still air marks the stop);
     · his FACE CHANGES because of it: scorn on frame 0, alarm and a pull of the head by 0.5 s;
     · it is never finished: through the freeze the stone keeps creeping at his brow, turning. */
const ALARM_LOOK: Look = {...GOLIATH, face: {...GOLIATH.face!, lids: 0, eyeScale: 0.98}};
const EYE_STONE: P2 = [0.75, -0.05];
/* THE DOUBLE CHECK (owner 2026-12-21: "is the beginning boring or good?"): the first second was alive, the next two were not:
   the stone turned 9 degrees a second and his face held one look while a number counted. Now the stone turns three times as
   fast, his eyes stay ON it as it creeps in (they cross a little toward his brow), and he keeps drawing his head back from
   it for as long as it keeps coming. Nothing in the first 0.4 s is changed. */
const drawBack = (t: number) => 0.55 * (1 - Math.exp(-Math.max(0, t - (FREEZE + 0.15)) / 1.2));
const eyeOn = (t: number): P2 => [EYE_STONE[0] - 0.24 * (1 - gapLeft(t)) / 0.74, EYE_STONE[1] + 0.03 * Math.sin(Math.max(0, t - FREEZE) * 1.3)];
const FACE: Acting = [[-1, 'contempt', 0.42], [FREEZE - 0.06, 'shock', 0.85], [REWIND + 0.05, 'contempt', 0.6]] as Acting;
const alarmed = (cam: Cam3, t: number, o: {extra?: (x: number, y: number, s: number) => React.ReactNode; turn?: number; lean?: number} = {}): Char3 =>
  S.goliathChar(cam, t, GOL, {turn: o.turn ?? -0.35, noFace: true, extra: o.extra,
    wrap: (n, x, y, s) => <g transform={`rotate(${(o.lean ?? 0) * -2.6} ${x} ${y}) translate(${(o.lean ?? 0) * -9 * s} 0)`}>{n}</g>,
    rigX: {look: ALARM_LOOK, aim: eyeOn(t), acting: FACE, blinks: false, breathe: false, hemAt: undefined, life: {blink: 0}} as RigX});

/** where his head is on screen for a frameFig camera (crown at [crownX, crownY], figure height F px): measured on the stills —
 *  helmet spike −0.276 F, brim +0.036 F, eyes +0.156 F, chin +0.334 F from the crown; the face is 0.27 F wide; the spear
 *  shaft stands 0.2 F to the LEFT of the head, so everything about the stone happens on the right */
type Head = {cx: number; C: number; F: number};
const head = (crownX: number, crownY: number, F: number): Head => ({cx: crownX * 1080 + HEAD_DX * F, C: crownY, F});
const HEAD_DX = 0.02;   // his head is turned toward the stone: the face sits a little right of the crown
/** how far the stone still has to go to his brow, as a share of the gap it stopped at (1 at the stop; it never arrives) */
const gapLeft = (t: number) => 1 - 0.74 * (1 - Math.exp(-Math.max(0, t - FREEZE) / 0.85));
/** the stone's place beside his brow: centre x, y and drawn scale (a stone about 0.1 F wide) */
const hangAt = (h: Head, t: number) => {
  const w = 0.1 * h.F;
  return {x: h.cx + 0.136 * h.F + 0.066 * h.F * gapLeft(t) + w / 2, y: h.C + 0.118 * h.F, s: w / 32};
};
/** THE STONE beside his brow in clear sky (whole, sharp; `glow` = a soft light behind it, off since hook 8: the shaded hill does that job) */
const HeadStone: React.FC<{h: Head; t: number; glow?: number}> = ({h, t, glow = 1}) => {
  const p = hangAt(h, t);
  return (
    <g>
      <defs><radialGradient id="v4hs"><stop offset="0" stopColor="#FFF6D8" stopOpacity={0.55} /><stop offset="1" stopColor="#FFF6D8" stopOpacity={0} /></radialGradient></defs>
      <circle cx={p.x} cy={p.y} r={p.s * 34} fill="url(#v4hs)" opacity={glow} />
      <Stone x={p.x} y={p.y} s={p.s} rot={stoneRot(t)} />
    </g>
  );
};
/** CLEAR AIR ROUND THE STONE: a far soldier whose body would stand behind the stone, or in the gap between it and his brow,
 *  is left out. Asked from the shot's FIXED moments (first, the stop, last), so nobody appears or vanishes during the shot. */
const clearOfStone = (chars: Char3[], views: {cam: Cam3; h: Head; t: number}[]): Char3[] => chars.filter((c) => !views.some(({cam, h, t}) => {
  const f = scr(cam, c.pos as V3), p = hangAt(h, t);
  if (f.depth <= 0) return false;
  const top = f.y - 1.9 * f.ppm, half = 0.4 * f.ppm;
  return f.x + half > h.cx + 0.1 * h.F && f.x - half < p.x + 0.11 * h.F && top < p.y + 0.1 * h.F && f.y > p.y - 0.1 * h.F;
}));
/** a short line of light running down ONE piece of bronze (helmet or coat; never across his face) */
const Sheen: React.FC<{id: string; x: number; y: number; s: number; k: number; top: number; bot: number; half?: number; w?: number}> = ({id, x, y, s, k, top, bot, half = 175, w = 1}) => {
  if (k <= 0 || k >= 1) return null;
  const sy = y + lerp(top, bot, k) * s, cx = x + 14 * s;
  return (
    <g opacity={Math.sin(Math.PI * k)}>
      <defs><linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
        <stop offset="0" stopColor="#FFF0A0" stopOpacity={0} /><stop offset="0.3" stopColor="#FFF0A0" stopOpacity={1} />
        <stop offset="0.7" stopColor="#FFF0A0" stopOpacity={1} /><stop offset="1" stopColor="#FFF0A0" stopOpacity={0} /></linearGradient></defs>
      <rect x={cx - half * s} y={sy - 12 * w} width={2 * half * s} height={24 * w} fill={`url(#${id})`} opacity={0.4} style={{filter: `blur(${6 * w}px)`}} />
      <rect x={cx - half * s} y={sy - 2.5 * w} width={2 * half * s} height={5 * w} fill={`url(#${id})`} />
    </g>
  );
};
/** time has all but stopped: a faint cool veil (brightness only), eased in */
const FreezeVeil: React.FC<{k: number}> = ({k}) => (k > 0.01 ? <AbsoluteFill style={{background: '#0A1420', opacity: 0.1 * k}} /> : null);
/** the world's own clock (the army, the trees): real time until the stone stops, then a crawl */
const slow = (t: number) => Math.min(t, FREEZE) + Math.max(0, t - FREEZE) * 0.12;
const stoneRot = (t: number) => -8 + Math.max(0, t - FREEZE) * 30;

/** A CLOUD'S SHADOW ON THE FAR HILLSIDE (hook 8): the grey stone hung in front of a pale hill and pale tents, so its edge was
 *  weak. Everything on the camp shelf and the hill behind it now lies in shade; the valley side in front of it and the giant
 *  stay in the sun. A flat dark sheet stands in the 3D set along the edge of the shelf (X = SHADE_X): the ground in front hides
 *  its foot, and it is mixed ONLY into what is already drawn there (the set's own alpha), so the open sky keeps its blue. */
const SHADE_X = 24, SHADE_K = 0.6;
const HillShade: React.FC = () => {
  const mat = React.useMemo(() => {
    const c = new THREE.Color('#22303C').multiplyScalar(SHADE_K);
    return new THREE.MeshBasicMaterial({color: c, opacity: SHADE_K, transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: false, toneMapped: false,
      blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.DstAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor});
  }, []);
  return <mesh position={[SHADE_X, 40, -80]} rotation={[0, Math.PI / 2, 0]} material={mat} renderOrder={5}><planeGeometry args={[260, 120]} /></mesh>;
};

/* ============================== H1 (0 → 2.32): the stone flies at his head and stops a hand from his brow ============================== */
/** a slow push the whole time, and a short push of 5 % that lands with the stop (Goliath is not a holy figure) */
const h1 = (t: number) => {
  const k = sineEase(t / CUT_Q), hit = 1 + 0.05 * (1 - Math.pow(1 - clamp((t - (FREEZE - 0.1)) / 0.2), 3));
  return {yaw: lerp(-22, -30, k), F: lerp(1680, 1880, k) * hit, C: lerp(548, 520, k), X: lerp(0.365, 0.35, k)};
};
export const h1Cam = (t: number): Cam3 => { const f = h1(t); return frameFig(GOL, H_GOL, f.yaw, 2.2, 65, f.F, f.C, f.X); };
const H1_VIEWS = [0, FREEZE, 1.3, CUT_Q].map((t) => { const f = h1(t); return {cam: h1Cam(t), h: head(f.X, f.C, f.F), t}; });
/** the flight (0 → FREEZE): from near the lens, low in the frame, into the picture at his brow. `a` = how much is left (1 → 0) */
const flight = (t: number) => Math.pow(1 - clamp(t / FREEZE), 1.35);
/** hook 8: the count starts 0.28 s earlier, in the quiet gap after the stone stops; it still ends on 125 at 1.9 s */
const COUNT_AT = 0.72;
export const H1: React.FC<ShotProps> = ({t}) => {
  const f = h1(t), cam = h1Cam(t), h = head(f.X, f.C, f.F);
  const a = flight(t), p = hangAt(h, t);
  const sx = p.x - 122 * a, sy = p.y + 440 * a, ss = p.s * (1 + 1.05 * a);   // on frame 0 its right edge is left of x 918 (YouTube's buttons)     // big and whole inside the frame on frame 0
  const flinch = smooth((t - (FREEZE - 0.1)) / 0.2);                          // he pulls his head back from it
  const ring = clamp((t - FREEZE) / 0.3);                                      // the air it stopped in
  const helm = clamp((t - 0.7) / 0.5), coat = clamp((t - 0.98) / 0.85);   // the light on the helmet fills the quiet quarter second before the count
  const cnt = clamp((t - COUNT_AT) / (1.9 - COUNT_AT));
  return (
    <Frame3D cam={cam} t={slow(t)} seed="v4h1" particles={null} focus={{back: 2.2, chars: (_d, id) => (id === 'goliath' ? 0 : 3)}}
      chars={[alarmed(cam, t, {lean: flinch * (1 + drawBack(t)), extra: (x, y, s) => <g><Sheen id="v4h1a" x={x} y={y} s={s} k={helm} top={-728} bot={-672} /><Sheen id="v4h1b" x={x} y={y} s={s} k={coat} top={-440} bot={-250} half={210} w={3} /></g>}),
        ...clearOfStone(armyChars(cam, slow(t), {israel: false}), H1_VIEWS)]} standards={false} extraSet={<HillShade />}>
      <FreezeVeil k={smooth((t - FREEZE) / 0.13)} />
      <Svg>
        {a > 0.004 ? (
          <g>
            {/* its path behind it: two soft white strokes back toward the lens, longest while it is fastest */}
            <path d={`M ${sx + 2 * a} ${sy + 20 * a} L ${sx + 22 * a} ${sy + 330 * a}`} stroke="#FFFFFF" strokeWidth={ss * 22} strokeLinecap="round" opacity={0.42} />
            <path d={`M ${sx + 1 * a} ${sy + 14 * a} L ${sx + 13 * a} ${sy + 200 * a}`} stroke="#FFFFFF" strokeWidth={ss * 9} strokeLinecap="round" opacity={0.85} />
            <Stone x={sx} y={sy} s={ss} rot={stoneRot(t) + 520 * a} />
          </g>
        ) : <HeadStone h={h} t={t} glow={0} />}
        {ring > 0 && ring < 1 && <circle cx={p.x} cy={p.y} r={p.s * (20 + 74 * Math.sqrt(ring))} fill="none" stroke="#FFFFFF" strokeWidth={lerp(9, 2, ring)} opacity={0.85 * (1 - ring)} />}
        {/* the other side of the clash, counted up on his coat while the narrator says it: one stone against this much bronze */}
        <Label x={h.cx + 0.03 * f.F} y={f.C + 0.438 * f.F} text={`${Math.round(25 + 100 * cnt)} LB`} size={112} color="#FFD93B" t={t} at={COUNT_AT} />
        <Label x={h.cx + 0.03 * f.F} y={f.C + 0.438 * f.F + 78} text="OF BRONZE" size={52} color="#FFFFFF" t={t} at={1.66} />
      </Svg>
    </Frame3D>
  );
};

/* ============================== H2 (2.32 → 4.19): the same giant, all of the bronze; the proof on "bronze armor" ============================== */
const h2 = (t: number) => {
  const k = sineEase((t - CUT_Q) / (CUT_H3 - CUT_Q));
  const F = lerp(1340, 1420, k), C = lerp(432, 418, k), X = lerp(0.35, 0.37, k);
  return {F, C, X, cam: frameFig(GOL, H_GOL, lerp(-34, -24, k), 1.5, 50, F, C, X)};
};
const H2_VIEWS = [CUT_Q, (CUT_Q + CUT_H3) / 2, CUT_H3].map((t) => { const f = h2(t); return {cam: f.cam, h: head(f.X, f.C, f.F), t}; });
export const H2: React.FC<ShotProps> = ({t}) => {
  const {F, C, X, cam} = h2(t);
  const coat = clamp((t - (CUT_Q + 0.12)) / 0.95);
  return (
    <Frame3D cam={cam} t={slow(t)} seed="v4h2" particles={null} focus={{back: 2.6, chars: (_d, id) => (id === 'goliath' ? 0 : 2.5)}}
      chars={[alarmed(cam, t, {lean: 1 + drawBack(t), extra: (x, y, s) => <Sheen id="v4h2s" x={x} y={y} s={s} k={coat} top={-455} bot={-170} half={215} />}), ...clearOfStone(armyChars(cam, slow(t), {israel: false}), H2_VIEWS)]} standards={false} extraSet={<HillShade />}>
      <FreezeVeil k={1} />
      <Svg>
        <HeadStone h={head(X, C, F)} t={t} glow={0} />
        {/* on his coat, ending left of x 918: the right 15 % below mid-height is under YouTube's buttons */}
        <Label x={470} y={1000} text="5,000 SHEKELS" size={90} color="#FFD93B" t={t} at={T.bronze1 - 0.05} />
        <Label x={470} y={1100} text="≈ 125 LB" size={76} color="#FFFFFF" t={t} at={T.bronze1 + 0.2} />
        <Label x={106} y={300} text="1 SAMUEL 17:5" size={40} color={GOLD_L} t={t} at={T.armor1} anchor="start" />
      </Svg>
    </Frame3D>
  );
};

/* ============================== H3 (4.19 → 5.40): "One stone" — the stone itself, sharp; the giant's eye soft behind it ============================== */
export const H3: React.FC<ShotProps> = ({t}) => {
  const k = sineEase((t - CUT_H3) / (CUT_H4 - CUT_H3));
  const cam = frameFig(GOL, H_GOL, lerp(-40, -34, k), 1.9, 100, lerp(2500, 2650, k), lerp(250, 232, k), lerp(0.025, 0.045, k));   // his chin ends at 58 %: above the caption band
  const sx = lerp(715, 685, k), sy = lerp(690, 672, k);   // clear hill and sky all round it
  return (
    <Frame3D cam={cam} t={slow(t)} seed="v4h3" particles={null} focus={{back: 5, chars: () => 4}} chars={[alarmed(cam, t, {lean: 1 + drawBack(t)})]} standards={false} extraSet={<HillShade />}>
      <FreezeVeil k={1} />
      <Svg>
        {/* the stone is the subject: whole, big, at 36 % of the height, level with his eyes; the shaded hill behind it parts it from the background (hook 8: no glow) */}
        <Stone x={sx} y={sy} s={lerp(8.2, 9.2, k)} rot={stoneRot(t) + (t - CUT_H3) * 8} />
      </Svg>
    </Frame3D>
  );
};

/* ============================== H4 (5.40 → 6.65): side on — the whole giant, the stone's path; it rewinds on "missed" ============================== */
const stoneFrom: V3 = at3(DAV.X + 0.15, DAV.Z - 0.15, 1.36);
export const H4: React.FC<ShotProps> = ({t}) => {
  const k = sineEase((t - CUT_H4) / (CUT_B4 - CUT_H4));
  // from the FAR side of the valley, so the stone still comes from the viewer's right, as in the three shots before, and
  // hangs on the side away from his spear. WIDE on purpose: the next shot (the published B4) is a 4.9 m frame of the same
  // giant; at a like size the cut read as a jump. The whole man stands above YouTube's bottom zone.
  const cam = frameFig(GOL, H_GOL, lerp(H4_YAW[0], H4_YAW[1], k), 1.3, 35, lerp(770, 810, k), lerp(700, 690, k), lerp(0.335, 0.345, k));
  const to = on(GOL, H_GOL * 0.9);
  const at = (v: number): V3 => [lerp(stoneFrom[0], to[0], v), lerp(stoneFrom[1], to[1], v) + Math.sin(v * Math.PI) * 0.5, lerp(stoneFrom[2], to[2], v)];
  const HANG = 0.9;
  const back = t > REWIND ? easeIn(clamp((t - REWIND) / 0.3)) : 0;
  const v = HANG - back * 0.42;                                     // back along its own path, out of the frame edge
  const tw = slow(Math.min(t, REWIND)) + Math.max(0, t - REWIND);
  const p = scr(cam, at(v));
  const sz = Math.max(2.5, (0.11 * p.ppm) / 32);                    // drawn larger than life so it reads on a phone in the wide shot
  const tail = scr(cam, at(Math.min(HANG, v + 0.06)));
  const pts = Array.from({length: 25}, (_x, i) => scr(cam, at(0.5 + (v - 0.5) * (i / 24)))).filter((q) => q.depth > 0.4);
  return (
    <Frame3D cam={cam} t={tw} seed="v4h4" particles={null} chars={[alarmed(cam, t, {lean: 1 - smooth((t - REWIND) / 0.2), turn: -0.3}), ...armyChars(cam, tw, {israel: false})]}>
      <FreezeVeil k={1 - smooth((t - REWIND) / 0.15)} />
      <Svg>
        {pts.length > 2 && <path d={'M ' + pts.map((q) => `${q.x.toFixed(1)} ${q.y.toFixed(1)}`).join(' L ')} fill="none" stroke="#FFFFFF" strokeWidth={7} strokeLinecap="round" opacity={0.6 * (1 - back)} />}
        {back > 0 && back < 1 && <path d={`M ${p.x} ${p.y} L ${tail.x} ${tail.y}`} stroke="#FFFFFF" strokeWidth={Math.max(8, 18 * sz)} strokeLinecap="round" opacity={0.5} />}
        <Stone x={p.x} y={p.y} s={sz} rot={stoneRot(t) - back * 900} />
      </Svg>
    </Frame3D>
  );
};
const H4_YAW: [number, number] = [-140, -145];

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
    // the Saul beat (owner 2026-12-21): he walked in bare-headed, so the helmet is offered and turned down, never worn. One shot.
    if (sh.C === S.B8) return [{...sh, C: S.B8y, name: 'B8y Saul holds his helmet out; David turns it down'}];
    if (sh.C === S.B9) return [];
    if (sh.C === S.B16a) return [{...sh, C: S.B16ax}, {s: S.CUT_B16C, C: S.B16c, name: 'B16c David: the sling turning, his eyes on the giant'}];
    if (sh.C === S.B16b) return [sh, {s: S.CUT_B16D, C: S.B16d, name: 'B16d the cast: the stone leaves on "stone"'}];
    if (sh.C === S.B17) return [{...sh, s: S.CUT_B17X}];
    if (sh.C === S.B18) return [{...sh, C: S.B18x, name: 'B18x the fall, nearer: limp arms, a shadow under him, dust along the ground'}];
    return [sh];
  }),
];
const CAPTIONS = {
  maxWords: 3, maxChars: 12, emphasis: ['forehead.', 'Lord\'s."'], emphasisAt: [T.foreheadW, T.lords],
  keep: ['bronze armor.', 'One stone', 'iron spear tip,', 'forty days,', 'Nobody went.', 'young shepherd', 'King Saul', 'wear it.', 'five smooth stones.', 'no stick.', 'a hair', 'not miss.', 'his forehead.', 'sank in.', 'on his face.', 'thanked the sling.'],
  hide: [['"Am', 'sticks?"'], ["Israel's", 'miss.'], ['"The battle', 'Lord\'s."']] as [string, string][],
  hideTrim: true,
  clearAt: [TR.wearEnd],   // "WEAR IT" hung over the brook for a third of a second after the cut
};
const Body: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  let idx = 0;
  for (let i = 0; i < SHOTS_GOLIATH_V4.length; i++) if (t >= SHOTS_GOLIATH_V4[i].s - 1e-6) idx = i;
  const Cur = SHOTS_GOLIATH_V4[idx].C;
  GOL_TRUE.gear = true;    // and Goliath's kit as 1 Samuel 17 lists it (kilt, javelin on his back, sword)
  ARMY_FIX.tents = true;   // the re-cut hides soldiers that a tent covers (the published comp leaves the switch off)
  React.useEffect(() => () => { ARMY_FIX.tents = false; GOL_TRUE.gear = false; }, []);   // and off again when this comp leaves (Studio keeps one page for every comp)
  return <Cur t={t} T={T} />;
};
export const goliathV4Duration = Math.round(GOLIATH_TOTAL * FPS);
export const GoliathVideoV4: React.FC<{hideCaptions?: boolean; noVoice?: boolean}> = ({hideCaptions, noVoice}) => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <RecutLook.Provider value><Body /></RecutLook.Provider>
      {!hideCaptions && (t < CUT_Q
        ? <QuestionHeadline top={254} sizes={[78, 102]} gap={0.17} />   /* hook 8: under the app's top icons (y 260 or lower), x 90 to 990 */
        : <Captions tl={tlR} options={CAPTIONS} top={CAPTION_LOCK.top} size={CAPTION_LOCK.size} highlight="#FFD93B" base="#FFFFFF" scrim={() => 0} />)}
      {!noVoice && <Audio src={staticFile('goliath/voice_recut.mp3')} />}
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
