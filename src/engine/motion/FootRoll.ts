/* HOW A FOOT ROLLS AND A KNEE GIVES IN A STEP (stage 2, 2026-12-25). Pure functions, read only by the jointed bare leg
   (`legLook: 'jointed'`, src/characters/Person.tsx). The older `pitch` of a planned foot jumps at lift-off and at landing
   (20 to 0 and 0 to -12 degrees in one frame): nobody could see it on the sliver of shoe under a robe, on a bare leg it is a
   flick. These two are smooth through the whole step.
     tilt  degrees, the rig's sign: - = toes up (the heel lands first), + = heel up (the push-off). Turned about the part of
           the shoe that is on the ground, so a planted foot does not slide.
     give  rig units by which the leg is shorter than straight, besides what the hips and the lift already do: the knee yields
           a little as the weight comes on, and bends again as the heel leaves the ground. */
const c01 = (x: number) => Math.max(0, Math.min(1, x));
const sm = (x: number) => { const u = c01(x); return u * u * (3 - 2 * u); };
export const STRIKE = -13, PUSH = 32;
/** `q` = how far through its time on the ground (0 lands .. 1 leaves) or, with `air`, through its time in the air */
export function footRoll(q: number, air: boolean): {tilt: number; give: number} {
  if (air) return {tilt: PUSH + (STRIKE - PUSH) * sm(q / 0.94), give: 9 + 12 * Math.sin(Math.PI * c01(q / 0.78)) ** 2 - 9 * sm((q - 0.25) / 0.6)};
  return {tilt: STRIKE * (1 - sm(q / 0.18)) + PUSH * sm((q - 0.55) / 0.45), give: 2 * Math.sin(Math.PI * c01(q / 0.4)) ** 2 + 9 * sm((q - 0.66) / 0.34)};
}
