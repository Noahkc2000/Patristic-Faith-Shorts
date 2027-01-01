import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LampRig, LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import {Lit} from '../engine/light/LightKit';
import {Over, Wrap} from '../joseph/JosephScenes';
import {ThumbText} from '../components/ThumbKit';
import {BREAD_MAN, HELPER} from './EuchCast';
import {MORN} from './EuchShotsC';
import {BreadPiece, CloseHand, INK} from './EuchWorldC';

/* The thumbnails of "eucharist" (the owner, 2026-12-31: "what thumbnail would you provide that draws people in like the last
   video? should we say or ask a question"). Title: "Jesus Could Have Kept the Crowd With One Word". Two word options on one picture,
   the video's own people drawn again with no captions, one big face with the eyes on the viewer, the bread in the hand:
     frame 0  EAT HIS / FLESH?   the man of the first second (he walks out and drops his piece), seen from the front with the piece.
                                 The owner's own example ("Jesus said to eat his flesh?") in three words, and the crowd's own
                                 question in John 6:52. Five words in two lines were too small to read on the phone's small tile.
     frame 1  JUST A / SYMBOL?   the same picture with the word the crowd waits for
     (An old-woman picture was tried and left out: raised above the title line, her cupped hands were cut by her veil.)
   Three words at most, no cross, no arrow, no ring. Christ is not on it: a holy figure never stands under a big word. */
type Pt = [number, number];
type Body = Partial<LampRigProps> & {look: LampRigProps['look']};
const Rig: React.FC<{b: Body} & Omit<LampRigProps, 'look'>> = ({b, ...p}) => <LampRig {...({...b, ...p} as LampRigProps)} look={b.look} />;
const lit = (el: React.ReactNode, X = 0.2) => <Lit plan={MORN} at={{X, Z: 3.4}} shadow={false} edge={2}>{el}</Lit>;

/** trial numbers, one set a picture: the figure's foot point and size, the hands' height (rig units) */
export const TH_A = {x: 540, y: 2070, s: 1.88, hand: [-40, -366] as [number, number], piece: 2.3, at: [22, -26] as [number, number]};

/* The face: 'dismay' (both eyes open, the brows up in the middle). 'doubtful' and 'skepticalSquint' half shut one eye, which at
   tile size read as a hurt eye. The hand stays under the mouth: at the mouth it read as eating.
   the man: the piece lies in his cupped left hand, held out in front of his chest (the hold the hand reviewers passed on the people
   who receive); his other arm hangs */
const manPose = (h: Pt) => ({hands: {l: h, r: [104, -218] as Pt},
  trueHand: {l: {kind: 'cup', palm: [-90, 40], size: 1.5}, r: {kind: 'relaxed', roll: 30}},
  hold: {l: <g transform={`translate(${TH_A.at[0]} ${TH_A.at[1]}) scale(-1 1)`}><BreadPiece s={TH_A.piece} /></g>}, holdOver: {l: true}}) as unknown as Partial<LampRigProps>;

const Ground: React.FC<{a: string; b: string; cy: number; id: string}> = ({a, b, cy, id}) => (
  <g><defs><radialGradient id={id} cx="50%" cy={`${cy}%`} r="62%"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></radialGradient></defs><rect width={1080} height={1920} fill={`url(#${id})`} /></g>
);
const Shade: React.FC = () => (<>
  <AbsoluteFill style={{background: 'radial-gradient(ellipse 82% 62% at 50% 50%, rgba(0,0,0,0) 58%, rgba(0,0,0,0.55) 100%)'}} />
  {/* the legs and the floor go dark: every tile lays the title over the bottom third */}
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,10,14,0) 1420px, rgba(8,10,14,0.92) 1760px)'}} />
</>);

