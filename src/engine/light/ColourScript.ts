/* COLOUR SCRIPT (Ultra T21): the colour plan of a whole video, written BEFORE any scene is built and checked as numbers.

   A colour script is 3 to 5 ACTS. Each act says where and when it is (that is what makes its colour), which hue family
   leads, how warm it is and how bright. The check refuses a video that sits in one colour, and refuses an "arc" that is
   only a filter: an act changes colour because the HOUR, the PLACE, the WEATHER, the LIGHT or the COSTUME changes.

     const script: ColourScript = {video: 'jairus', dur: 48, acts: [
       act('road',  0, 11, 'noonDust',  {change: 'first'}),
       act('house', 11, 27, 'lampGrief', {change: 'place'}),
       act('room',  27, 40, 'lampHush',  {change: 'light'}),
       act('door',  40, 48, 'dawnHope',  {change: 'hour'})]};
     const r = checkColourScript(script);          // r.fails must be empty
     writeFile('docs/jairus/colour_script.json', JSON.stringify(scriptJson(script)));   // tools/qa_hue.py --script reads it

   House numbers (research file 21, sections 9 to 11; nobody publishes these, so they are ours): leading family at most
   60 % of an act, second 15 to 35 %, accent at most 10 %; neighbouring acts differ by family, or by 25 points of warm
   share, or by 12 points of brightness; no family above 60 % of the whole video; warm at most 75 %; at least one act
   that is at least 25 % cool or neutral. Pure functions, no drawing. */
import type {LightKind} from './LightPlan';

export type HueFamily = 'red' | 'orange-brown' | 'yellow-olive' | 'green' | 'cyan-blue' | 'purple' | 'neutral';
export const WARM_FAMILIES: HueFamily[] = ['red', 'orange-brown', 'yellow-olive'], COOL_FAMILIES: HueFamily[] = ['green', 'cyan-blue', 'purple'];
/** what really changes between this act and the one before it. 'grade' is refused: a filter cannot make an arc. */
export type ActChange = 'first' | 'hour' | 'place' | 'weather' | 'light' | 'costume' | 'grade';

export type ColourAct = {
  id: string; from: number; to: number;
  /** the light of this act (it decides the light plan) and the Pro Look grade that suits it */
  light: LightKind; grade: string;
  /** shares of the coloured picture, 0..1 */
  dominant: {family: HueFamily; share: number}; second: {family: HueFamily; share: number}; accent?: {family: HueFamily; share: number; what: string};
  /** share of the picture that is warm (0..100) and how bright the act is on average (0..100) */
  warm: number; value: number;
  change: ActChange; why?: string;
};
export type ColourScript = {video: string; dur: number; acts: ColourAct[]};

