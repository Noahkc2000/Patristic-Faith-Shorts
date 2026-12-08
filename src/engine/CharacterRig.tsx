/* <CharacterRig> — the BASE character for every Christian-channel scene (owner 2026-12-08, "Cinematic Animation & Polish
   Standards"; skill .claude/skills/apostolic-shorts/SKILL.md). It is <ActingPerson> (same look, same word-keyed acting,
   same reverence guard) with the cinematic life switched ON BY DEFAULT:

   • CONTACT SHADOW — a soft dark oval under the feet (opacity 0.35–0.55) that shrinks, fades and softens with `lift`
     (a jump or a step: pass the feet's height above the ground in px).
   • RIM LIGHT — a 1.5–3 px edge highlight on the side facing the scene's light, tinted to the light (warm #FFB347 /
     cool #7FA6C9 from the surrounding <SceneWrapper>; `rim={false}` to turn off).
   • BREATHING — a steady 3.5 s chest/shoulder cycle (±1.5 % vertical torso scale) on top of the emotion's own breath.
   • BLINKS — every 2.5–5 s, different for each character (seeded); slow 8-frame blinks while sad / exhausted / humbled;
     a rapid 3-frame DOUBLE blink right after a shock or realisation cue.
   • EYE DARTS — the eyes never sit still for more than 1.5 s (tiny 2–3 frame flicks around where the character looks).
   • WEIGHT SHIFTS — every 4–6 s the hips move to the other foot (small shift + lean about the feet; softer on holy figures).
   • FOLLOW-THROUGH — the robe hem and beard trail the body's lean / turns by 3–5 frames on a spring (stiffness 120, damping 14).
   • ANTICIPATION + OVERSHOOT — every pose change dips 3–4 frames the opposite way first and settles with a 2–3 frame
     overshoot (half strength on holy figures: dignified, never jerky).
   Everything can be turned off one by one (shadow, rim, breathe, blinks, darts, weight, follow, snap = false).

   USE (exactly like ActingPerson):
     <CharacterRig look={PETER_ICON} t={t} x={660} y={1720} scale={0.62} flip
       acting={[[-1, 'neutral'], [T.dead, 'shock'], [T.roots + 0.4, 'grief']]} poses={[[T.point, 'pointing']]} />
   In a Stylized3DEnvironment `characters` render function, pass shadow={false} (the 3D floor already draws its shadow). */
import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {ActingPerson, ActingPersonProps, actingAt, Cue} from './FacialActingController';
import {useScene} from './SceneWrapper';
import {blinkAt, dartAt, weightAt, lagOf, contactShadowFor, blurForPlane} from './CinematicLife';

const SLOW_BLINK = new Set(['grief', 'exhaustion', 'humility', 'sad', 'sorrow', 'repose', 'prayerful', 'ashamed', 'anguish']);
const SHOCK_BLINK = new Set(['shock', 'surprised', 'realization']);
const emotionAt = (cues: Cue[], t: number) => {
  let e: string = 'neutral';
  for (const c of [...cues].sort((a, b) => a[0] - b[0])) if (c[0] <= t) e = c[1];
  return e;
};

export type CharacterRigProps = ActingPersonProps & {
  /** feet height above the ground in screen px (jumps, steps) — the shadow stays on the ground */
  lift?: number;
  shadow?: boolean;
  /** contact-shadow darkness (0.35–0.55) */
  shadowOpacity?: number;
  rim?: boolean;
  /** rim width in screen px (1.5–3) */
  rimWidth?: number;
  breathe?: boolean;
  blinks?: boolean;
  darts?: boolean;
  weight?: boolean;
  follow?: boolean;
  snap?: boolean;
  /** optional path of the character over time (screen px) — its speed feeds the robe/beard follow-through */
  motion?: (t: number) => [number, number];
  /** rack-focus plane (0 fore · 1 characters · 2 background) */
  plane?: number;
};

