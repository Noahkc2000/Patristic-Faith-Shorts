/* Bury: the three plans the build checklist asks for at SCRIPT time (steps B5 and B6), written and checked as numbers.
   Run:  npx tsx docs/bury/make_plans.ts      (writes docs/bury/colour_script.json and prints every check)
   Times are from the animatic's ESTIMATED timings (no voice yet): run again when the real word timings exist.
   The plans are for the script as it stands in voiceover/scripts/bury.txt (the ending is the owner's decision, Ultra T27). */
import * as fs from 'fs';
import {act, checkColourScript, describeScript, scriptJson, type ColourScript} from '../../src/engine/light/ColourScript';
import {checkHero, heroBeats, heroSound, type HeroPlan} from '../../src/engine/acting/HeroMoment';
import {checkSpectacle, spectacleTimes, spectacleSound, spectacleCamera, type SpectaclePlan} from '../../src/fx/spectacle/SpectaclePlan';

const DUR = 52.4;
// ---- B5. COLOUR SCRIPT: five acts, each a real change of place, light or weather (never a grade alone)
export const BURY_COLOUR: ColourScript = {video: 'bury', dur: DUR, acts: [
  act('the shore: the request and the hard answer', 0, 6.9, 'lakeBlue', {change: 'first'}),
  act('a funeral in the village, the tomb outside it', 6.9, 21.7, 'noonDust', {change: 'place'}),
  act('the father, alive, in his house by a lamp', 21.7, 31.5, 'lampHush', {change: 'place'}),
  act('the hillside: "seek first"', 31.5, 39.7, 'greenValley', {change: 'place'}),
  act('the grey town: the spiritually dead (colour comes back only in the last second)', 39.7, DUR, 'overcastTrial', {change: 'weather'}),
]};

// ---- B6a. THE HERO MOMENT: the last shot (shots 22-23, 48.2 to 52.4 s). The one who was sent lays a hand on a seated grey
// man's shoulder on "wake". Not a holy figure: Jesus is not in this shot (He sent him in shot 21).
const SHOT0 = 48.2;
export const BURY_HERO: HeroPlan = {
  len: 4.2,
  see: 0.8, head: 0.9, windup: 1.15, go: 1.5,       // he sees the man, the head follows, a breath in, the hand starts
  contact: 2.95, settled: 3.2,                      // the hand lands on the shoulder ("wake"); from src/engine/hands: handOnShoulder
  second: 3.15,                                      // the grey man lifts his head: later, and a different way (up, not out)
  camStart: 0, camArrive: 2.85, nextCut: 4.2,
  sounds: heroSound(2.95, {windup: 1.2}),
};
// ---- B6b. THE ONE SPECTACLE: ON the hero moment. The same grey street takes colour, and the change TRAVELS outward from the
// touched shoulder (never a crossfade). The witness: a second sleeper down the street raises his face 0.2 s before the peak.
export const BURY_SPECTACLE: SpectaclePlan = {
  kind: 'transformation', at: SHOT0 + BURY_HERO.contact,
  why: 'the script says the dead are the spiritually dead and that Jesus sends you to wake them: the grey town wakes',
  turn: 1.25, hold: 0.8, flash: 0.2,   // a 1.1 s turn made the whole beat 2.4 s: under the recipe's 2.5 s floor (it would read as a glitch)
};

const say = (s: string) => console.log(s);
let fails = 0;
const c = checkColourScript(BURY_COLOUR);
say('COLOUR SCRIPT'); describeScript(BURY_COLOUR).forEach((l) => say('  ' + l));
c.fails.forEach((f) => { fails++; say('  FAIL ' + f); }); c.warns.forEach((w) => say('  WARN ' + w)); c.notes.forEach((n) => say('  note ' + n));
say(`  warm share ${c.warm.toFixed(0)} %  ->  ${c.ok ? 'PASS' : 'FAIL'}`);
fs.writeFileSync('docs/bury/colour_script.json', JSON.stringify(scriptJson(BURY_COLOUR), null, 1) + '\n');

const h = checkHero(BURY_HERO), b = heroBeats(BURY_HERO);
say(`HERO MOMENT  ${SHOT0} to ${(SHOT0 + BURY_HERO.len).toFixed(1)} s: set-up ${b.setup} f, action ${b.action} f, settle ${b.settle} f, held ${b.held} f`);
h.forEach((x) => { if (x.lvl === 'FAIL') fails++; say(`  ${x.lvl} ${x.what}`); }); if (!h.length) say('  PASS (no findings)');

const T = spectacleTimes(BURY_SPECTACLE), s = checkSpectacle([BURY_SPECTACLE], {dur: DUR, hero: SHOT0 + BURY_HERO.contact, busy: [45 + 1.75]});
say(`SPECTACLE  ${BURY_SPECTACLE.kind}: quiet beat ${T.hush0.toFixed(2)} s, turn ${T.turn0.toFixed(2)} s, peak ${T.peak.toFixed(2)} s, held to ${T.end.toFixed(2)} s`);
s.forEach((x) => { if (x.level === 'FAIL') fails++; say(`  ${x.level} ${x.rule}: ${x.what}`); }); if (!s.length) say('  PASS (no findings)');
say('  sound: ' + JSON.stringify(spectacleSound(BURY_SPECTACLE)).slice(0, 260));
say('  camera: ' + JSON.stringify(spectacleCamera(BURY_SPECTACLE)).slice(0, 260));
say(fails ? `\n${fails} FAIL` : '\nALL THREE PLANS PASS');
process.exit(fails ? 1 : 0);