/** Starting points: a place and hour that really exist, with the colour they really give. Change the numbers to fit the set. */
export const ACT_KITS = {
  dawnHope: {light: 'lowSun', grade: 'dawn', dominant: {family: 'orange-brown', share: 0.42}, second: {family: 'cyan-blue', share: 0.3}, warm: 58, value: 62, why: 'first light: warm low sun, long cool shadows'},
  // measured on the Jerusalem street set at noon: our limestone reads as orange-brown (hue 30 to 40), not yellow
  noonDust: {light: 'sun', grade: 'noon', dominant: {family: 'orange-brown', share: 0.46}, second: {family: 'cyan-blue', share: 0.26}, warm: 72, value: 70, why: 'high sun on pale limestone and dust under a blue sky'},
  goldenGlory: {light: 'lowSun', grade: 'golden', dominant: {family: 'orange-brown', share: 0.55}, second: {family: 'yellow-olive', share: 0.22}, warm: 82, value: 60, why: 'the last hour of sun: everything it touches turns gold'},
  greenValley: {light: 'sun', grade: 'clean', dominant: {family: 'green', share: 0.44}, second: {family: 'cyan-blue', share: 0.28}, warm: 26, value: 64, why: 'spring grass and a clear sky (Galilee, February to April)'},
  lakeBlue: {light: 'sun', grade: 'clean', dominant: {family: 'cyan-blue', share: 0.56}, second: {family: 'orange-brown', share: 0.2}, warm: 28, value: 66, why: 'open water and sky; the boat and the people are the warm note'},
  overcastTrial: {light: 'overcast', grade: 'grief', dominant: {family: 'neutral', share: 0.5}, second: {family: 'cyan-blue', share: 0.28}, warm: 22, value: 52, why: 'a covered sky: no shadows, little colour'},
  stormJudgment: {light: 'overcast', grade: 'storm', dominant: {family: 'cyan-blue', share: 0.5}, second: {family: 'neutral', share: 0.3}, warm: 14, value: 36, why: 'storm cloud and rain: dark, cold, low contrast'},
  duskGrief: {light: 'dusk', grade: 'dusk', dominant: {family: 'purple', share: 0.4}, second: {family: 'cyan-blue', share: 0.32}, warm: 24, value: 40, why: 'after sunset: the sky still lights the ground, the colour drains out'},
  nightFear: {light: 'moon', grade: 'night', dominant: {family: 'cyan-blue', share: 0.58}, second: {family: 'purple', share: 0.2}, warm: 10, value: 26, why: 'moonlight: blue, dim, hard shadows'},
  nightFire: {light: 'fire', grade: 'night', dominant: {family: 'cyan-blue', share: 0.46}, second: {family: 'orange-brown', share: 0.3}, warm: 34, value: 30, why: 'a fire in the dark: a small warm island in a blue night'},
  lampHush: {light: 'lamp', grade: 'lamp', dominant: {family: 'orange-brown', share: 0.56}, second: {family: 'red', share: 0.2}, warm: 84, value: 38, why: 'an oil lamp in a small room: warm, dim, close'},
  lampGrief: {light: 'lamp', grade: 'grief', dominant: {family: 'orange-brown', share: 0.4}, second: {family: 'neutral', share: 0.34}, warm: 56, value: 30, why: 'one lamp in a house of mourning: most of the room is in the dark'},
  tombCold: {light: 'window', grade: 'grief', dominant: {family: 'neutral', share: 0.48}, second: {family: 'cyan-blue', share: 0.3}, warm: 20, value: 34, why: 'cut rock lit only from the doorway'},
  holyLight: {light: 'sun', grade: 'holy', dominant: {family: 'yellow-olive', share: 0.44}, second: {family: 'neutral', share: 0.34}, warm: 60, value: 82, why: 'light from behind the whole figure: pale gold and white'},
} satisfies Record<string, Pick<ColourAct, 'light' | 'grade' | 'dominant' | 'second' | 'warm' | 'value' | 'why'>>;
export type ActKit = keyof typeof ACT_KITS;

/** one act from a kit */
export const act = (id: string, from: number, to: number, kit: ActKit, o: Partial<ColourAct> & {change: ActChange}): ColourAct => ({id, from, to, ...ACT_KITS[kit], ...o} as ColourAct);

export type ScriptCheck = {ok: boolean; fails: string[]; warns: string[]; notes: string[]; whole: Record<string, number>; warm: number};

/** two neighbouring acts are different enough to SEE on a phone */
export const actsDiffer = (a: ColourAct, b: ColourAct) => a.dominant.family !== b.dominant.family || Math.abs(a.warm - b.warm) >= 25 || Math.abs(a.value - b.value) >= 12;