const Man: React.FC<{face?: object}> = ({face = {performance: [[-3, 'dismay']]}}) => (
  <>
    <Wrap t={0} seed="euchThumbA" grade="neutral" particles={null}>
      <Over>
        <Ground id="etA" a="#56637A" b="#141A24" cy={50} />
        <LampstandStyle people="2027" close>
          {lit(<Rig b={BREAD_MAN as Body} x={TH_A.x} y={TH_A.y} scale={TH_A.s} t={0} seed={204} {...manPose(TH_A.hand)} {...(face as object)} pitch={0.1} life={{blink: 0} as never} />)}
        </LampstandStyle>
      </Over>
    </Wrap>
    <Shade />
  </>
);
/* ---------------------------------------------------------------------------------------------------- the offered piece
   (the owner, 2026-12-31: "can we do one that is better like Christ said to eat his flesh? ... you can create an image that is
   relevant to the video if it is curated to be for an engaging thumbnail"). Not a scene of the video: a picture made for the
   tile. A hand holds the piece out from the right; the man looks at it and does not take it. Two things that pull against each
   other, the full question above them in three lines. The giving hand is the video's own (the one that gives at 1:21), larger. */
export const TH_C = {x: 360, y: 2270, s: 2.0, tip: [818, 1120] as Pt, k: 2.0};
/* THE HOLD (the owner, twice: "holding the bread a bit better", then "their hand groups around a thing on both sides so it
   doesn't fall"). A pinch by one end was wrong both times. Now a closed grip: the piece sits in the palm, the fingers come over
   its top, the thumb lies across its front. `grip` with gripD = the piece's thickness, roll about 110 (palm half toward us). */
export const OFFER = {A: -108, roll: 125, from: -0.14, kind: 'grip' as string, over: false, piece: 3.7, at: [-6, 2] as Pt, fore: 228, curl: undefined as undefined | [number, number, number, number], gripD: 70 as undefined | number};
const Offer: React.FC<{v?: Partial<typeof OFFER>}> = ({v = {}}) => {
  const O = {...OFFER, ...v};
  // drawn at the video's own size with the piece at 0,0, then made larger as one drawing
  const HL = 136, A = O.A, ar = (A * Math.PI) / 180;
  const w: Pt = [-Math.cos(ar) * HL * 0.86, -Math.sin(ar) * HL * 0.86], el: Pt = [w[0] - Math.cos(ar - 0.05) * O.fore, w[1] - Math.sin(ar - 0.05) * O.fore], sh: Pt = [el[0] + 560, el[1] + 290];
  const seg = (a: Pt, b: Pt, wa: number, wb: number) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    return `M ${a[0] + (nx * wa) / 2} ${a[1] + (ny * wa) / 2} L ${b[0] + (nx * wb) / 2} ${b[1] + (ny * wb) / 2} L ${b[0] - (nx * wb) / 2} ${b[1] - (ny * wb) / 2} L ${a[0] - (nx * wa) / 2} ${a[1] - (ny * wa) / 2} Z`; };
  const on = (a: Pt, b: Pt, k: number): Pt => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const skin = HELPER.look.skin, sk2 = (HELPER.look as {skinShade?: string}).skinShade ?? '#A2764E', SL = '#D8D0BC', SS = '#B6AD98', upS = seg(el, on(el, sh, 1.6), 108, 210);
  return (
    <g transform={`translate(${TH_C.tip[0]} ${TH_C.tip[1]}) scale(${TH_C.k})`}>
      <CloseHand uid="thOffer" wrist={w} ang={(Math.atan2(w[1] - el[1], w[0] - el[0]) * 180) / Math.PI} side={-1} kind={O.kind as never} L={HL} arm={Math.hypot(w[0] - el[0], w[1] - el[1]) / HL} sleeve={{color: SL, shade: SS, from: O.from}} skin={skin} shade={sk2} t={0} seed={9} opts={{roll: O.roll, curl: O.curl, gripD: O.gripD}} omit={{nails: true, palm: true, joints: true}}
        held={<g transform={`translate(${O.at[0]} ${O.at[1]}) scale(${O.piece})`}><BreadPiece /></g>} heldOver={O.over} join />
      <path d={upS} fill={INK} stroke={INK} strokeWidth={11} strokeLinejoin="round" /><circle cx={el[0]} cy={el[1]} r={55} fill={INK} />
      <path d={upS} fill={SL} /><circle cx={el[0]} cy={el[1]} r={49.5} fill={SL} />
      <path d={`M ${el[0] - 34} ${el[1] - 22} Q ${el[0] - 8} ${el[1] - 4} ${el[0] - 6} ${el[1] + 30}`} fill="none" stroke={SS} strokeWidth={5} strokeLinecap="round" />
    </g>
  );
};
const Offered: React.FC<{v?: Partial<typeof OFFER>}> = ({v}) => (
  <>
    <Wrap t={0} seed="euchThumbC" grade="neutral" particles={null}>
      <Over>
        <Ground id="etC" a="#4C5A72" b="#10151E" cy={56} />
        {/* warm light behind the piece: a soft bloom, on the bread and not on anyone's head */}
        <defs><radialGradient id="etGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFE2A0" stopOpacity={0.85} /><stop offset="0.4" stopColor="#F2B45A" stopOpacity={0.32} /><stop offset="1" stopColor="#F2B45A" stopOpacity={0} /></radialGradient></defs>
        <circle cx={TH_C.tip[0] - 40} cy={TH_C.tip[1] + 10} r={380} fill="url(#etGlow)" />
        <LampstandStyle people="2027" close>
          {lit(<Rig b={BREAD_MAN as Body} x={TH_C.x} y={TH_C.y} scale={TH_C.s} t={0} seed={204} hands={{l: [-104, -218], r: [104, -218]}} trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'relaxed', roll: 30}} as never}
            {...({performance: [[-3, 'dismay']], lookX: 0.75, lookY: 0.25} as object)} turn={0.18} pitch={0.1} life={{blink: 0} as never} />, -0.3)}
        </LampstandStyle>
        <Offer v={v} />
      </Over>
    </Wrap>
    <Shade />
  </>
);
/* ---------------------------------------------------------------------------------------------------- his own piece, held up
   (the owner, after picking the offered piece: "can you change the thumbnail to the guy holding up his own piece of bread with
   uncertainty with the same title?"). The man holds his piece up beside his face between thumb and fingers and looks at it. */
