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
