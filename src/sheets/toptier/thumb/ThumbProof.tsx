/* PROOF PICTURE of the thumbnail lab's second pass (2026-12-24). NOT a final and not the owner's thumbnail.
   One real thumbnail drawn from the lab's own BRIEF, to prove that a brief no longer contradicts the check:
     python tools/thumb_lab.py out/nicholas/nicholas_v5_final.mp4 --name nicholas --probe out/qa/NicholasVideo_probe.json
   Candidate 1 of that run (Santa at 3.5 s, a finger at his lips, TELL NO ONE). Every number below is COPIED from its
   "For the builder" lines; nothing was tuned by eye afterwards. The scene itself is the finished video's own drawing,
   imported read-only (src/nicholas is not changed).
     npx remotion still src/sheets/toptier/thumb/index.tsx ThumbProof out/thumb/nicholas/proof/nicholas_proof2.png --scale=2 --gl=angle
     python tools/thumb_lab.py --check out/thumb/nicholas/proof/nicholas_proof2.png --name nicholas --words "TELL NO ONE" --no-write

   ROUND 1 (kept as out/thumb/nicholas/proof/nicholas_proof.png; its numbers were frameExact(0, EYES, 2.92, 1143, 4, -2,
   32, 540) and ThumbText 156 / 214 / top 256) passed the check with 0 FAIL, and still had two faults that only the eye
   found: the tip of the hat sat on the words, and the fist of the hand at the lips lay under the search tile's title.
   Three causes, all in the brief, all measured on that still and fixed in the tool: the hat was 24 px taller than the
   table said (it is now measured in the picture), the head's centre was taken to be at the camera's aim point (Santa
   leans: it is 27 px beside it and 25 px above), and a hand was placed at the probe's "tip" instead of between wrist
   and tip. The check was taught the first fault (K5: the words sit on the hat). ROUND 2 is drawn from the new brief. */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ThumbText, ThumbVignette} from '../../../components/ThumbKit';
import {frameExact} from '../../../engine/camera/CameraStd';
import type {Cam3} from '../../../engine/camera/Lens';
import type {V3} from '../../../engine/Stylized3DEnvironment';
import {SantaShh} from '../../../nicholas/NicholasOpen';

/** the brief: "Moment: 3.50 s" */
const MOMENT = 3.5;
/** the brief: "Thumbnail camera: frameExact(0, [0.05, 1.50, 1.72], 3.24, 1132, 4, -2, 32, 520)" */
const EYES: V3 = [0.05, 1.5, 1.72];
const CAM = frameExact(0, EYES, 3.24, 1132, 4, -2, 32, 520) as Cam3;
/** the brief: "Layout: the head 37 % of the picture's width (400 px), its centre at x 540, y 1113" */
const HEAD_Y = 1113;

export const ThumbProof: React.FC = () => (
  <AbsoluteFill style={{background: '#000'}}>
    <SantaShh t={MOMENT} cam={CAM} />
    <svg viewBox="0 0 1080 1920" width={1080} height={1920} style={{position: 'absolute', inset: 0}}><ThumbVignette cy={HEAD_Y / 1920} k={0.62} /></svg>
    {/* the brief: "Words: <ThumbText lead="TELL" keyWord="NO ONE" leadSize={157} keySize={218} top={256} />" */}
    <ThumbText lead="TELL" keyWord="NO ONE" leadSize={157} keySize={218} top={256} />
  </AbsoluteFill>
);
