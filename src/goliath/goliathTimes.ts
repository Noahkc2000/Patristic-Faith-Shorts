import wordsJson from '../data/goliath_words.json';
import recutJson from '../data/goliath_recut_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlG = new Timeline(wordsJson as Word[], FPS);
export const wordsG = wordsJson as Word[];
const A = (p: string, after = 0) => tlG.at(p, after);
/* "David vs Goliath: the spot the armor missed" — Marcus (eleven_v4, take a, 2026-12-17). Edits: the "Bronze leg guards." line
   cut out inside its own silence, pauses capped at 0.30 s with tools/voice_edit_clean.py (no time-stretch). Sources:
   docs/goliath/claims.md. Every cut, label and sound is keyed to these word times. */
export const T: Times = {
  goliath1: A('Goliath wore'), hundred: A('hundred'), pounds: A('pounds'), bronze1: A('bronze armor.'), armor1: A('armor.'),
  one1: A('One stone'), found: A('found'), spot1: A('spot it'), missed: A('missed.'),
  helmet: A('A bronze helmet.'), helmetW: A('helmet.'), iron: A('An iron'), spear: A('spear tip,'), fifteen: A('fifteen'), poundsB: A('pounds.', 8),
  forty: A('For forty'), days: A('days,'), dared: A('dared'), israel: A('Israel'), oneman: A('one man.'),
  nobody: A('Nobody went.'), went: A('went.'),
  then: A('Then a young'), shepherd: A('shepherd'), david1: A('David showed'), showed: A('showed up.'),
  king: A('King Saul'), armorS: A('armor on'), took: A('David took'), off: A('it off.'),
  chose: A('He chose'), sling1: A('sling and'), five: A('five smooth'), stones: A('stones.'),
  scoffed: A('Goliath scoffed:'), dog: A('Am I a dog,'), sticks: A('sticks?'),
  but1: A('But a sling'), nostick: A('no stick.'),
  best: A("Israel's best"), slingers: A('slingers'), hair: A('hair'), miss: A('not miss.'),
  all: A('And all that'), left: A('left one'), bare: A('bare:'), forehead: A('his forehead.'), foreheadW: A('forehead.'),
  sank: A('The stone sank'), sankW: A('sank'), giant: A('The giant fell'), fell: A('fell'), face: A('face.'),
  never: A('But David never'), thanked: A('thanked'), slingW: A('sling.', 40),
  already: A("He'd already"), why: A('why...'),
  battle: A('"The battle'), lords: A("Lord's.\""),
};
T.lastWord = tlG.end("Lord's.\"");
T.end = Math.round((T.lastWord + 0.42) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff, camera still moving → loop
export const GOLIATH_TOTAL = T.end;

/* THE RE-CUT'S VOICE (owner 2026-12-21: David walks in bare-headed and then "took it off": "doesnt make sense its not
   consistant"). Two sentences were voiced again (Marcus, eleven_v4) and spliced into the same slot inside measured silence, so
   every other word is where it was: "King Saul gave him his own armor. David wouldn't wear it." (1 Sam 17:38-39). The
   published comp keeps wordsG / T; only the re-cut reads these. */
export const tlR = new Timeline(recutJson as Word[], FPS);
export const TR = {
  king: tlR.at('King Saul'), gave: tlR.at('gave him'), armor: tlR.at('armor.', 15), armorEnd: tlR.end('armor.', 15),
  david: tlR.at("David wouldn't"), wouldnt: tlR.at("wouldn't"), wear: tlR.at('wear it.'), wearEnd: tlR.end('wear it.'),
};
