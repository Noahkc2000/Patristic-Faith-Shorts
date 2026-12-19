/* src/engine/motion — opt-in body-motion toolkit (T1 upgrade 2026-12-18). Pure functions of time; nothing here changes
   any existing component. Guide: docs/research/2026-12-18_UPGRADE/01_BODY_MOTION.md. QA comp: MotionUpgradeTest. */
export * as SecondOrder from './SecondOrder';
export * as Inertialize from './Inertialize';
export * as Balance from './Balance';
export * as Gait from './Gait';
export * as PoseGraph from './PoseGraph';
export * as Gesture from './Gesture';
export * as Crowd from './Crowd';
export * as Interaction from './Interaction';
export {follow, follow2, followKeys, followKeys2, SO_PRESETS} from './SecondOrder';
export {poseTrack, poseTrackLanding, inertialize} from './Inertialize';
export {planWalk, walkAt, rigGait, auditWalk, legToFoot} from './Gait';
export {poseAt} from './PoseGraph';
export {gesturePlan, gestureAt, auditGestures} from './Gesture';
export {crowdAt, traitsFor, stagedCrowd} from './Crowd';
export {planHandover, handoverAt, reachCheck, worldToRig, rigToWorld} from './Interaction';
export {weightShift, counterLean, reachLean, rigCOM, balanceFix, supportOf} from './Balance';
// mastery 2026-12-17 (workstream 2): mannerisms + measured turn/reach timing — docs/research/MASTERY_2026-12/02_ARMS_MANNERISMS_BODY.md
export * as Mannerisms from './Mannerisms';
export * as BodyTiming from './BodyTiming';
export {mannerismPlan, mannerismAt, groupMannerisms, auditMannerisms, MANNERISMS, minJerk} from './Mannerisms';
export {lookTurn, reachAt, reachDuration, SIT_STAND} from './BodyTiming';
// Ultra T05 (2026-12-18): how a person turns (eyes, head, then body) for the rig's true turnaround (yaw / bodyYaw)
export {turnAt, turnDuration} from './Turn';
