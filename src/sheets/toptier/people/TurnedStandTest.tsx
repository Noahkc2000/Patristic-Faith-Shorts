/* PROOF PAGE: A BODY THAT STANDS TURNED (top-tier people upgrade, 2026-12-24).

   Why it exists. "Turned bodies" (`yaw`, Ultra T05) waits for the owner's yes. An independent check of its sample picture
   (two finished shots with the side people turned 32 degrees) found three faults in the DRAWING: the far arm, cuff and hand
   were sliced by a straight line; a turned beard ended in a straight cut with no outline; the far edge of a veil lay over
   the far eye. All three come from the same cause: the first pass was built for a turn that passes THROUGH these angles,
   and a person who stands and talks is HELD at 20 to 45 degrees. The second pass is `yawStyle="clean"` (opt-in, on top of
   `yaw`; src/characters/Turnaround.ts `yawArm`, src/characters/Person.tsx).

   What is on it (one page for every 30 frames; render one frame of each):
     frame   0  FIRST PASS: six people at 12, 22, 32, 42, 55 and 70 degrees
     frame  30  SECOND PASS (`clean`): the same
     frame  60  second pass, turned the other way (the drawing is not a mirror image: hair locks, mantles, the light)
     frame  90  the far arm doing six things at 32 degrees: first pass above, second pass below, for three people
     frame 120 to 239  a slow turn 0 -> 60 -> 0 degrees in four seconds, second pass (for a check that nothing pops)

   Stills:  GL=angle node tools/stills.mjs TurnedStandTest out/toptier/people/turned 0,30,60,90,150,180 1
   Frames 120 to 239: a slow turn to 60 degrees and back. Frames 240 to 359: a small turn to 32 degrees and back.
   Clip:    npx remotion render TurnedStandTest out/toptier/people/turned_turn.mp4 --frames=120-359
   Nothing here is used by a video.

   WHAT FOUR LOOKS AT THIS PAGE TAUGHT (2026-12-24):
   1. A far arm is IN FRONT of the body or comes out from BEHIND the body's own outline. It is never cut by a line.
      Which of the two is decided by where the far hand is: over the body (at the chest, at the belt) = in front.
   2. A hand held forward of the far shoulder shows BEYOND the far edge of the chest (forward is toward the far side when
      the body is turned), so fingers that peek out past a turned chest are right, not a fault.
   3. Cloth on the head has a face opening, and the opening turns with the head. If the front drawing stays where it is
      while the face slides, the far edge of the cloth lies over the far eye from about 25 degrees.
   4. AN INK FILTER LEAVES A ONE-PIXEL LINE. A copy of a drawing sent through an ink filter (to give a cut edge its line)
      can show the last pixel row of its layer as a thin ink line: under a hand, across a belt, out into the background.
      The first pass has it (frame 0 of this page, under the woman's near hand). A still at normal size never shows it.
      Search for it: a row of 12 or more pixels that differs from the row above while the rows above and below are equal.
      Cure: clip the inked copy, OUTSIDE its filter, to the narrow band where the ink is meant to show.
   5. Still weak, and said so on the decision page: long loose hair past about 20 degrees (the far lock becomes a flap at
      32), every head past about 40 degrees (the far cheek's blush, the far end of a head cloth).
   6. WATCH IT TURN, AND MEASURE THE TURN (frames 120 to 359). The stills had passed; the clip showed the far arm blink
      away behind the body. Count, person by person, the pixels that change from one frame to the next: a smooth turn
      gives a smooth curve, and a part that goes in a frame or two stands above the frames beside it (a man's hanging
      far arm: 6,389 changed pixels in one frame against 2,700 before it). Cause: the edge that wipes the far arm was
      eased over 3 to 9 degrees across a span much wider than the arm, so the arm itself went in under 2 degrees. Now
      the edge crosses the arm at an even pace from 2 to 11.5 degrees (about ten frames of the small turn), and the
      count finds no pop. So a person who STANDS turned is given 12 degrees or more. Left as it is: the back of a mantle
      comes into view on the near side in one step at 14 degrees and then widens (the first pass's cut; a softer cut
      would leave a thick dark line beside the near arm at held angles of 11 to 13 degrees). */
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import type {Look} from '../../../characters/Person';
import {CHRIST} from '../../../characters/cast';
import {PETER_GOSPEL, GALILEAN_WOMAN, ZEALOT, PILATE} from '../../../lore/loreCast';
import {LampstandStyle, LampRig, lampLook} from '../../../engine/Lampstand';