export const CharacterRig: React.FC<CharacterRigProps> = ({
  lift = 0, shadow = true, shadowOpacity = 0.5, rim = true, rimWidth = 2.4, breathe = true, blinks = true, darts = true,
  weight = true, follow = true, snap = true, motion, plane = 1, ...p
}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const scene = useScene();
  const uid = React.useId().replace(/:/g, '');
  const t = p.t ?? frame / fps;
  const seed = p.seed ?? 0;
  const holy = !!p.holy;
  const dir = p.facing ?? (p.flip ? -1 : 1);
  const scale = p.scale ?? 1;
  const [x, y] = motion ? motion(t) : [p.x ?? 0, p.y ?? 0];
  const cues = p.acting;

  // --- eyes ---
  const blink = blinks ? blinkAt(t, `blink${seed}`, {
    fps, slowAt: (tb) => SLOW_BLINK.has(emotionAt(cues, tb)),
    shocks: cues.filter((c) => SHOCK_BLINK.has(c[1])).map((c) => c[0]),
  }) : undefined;
  const dart = darts ? dartAt(t, `dart${seed}`, {fps}) : undefined;

  // --- body ---
  const w = weight ? weightAt(t, `w${seed}`, holy ? 0.6 : 1) : {x: 0, rot: 0};
  let hemLag = 0, beardLag = 0;
  if (follow) {
    const driver = (tt: number) => {
      const o = actingAt(tt, fps, cues, {holy, facing: dir, seed}).out;
      const ws = weight ? weightAt(tt, `w${seed}`, holy ? 0.6 : 1).rot : 0;
      const v = motion ? (motion(tt + 0.5 / fps)[0] - motion(tt - 0.5 / fps)[0]) * fps : 0;   // px/s
      return o.bodyRot + ws + o.tilt * 0.4 + v * 0.012;
    };
    const lag = lagOf(t, driver, {fps});
    const sgn = p.flip ? -1 : 1;                                   // Person mirrors itself when flipped
    hemLag = Math.max(-6, Math.min(6, lag * 1.6)) * sgn;
    beardLag = Math.max(-8, Math.min(8, lag * 2.2)) * sgn;
  }
  const life = {
    ...(p.life ?? {}),
    ...(blink !== undefined ? {blink} : {}),
    ...(dart ? {dart} : {}),
    ...(breathe ? {breathDepth: 1.875, breathPeriod: 3.5} : {}),
    ...(follow ? {hemLag, beardLag} : {}),
    ...(snap ? {gestureSnap: holy ? 0.5 : 1} : {}),
    ...(shadow ? {groundShadow: false} : {}),
  };

  // --- light ---
  const L = scene?.light ?? {color: '#FFB347', angle: 135, strength: 0.8};
  const th = (L.angle * Math.PI) / 180;
  const ox = -Math.cos(th) * rimWidth, oy = Math.sin(th) * rimWidth;   // shift the silhouette AWAY from the light
  const sh = contactShadowFor(lift, {base: shadowOpacity});
  const rx = 150 * scale * (p.build ?? 1) * sh.scale, ry = Math.max(5, rx * 0.2);
  const focusBlur = scene ? blurForPlane(plane, scene.focus) : 0;

  return (
    <g style={{filter: focusBlur > 0 ? `blur(${focusBlur.toFixed(2)}px)` : undefined}}>
      <defs>
        {shadow && (
          <>
            <filter id={`${uid}csb`} x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation={sh.blur * 0.55} /></filter>
            <filter id={`${uid}csc`} x="-50%" y="-200%" width="200%" height="500%"><feGaussianBlur stdDeviation={1 + sh.blur * 0.15} /></filter>
          </>
        )}
        {rim && (
          <filter id={`${uid}rim`} x="-8%" y="-6%" width="116%" height="112%" colorInterpolationFilters="sRGB">
            <feOffset in="SourceAlpha" dx={ox} dy={oy} result="shifted" />
            <feComposite in="SourceAlpha" in2="shifted" operator="out" result="edge" />
            <feGaussianBlur in="edge" stdDeviation={0.5} result="soft" />
            <feFlood floodColor={L.color} floodOpacity={L.strength} />
            <feComposite in2="soft" operator="in" result="lit" />
            <feComposite in="lit" in2="SourceAlpha" operator="in" result="rimIn" />
            <feMerge><feMergeNode in="SourceGraphic" /><feMergeNode in="rimIn" /></feMerge>
          </filter>
        )}
      </defs>
      {shadow && !p.hideBelow && (
        <g>
          {/* soft outer shadow + a darker core right under the feet (where the contact is) */}
          <ellipse cx={x + w.x * scale} cy={y + 2} rx={rx} ry={ry} fill="#0A0705" opacity={sh.opacity * 0.85} filter={`url(#${uid}csb)`} />
          <ellipse cx={x + w.x * scale} cy={y + 1} rx={rx * 0.78} ry={ry * 0.7} fill="#0A0705" opacity={sh.opacity} filter={`url(#${uid}csc)`} />
        </g>
      )}
      <g transform={`translate(${w.x * scale} 0) rotate(${w.rot * dir} ${x} ${y})`} filter={rim ? `url(#${uid}rim)` : undefined}>
        <ActingPerson {...p} x={x} y={y - lift} t={t} life={life} />
      </g>
    </g>
  );
};
