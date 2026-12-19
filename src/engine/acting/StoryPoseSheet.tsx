/* QA sheet (Ultra T14, 2026-12-19): STORY POSES.  props: {page, holy?, sil?, at?, only?}
     page   nine poses to a page (3 x 3), in the order of STORY_POSES
     holy   show the version for holy figures (poses that have none are left out)
     sil    the black-fill silhouette test picture: no words, no ground, white paper, the first cell is a figure at rest
     at     'play' (default: every cell plays its pose from the wind-up, then holds) | 'extreme' | 'windup'
     only   one pose id, drawn big in the middle (for clips and close looks)
   Silhouette test:  npx tsx tools/qa_silhouette.ts          (renders the `sil` pages and measures them) */
import React from 'react';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import {Look} from '../../characters/Person';
import {LampstandStyle, lampLook} from '../Lampstand';
import {CHRIST} from '../../characters/cast';
import {FISHERMAN, GALILEAN_WOMAN, SCRIBE, PETER_GOSPEL, ANDREW, ZEALOT, SAMARITAN, LEVITE, JOHN_ELDER, ESSENE} from '../../lore/loreCast';
import {DAVID} from '../../goliath/GoliathCast';
import {castPerson, castRig} from '../../characters/Casting';
import {STORY_POSES, StoryPose, keysOf, poseHit, poseById} from './StoryPoses';
import {StoryScene} from './StoryStage';

const L_ = (l: Look) => lampLook(l);
const MAN = L_(DAVID), FISHER = L_(FISHERMAN), WOMAN = L_(GALILEAN_WOMAN), WRITER = L_(SCRIBE), PETER = L_(PETER_GOSPEL), BROTHER = L_(ANDREW), ROUGH = L_(ZEALOT),
  TRAVELLER = L_(SAMARITAN), SERVANT = L_(LEVITE), OLD = L_(JOHN_ELDER), PLAIN = L_(ESSENE), LORD = L_(CHRIST);
const CHILD = castRig(castPerson({era: 'herodianJudea', sex: 'm', age: 5, seed: 23})).look;
const CAST: Record<string, [Look, Look?]> = {
  welcomeArms: [OLD], embraceHold: [OLD, MAN], accuse: [ROUGH], beckon: [PETER], kneelBeforeFather: [PLAIN], blessChild: [OLD], layHands: [PETER, PLAIN], doubtReach: [BROTHER], giftKneel: [TRAVELLER],
  fallToKnees: [PETER], lookBack: [PETER], recoil: [FISHER], shieldEyes: [WRITER], tearGarment: [MAN], weep: [PETER], coverMouth: [TRAVELLER], struckDown: [WRITER], riseHealed: [ROUGH], beatBreast: [TRAVELLER], danceJoy: [WOMAN],
  orans: [WOMAN], handsLifted: [MAN], eyesLifted: [PLAIN], kneelPray: [BROTHER], headBowed: [SERVANT], prostrate: [TRAVELLER],
  commandStill: [PLAIN], sinking: [PETER], dropStone: [WRITER],
  washFeet: [SERVANT], anoint: [OLD, BROTHER], carryBeam: [ROUGH], breakBread: [PLAIN], liftChild: [FISHER], lambOnShoulders: [MAN], sowSeed: [FISHER], castNet: [PETER], drawWater: [WOMAN],
};
const REST_POSE: StoryPose = {id: 'atRest', title: 'at rest', thought: '', group: 'feeling', ext: {}, timing: {ant: 0, go: 0.3, hold: 2, back: 0.3}, holy: 'same', view: 'front', turn: 0};

export const PER = 9, COLS = 3, CELL_W = 360, CELL_H = 596, TOP = 104, K = 0.5;
/** the poses of a sheet in order (the silhouette sheet starts with a figure at rest) */
export const sheetOrder = (holy?: boolean, sil?: boolean): StoryPose[] => {
  const list = STORY_POSES.filter((p) => (holy ? keysOf(p, true)?.pose === p : true));
  return sil ? [REST_POSE, ...list] : list;
};
export const storySheetPages = (holy?: boolean, sil?: boolean) => Math.ceil(sheetOrder(holy, sil).length / PER);