const INK = '#1B1611';
const FONT = 'Montserrat, sans-serif';
// an old official like the two in the furnace shot: a long grey beard and wide sleeves, the hardest case for the far arm
const OFFICIAL: Look = {...PETER_GOSPEL, hair: '#8C8985', beardColor: '#8C8985', beard: 'long', sleeves: 'wide', robe: '#B98A2C', robeShade: '#94691F', sleeveColor: '#B98A2C'};
const ROWS: {name: string; look: Look; holy?: boolean}[] = [
  {name: 'old official: long beard, wide sleeves', look: OFFICIAL},
  {name: 'woman, mantle', look: GALILEAN_WOMAN},
  {name: 'man, headcloth', look: ZEALOT},
  {name: 'bearded man, short hair', look: PETER_GOSPEL},
  {name: 'Christ (long hair: not done)', look: CHRIST, holy: true},
  {name: 'clean-shaven man', look: PILATE},
];
const ANGLES = [12, 22, 32, 42, 55, 70];
const T = 2.4;   // one fixed moment for every still figure (nobody is caught in a blink: `life={{blink: 0}}`)

const Title: React.FC<{text: string; sub?: string}> = ({text, sub}) => (<>
  <text x={540} y={44} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={28} fill={INK}>{text}</text>
  {sub && <text x={540} y={72} textAnchor="middle" fontFamily={FONT} fontWeight={600} fontSize={17} fill={INK}>{sub}</text>}
</>);

const Angles: React.FC<{clean: boolean; dir: 1 | -1}> = ({clean, dir}) => (
  <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
    <svg width={1080} height={1920}>
      <Title text={clean ? `SECOND PASS (yawStyle="clean")${dir < 0 ? ', turned the other way' : ''}` : 'FIRST PASS (yaw alone)'} sub="a person who STANDS turned: 12 to 70 degrees" />
      {ANGLES.map((a, c) => <text key={a} x={100 + c * 176} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={20} fill={INK}>{dir * a}°</text>)}
      <LampstandStyle>
        {ROWS.map((r, i) => ANGLES.map((a, c) => (
          <LampRig key={`${i}-${a}`} x={100 + c * 176} y={392 + i * 300} scale={0.4} t={T} seed={i * 3 + 2} look={lampLook(r.look)} holy={r.holy}
            yaw={dir * a} yawStyle={clean ? 'clean' : undefined} weight={false} rim={false} life={{blink: 0}} />
        )))}
      </LampstandStyle>
      {ROWS.map((r, i) => <text key={r.name} x={1066} y={250 + i * 300} textAnchor="middle" transform={`rotate(-90 1066 ${250 + i * 300})`} fontFamily={FONT} fontWeight={700} fontSize={15} fill={INK}>{r.name}</text>)}
    </svg>
  </AbsoluteFill>
);