/* CAL draws three dots at the rig's hand point instead of the hand: the rig's grown body (people 2027) draws 2.274 px a rig unit
   at scale 2, not 2, so the hand's place in the picture is MEASURED (python: the dots' centres), never worked out by hand. */
const CAL = false;
/* The hand continues the forearm (no bent wrist: two blind reviewers called a hand standing upright on a slanted sleeve WRONG) and is
   small enough that the whole wrist is inside the sleeve's end. `map` = where the rig really draws a hand point, MEASURED with CAL
   (px = map[0] + map[2] * x, map[1] + map[2] * y for this figure at x 400, y 2270, scale 2). */
/* WHICH HAND (a blind reviewer, 2026-12-31): it is HIS LEFT hand (the arm on the picture's right), so `side` is 1. With the thumb
   toward the camera a left hand's palm faces OUTWARD and its fingers curl away from his head. `side: -1` drew a right hand on his
   left arm (the thumb on the wrong side). The offering hand in `Offer` is a right hand of someone who faces him: -1 is right there. */
export const TH_D = {x: 400, y: 2270, s: 2.0, hand: [166, -476] as Pt, elbow: [150, -300] as Pt, L: 90, piece: 2.55, glow: [780, 1110] as Pt, side: 1 as 1 | -1, rollH: 125, gripD: 46,
  cuff: [-60, 12, 23] as [number, number, number], at: [-3, 1] as Pt, map: [437.3, 2331.4, 2.274] as [number, number, number]};
