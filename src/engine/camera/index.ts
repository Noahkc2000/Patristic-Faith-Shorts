/* Camera kit (T4 camera upgrade 2026-12-18) — all opt-in; nothing here changes an existing video.
   Lens (focal length ↔ fov, DOF, dolly-zoom solver, projection) · CameraOperator (follow/aim with dead zone, damping,
   look-ahead, lead room) · Moves (push/pull/arc/crane/tilt/dolly-zoom/truck/reveal/whip/rack + landOn timing) · ShotPresets
   (size × angle with lens + meaning, HOLY reverence presets, 180°-safe OTS) · Shake (profiles by cause) · Continuity
   (180°/eyeline/30°/direction/caption-band/coverage checker) · EditRhythm (cut planner from word timings) · CameraFrame
   (roll/whip blur wrapper) · BlockingDiagram (top-down plan). Doc: docs/research/2026-12-18_UPGRADE/04_CAMERA.md */
export * from './Lens';
export * from './Shake';
export * from './CameraOperator';
export * from './Moves';
export * from './ShotPresets';
export * from './Continuity';
export * from './EditRhythm';
export {CameraFrame} from './CameraFrame';
export {BlockingDiagram} from './BlockingDiagram';
/* Mastery 6/7 cinematography (2026-12-18): CameraLanguage (one grammar per video, intensity graph, plan + check) ·
   Rigs (jib/crane reveal, foreground wipe, rack focus + stage DOF, the scale kit). Doc docs/research/MASTERY_2026-12/06_CINEMATOGRAPHY.md */
export * from './CameraLanguage';
export * from './Rigs';
/* Ultra T23 camera round two (2026-12-20): CameraStd (one spring, one shake, exact framing, lens blur, depth planes, fast-move blur,
   long takes, reveals, move reasons) + CameraStdKit (dofChars, Plane, MoveBlur, StdShot). Doc docs/research/ULTRA_2026-12/23b_CAMERA_R2_BUILD.md */
export * from './CameraStd';
export {dofChars, Plane, MoveBlur, StdShot} from './CameraStdKit';
