import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {LampRig, LampstandStyle, type LampRigProps} from '../engine/Lampstand';
import {Lit} from '../engine/light/LightKit';
import {Over, Wrap} from '../joseph/JosephScenes';
import {ThumbText} from '../components/ThumbKit';
import {BREAD_MAN} from './EuchCast';
import {MORN} from './EuchShotsC';
import {BreadPiece} from './EuchWorldC';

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
export const EuchThumb: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Man />
      {f === 0 ? <ThumbText lead="EAT HIS" keyWord="FLESH?" leadSize={156} keySize={216} top={256} />
        : <ThumbText lead="JUST A" keyWord="SYMBOL?" leadSize={156} keySize={200} top={256} />}
    </AbsoluteFill>
  );
};