export function checkColourScript(s: ColourScript): ScriptCheck {
  const fails: string[] = [], warns: string[] = [], notes: string[] = [], A = s.acts;
  if (A.length < 3 || A.length > 5) (s.dur < 30 && A.length === 2 ? warns : fails).push(`${A.length} acts: a Short carries 3 to 5 (fewer reads as one colour, more is too quick to see)`);
  A.forEach((a, i) => {
    const len = a.to - a.from, tag = `act ${i + 1} "${a.id}"`;
    if (len < 3) fails.push(`${tag} lasts ${len.toFixed(1)} s: under 3 s nobody sees a colour`);
    if (i === 0 ? Math.abs(a.from) > 0.01 : Math.abs(a.from - A[i - 1].to) > 0.01) fails.push(`${tag} starts at ${a.from} s but the one before ends at ${i ? A[i - 1].to : 0} s: no gaps, no overlaps`);
    if (a.dominant.share > 0.6) fails.push(`${tag}: ${a.dominant.family} is ${(a.dominant.share * 100).toFixed(0)} % of the act (60 % is the most; leave room for a second colour)`);
    if (a.dominant.share < 0.34) warns.push(`${tag}: no family leads (${(a.dominant.share * 100).toFixed(0)} %): the act will look busy`);
    if (a.second.share < 0.15 || a.second.share > 0.35) fails.push(`${tag}: the second family is ${(a.second.share * 100).toFixed(0)} % (15 to 35 %)`);
    if (a.second.family === a.dominant.family) fails.push(`${tag}: the second family is the same as the first`);
    if (a.accent && a.accent.share > 0.1) fails.push(`${tag}: the accent is ${(a.accent.share * 100).toFixed(0)} % (10 % at most, or it is not an accent)`);
    if (a.accent && (a.accent.family === a.dominant.family || a.accent.family === a.second.family)) warns.push(`${tag}: the accent is a family the act already uses, so it will not stand out`);
    if (i > 0 && a.change === 'grade') fails.push(`${tag}: its colour changes only by a grade. A filter cannot make an arc: change the hour, the place, the weather, the light or the costume`);
    if (i > 0 && a.change === 'first') fails.push(`${tag}: say what changes from the act before (hour, place, weather, light or costume)`);
    if (i > 0 && !actsDiffer(A[i - 1], a)) fails.push(`${tag} looks like the act before it: same leading family (${a.dominant.family}), warm share within 25 points (${A[i - 1].warm} and ${a.warm}), brightness within 12 (${A[i - 1].value} and ${a.value})`);
    if (a.value < 22) warns.push(`${tag}: brightness ${a.value} is very dark for a phone outdoors; the face still has to reach the phone floor`);
  });
  if (Math.abs((A[A.length - 1]?.to ?? 0) - s.dur) > 0.5) fails.push(`the acts end at ${A[A.length - 1]?.to} s but the video is ${s.dur} s`);
  // the whole video, weighted by time
  const whole: Record<string, number> = {}; let warm = 0, tot = 0;
  for (const a of A) { const len = Math.max(0, a.to - a.from); tot += len; warm += a.warm * len;
    for (const p of [a.dominant, a.second, ...(a.accent ? [a.accent] : [])]) whole[p.family] = (whole[p.family] ?? 0) + p.share * len; }
  for (const k of Object.keys(whole)) whole[k] /= tot || 1;
  warm /= tot || 1;
  const top = Object.entries(whole).sort((x, y) => y[1] - x[1])[0];
  if (top && top[1] > 0.6) fails.push(`${top[0]} is ${(top[1] * 100).toFixed(0)} % of the whole video (60 % at most)`);
  if (warm > 75) fails.push(`the video is ${warm.toFixed(0)} % warm (75 % at most): give one act a cool or neutral place or hour`);
  if (!A.some((a) => a.warm <= 75 && [a.dominant, a.second].filter((p) => COOL_FAMILIES.includes(p.family) || p.family === 'neutral').reduce((n, p) => n + p.share, 0) >= 0.25)) fails.push('no act is at least 25 % cool or neutral');
  const vs = A.map((a) => a.value); if (vs.length && Math.max(...vs) - Math.min(...vs) < 18) warns.push(`brightness only moves ${(Math.max(...vs) - Math.min(...vs)).toFixed(0)} points across the video: plan one clearly darker or brighter act`);
  const peak = A.reduce((m, a) => (a.value > m.value ? a : m), A[0]); if (peak) notes.push(`brightest act: "${peak.id}" (${peak.value}). The payoff usually belongs in or just after it.`);
  notes.push(`whole video: ${Object.entries(whole).sort((x, y) => y[1] - x[1]).map(([k, v]) => `${k} ${(v * 100).toFixed(0)} %`).join(', ')}; warm ${warm.toFixed(0)} %`);
  return {ok: fails.length === 0, fails, warns, notes, whole, warm};
}

/** the act a moment belongs to */
export const actAt = (s: ColourScript, t: number) => s.acts.find((a) => t >= a.from && t < a.to) ?? s.acts[s.acts.length - 1];
/** the file tools/qa_hue.py --script reads */
export const scriptJson = (s: ColourScript) => ({video: s.video, dur: s.dur, acts: s.acts.map((a) => ({id: a.id, from: a.from, to: a.to, light: a.light, dominant: a.dominant.family, second: a.second.family, warm: a.warm, value: a.value, change: a.change}))});
/** the script in plain words, one line an act */
export const describeScript = (s: ColourScript) => s.acts.map((a, i) => `${i + 1}. ${a.from}-${a.to} s "${a.id}": ${a.light} light, ${a.dominant.family} leads (${(a.dominant.share * 100).toFixed(0)} %) with ${a.second.family}, ${a.warm} % warm, brightness ${a.value}${i ? `; changes by ${a.change}` : ''}`);