// THE FAR ARM DOING THINGS. The figure is turned +32 degrees (the face points to the right of the picture), so the far arm is
// the one on the right of the picture, hand `r`.
type HandsP = {l: [number, number]; r: [number, number]};
const HANG_L: [number, number] = [-104, -218], HANG_R: [number, number] = [104, -218];   // where a hand hangs at rest
const JOBS: {name: string; hands?: HandsP; shape?: {l?: string; r?: string}}[] = [
  {name: 'hangs'},
  {name: 'far hand at the chest', hands: {l: HANG_L, r: [30, -332]}},
  {name: 'far hand at the belt', hands: {l: HANG_L, r: [56, -292]}},
  {name: 'far hand held out', hands: {l: HANG_L, r: [178, -326]}, shape: {r: 'palmUp'}},
  {name: 'near hand across', hands: {l: [34, -346], r: HANG_R}},
  {name: 'both at the chest', hands: {l: [-16, -350], r: [16, -350]}},
];
const ARM_ROWS = [ROWS[0], ROWS[1], ROWS[4]];
const Arms: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
    <svg width={1080} height={1920}>
      <Title text="THE FAR ARM AT 32 DEGREES" sub="each person twice: first pass above, second pass below" />
      {JOBS.map((j, c) => <text key={j.name} x={100 + c * 176} y={100} textAnchor="middle" fontFamily={FONT} fontWeight={700} fontSize={13} fill={INK}>{j.name}</text>)}
      <LampstandStyle>
        {ARM_ROWS.map((r, i) => [false, true].map((clean, h) => JOBS.map((j, c) => (
          <LampRig key={`${i}-${h}-${c}`} x={100 + c * 176} y={392 + (i * 2 + h) * 300} scale={0.4} t={T} seed={i * 3 + 2} look={lampLook(r.look)} holy={r.holy}
            yaw={32} yawStyle={clean ? 'clean' : undefined} weight={false} rim={false} life={{blink: 0}}
            hands={j.hands} handShape={j.shape as never} />
        ))))}
      </LampstandStyle>
      {ARM_ROWS.map((r, i) => [false, true].map((clean, h) => (
        <text key={`${i}${h}`} x={1066} y={250 + (i * 2 + h) * 300} textAnchor="middle" transform={`rotate(-90 1066 ${250 + (i * 2 + h) * 300})`} fontFamily={FONT} fontWeight={700} fontSize={15} fill={INK}>{clean ? 'second pass' : 'first pass'}</text>
      )))}
    </svg>
  </AbsoluteFill>
);

const Turn: React.FC<{f: number; max?: number}> = ({f, max = 60}) => {
  const u = f / 120, a = max * (0.5 - 0.5 * Math.cos(2 * Math.PI * u));
  const who = [ROWS[0], ROWS[1], ROWS[2], ROWS[3], ROWS[4], ROWS[5]];
  return (
    <AbsoluteFill style={{backgroundColor: '#EDE3CC'}}>
      <svg width={1080} height={1920}>
        {max > 40
          ? <Title text={`A SLOW TURN, SECOND PASS · now ${a.toFixed(1)}°`} sub="0 to 60 degrees and back in four seconds: nothing may pop" />
          : <Title text={`PEOPLE WHO TURN A LITTLE, AND BACK · now ${a.toFixed(0)}°`} sub={`the repaired look, as it would be used: 0 to ${max} degrees in four seconds`} />}
        <LampstandStyle>
          {who.map((r, i) => (
            <LampRig key={i} x={190 + (i % 3) * 350} y={900 + Math.floor(i / 3) * 860} scale={0.86} t={2 + (f + (max > 40 ? 0 : 120)) / 30} seed={i * 3 + 2} look={lampLook(r.look)} holy={r.holy}
              yaw={i % 2 ? -a : a} yawStyle="clean" weight={false} rim={false} life={{blink: 0}}
              hands={i === 1 ? {l: [-30, -332], r: HANG_R} : i === 3 ? {l: HANG_L, r: [56, -292]} : undefined} />
          ))}
        </LampstandStyle>
      </svg>
    </AbsoluteFill>
  );
};

export const TurnedStandTest: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 30) return <Angles clean={false} dir={1} />;
  if (f < 60) return <Angles clean dir={1} />;
  if (f < 90) return <Angles clean dir={-1} />;
  if (f < 120) return <Arms />;
  if (f < 240) return <Turn f={f - 120} />;
  // frames 240 to 359: the range the look is advised for (up to about 30 degrees). The far arm goes behind the body
  // between 2 and 12 degrees, which this turn passes in about half a second: the place to look for a pop.
  return <Turn f={f - 240} max={32} />;
};