const Own: React.FC<{v?: Partial<typeof TH_D>}> = ({v = {}}) => {
  const D = {...TH_D, ...v};
  const look = (BREAD_MAN as Body).look as {skin: string; skinShade?: string};
  const fore = (Math.atan2(D.hand[1] - D.elbow[1], D.hand[0] - D.elbow[0]) * 180) / Math.PI;   // the way the forearm points: the hand points the same way
  return (
    <>
      <Wrap t={0} seed="euchThumbD" grade="neutral" particles={null}>
        <Over>
          <Ground id="etD" a="#4C5A72" b="#10151E" cy={56} />
          <defs><radialGradient id="etGlowD" cx="50%" cy="50%" r="50%"><stop offset="0" stopColor="#FFE2A0" stopOpacity={0.85} /><stop offset="0.4" stopColor="#F2B45A" stopOpacity={0.32} /><stop offset="1" stopColor="#F2B45A" stopOpacity={0} /></radialGradient></defs>
          <circle cx={D.glow[0]} cy={D.glow[1]} r={380} fill="url(#etGlowD)" />
          <LampstandStyle people="2027" close>
            {lit(<Rig b={BREAD_MAN as Body} x={D.x} y={D.y} scale={D.s} t={0} seed={204} hands={{l: [-104, -218], r: D.hand}} elbows={{r: D.elbow}}
              trueHand={{l: {kind: 'relaxed', roll: 30}, r: {kind: 'fist', size: 0.02}} as never}
              extra={CAL ? ((h) => <g><circle cx={h.r[0]} cy={h.r[1]} r={5} fill="#FF00FF" /><circle cx={h.r[0] + 50} cy={h.r[1]} r={5} fill="#00FF00" /><circle cx={h.r[0]} cy={h.r[1] + 50} r={5} fill="#0000FF" /></g>) : undefined}
              {...({performance: [[-3, 'dismay']], lookX: 0.75, lookY: 0.1} as object)} turn={0.18} pitch={0.1} life={{blink: 0} as never} />, -0.3)}
            {/* his hand, on the rig's wrist, drawn after the figure in its own light group: inside the figure the rig's contact
                shade fell on the bread as a smudge */}
            {!CAL && lit(<g transform={`translate(${D.map[0] + D.map[2] * D.hand[0]} ${D.map[1] + D.map[2] * D.hand[1]}) scale(${D.map[2]})`}>
              <CloseHand uid="thOwn" join wrist={[0, 0]} ang={fore} side={D.side} kind="grip" L={D.L} noArm skin={look.skin} shade={look.skinShade ?? '#A2764E'} t={0} seed={9} opts={{roll: D.rollH, gripD: D.gripD}} omit={{nails: true, palm: true, joints: true}}
                held={<g transform={`translate(${D.at[0]} ${D.at[1]}) scale(${D.piece})`}><BreadPiece /></g>} heldOver={false}
                /* his sleeve's end comes over the wrist and the root of the thumb: the hand grows out of the sleeve, it does not sit on it */
                over={<g><path d={`M ${D.cuff[0]} ${-D.cuff[2]} L ${D.cuff[1]} ${-D.cuff[2]} Q ${D.cuff[1] + 5} 0 ${D.cuff[1]} ${D.cuff[2]} L ${D.cuff[0]} ${D.cuff[2]}`} fill={(BREAD_MAN as Body).look.robe as string} stroke={INK} strokeWidth={3.2} strokeLinejoin="round" /><path d={`M ${D.cuff[1] - 8} ${-D.cuff[2] + 4} Q ${D.cuff[1] - 4} 0 ${D.cuff[1] - 8} ${D.cuff[2] - 4}`} fill="none" stroke="#B9AE92" strokeWidth={2.4} strokeLinecap="round" /></g>} />
            </g>, -0.3)}
          </LampstandStyle>
        </Over>
      </Wrap>
      <Shade />
    </>
  );
};
const T3: React.CSSProperties = {fontFamily: "'Montserrat', sans-serif", fontWeight: 800, textAlign: 'center', paintOrder: 'stroke fill', position: 'absolute', left: 24, right: 24, lineHeight: 0.98, whiteSpace: 'pre'};
/** three lines: who said it (white), then His words (yellow, large) */
const Words3: React.FC<{lead: string; a: string; b: string; top?: number; leadSize?: number; size?: number}> = ({lead, a, b, top = 250, leadSize = 130, size = 188}) => (
  <>
    <div style={{...T3, top, fontSize: leadSize, color: '#FFFFFF', WebkitTextStroke: '15px #000'}}>{lead}</div>
    <div style={{...T3, top: top + leadSize + 8, fontSize: size, color: '#FFD93B', WebkitTextStroke: '22px #000', letterSpacing: -3}}>{a}</div>
    <div style={{...T3, top: top + leadSize + 8 + size * 0.96, fontSize: size, color: '#FFD93B', WebkitTextStroke: '22px #000', letterSpacing: -3}}>{b}</div>
  </>
);

export const EuchThumb: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {f === 3 ? <Own /> : f === 2 ? <Offered /> : <Man />}
      {f >= 2 ? <Words3 lead="JESUS SAID" a="EAT MY" b="FLESH?" /> : f === 0 ? <ThumbText lead="EAT HIS" keyWord="FLESH?" leadSize={156} keySize={216} top={256} />
        : <ThumbText lead="JUST A" keyWord="SYMBOL?" leadSize={156} keySize={200} top={256} />}
    </AbsoluteFill>
  );
};