const Cell: React.FC<{pose: StoryPose; t: number; i: number; holy?: boolean; sil?: boolean; at: string}> = ({pose, t, i, holy, sil, at}) => {
  const col = i % COLS, row = Math.floor(i / COLS), x0 = col * CELL_W, y0 = TOP + row * CELL_H, gy = y0 + CELL_H - 42;
  const hit = poseHit(pose), tt = at === 'extreme' ? hit + 0.55 : at === 'windup' ? pose.timing.ant * 0.92 : Math.min(t, hit + pose.timing.hold * 0.9);
  const cast = CAST[pose.id] ?? [MAN];
  // keep the whole action inside its cell: shift the figure away from what it reaches for
  const reachR = Math.max(0, (pose.ext.hands?.r?.[0] ?? 0) - 200), far = pose.partner ? pose.partner.x * K * 0.5 : pose.props && /basin|well/.test(pose.props.toString()) ? 62 : reachR * K + ({castNet: 30, prostrate: 84, sowSeed: 30} as Record<string, number>)[pose.id] || reachR * K;
  const cx = x0 + CELL_W / 2 - far + (pose.id === 'struckDown' ? 30 : 0);
  const scene = <StoryScene pose={pose} t={tt} x={cx} groundY={gy} k={K} look={holy ? LORD : sil ? PETER : cast[0]} holy={holy} partnerLook={sil ? PLAIN : cast[1] ?? PLAIN} childLook={CHILD} seed={sil ? 11 : 11 + i * 3} ground={!sil} />;
  return (
    <g>
      <clipPath id={`sp${i}`}><rect x={x0} y={y0} width={CELL_W} height={CELL_H} /></clipPath>
      {!sil && <rect x={x0 + 3} y={y0 + 3} width={CELL_W - 6} height={CELL_H - 6} fill="#EFE3C8" />}
      <g clipPath={`url(#sp${i})`} style={sil ? {filter: 'brightness(0)'} : undefined}>{scene}</g>
      {!sil && <>
        <text x={x0 + 14} y={y0 + 30} fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={19} fill="#1B1611">{pose.title}</text>
        <text x={x0 + 14} y={y0 + 52} fontFamily="Montserrat, sans-serif" fontWeight={700} fontSize={14} fill="#6B4A2A">{pose.verse ?? ''}{pose.thought ? `  ·  “${pose.thought}”` : ''}</text>
        {(pose.quiet || (holy && typeof pose.holy === 'object' && 'quiet' in pose.holy && pose.holy.quiet)) && <text x={x0 + 14} y={y0 + 72} fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={13} fill="#9E2B22">QUIET POSE · frame it close (read from the face)</text>}
      </>}
    </g>
  );
};

export const StoryPoseSheet: React.FC<{page?: number; holy?: boolean; sil?: boolean; at?: 'play' | 'extreme' | 'windup'; only?: string}> = ({page = 0, holy, sil, at = 'play', only}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const t = frame / fps - 0.35;
  if (only) {
    const pose = poseById(only) ?? STORY_POSES[0], cast = CAST[pose.id] ?? [MAN];
    return (
      <AbsoluteFill style={{background: '#EFE3C8'}}>
        <LampstandStyle>
          <svg width={1080} height={1920}>
            <StoryScene pose={pose} t={t} x={540 - (pose.partner ? pose.partner.x * 0.55 : 0)} groundY={1500} k={1.1} look={holy ? LORD : cast[0]} holy={holy} partnerLook={cast[1] ?? PLAIN} childLook={CHILD} />
            <text x={60} y={150} fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={54} fill="#1B1611">{pose.title}</text>
            <text x={60} y={206} fontFamily="Montserrat, sans-serif" fontWeight={700} fontSize={32} fill="#6B4A2A">{pose.verse ?? ''}{pose.thought ? `  ·  “${pose.thought}”` : ''}</text>
          </svg>
        </LampstandStyle>
      </AbsoluteFill>
    );
  }
  const list = sheetOrder(holy, sil), pages = Math.max(1, Math.ceil(list.length / PER));
  const mine = list.slice(page * PER, page * PER + PER);
  return (
    <AbsoluteFill style={{background: sil ? '#FFFFFF' : '#D9C9A8'}}>
      <LampstandStyle>
        <svg width={1080} height={1920}>
          {!sil && <>
            <text x={22} y={46} fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={33} fill="#1B1611">STORY POSES{holy ? ' · for holy figures' : ''} · page {page + 1} of {pages}</text>
            <text x={22} y={78} fontFamily="Montserrat, sans-serif" fontWeight={700} fontSize={18} fill="#6B4A2A">{holy ? 'shown on one model: use only the poses that fit the person and the text (slower, smaller, upright, never startled)' : 'one thought, one clear picture: a wind-up, the extreme, a hold that keeps living'}</text>
          </>}
          {mine.map((p, i) => <Cell key={p.id} pose={p} t={t} i={i} holy={holy} sil={sil} at={at} />)}
        </svg>
      </LampstandStyle>
    </AbsoluteFill>
  );
};
