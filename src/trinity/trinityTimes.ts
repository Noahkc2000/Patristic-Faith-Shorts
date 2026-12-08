import wordsJson from '../data/trinity_words.json';
import mouthJson from '../data/trinity_mouth.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlT = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlT.at(p, after);
/* "What is the Trinity, in one scene?" — owner's Marcus VO (tightened, 51.8 s). Every cut, label, punch-in and sound is
   keyed to these word times. Matthew 3:16–17 · Mark 12:29 · Matthew 28:19. */
export const T: Times = {
  god1: A('God,'), whos1: A("who's talking"), sky: A('sky?'),
  and1: A('And why'), dove1: A('dove landing'), landing: A('landing'),
  this1: A('This is Jesus'), baptism: A('baptism'), jordan: A('Jordan'),
  he1: A('He rises'), rises: A('rises'), water1: A('water.'),
  spirit1: A('The Spirit of'), comes: A('comes down'), dove2: A('dove,'),
  voice1: A('and a voice'), says: A('says,'), quote: A('"This'), beloved: A('beloved'), son1: A('Son."'),
  count: A('Count'), son2: A('Son in'), spirit2: A('Spirit,'), dove3: A('dove,', 20), father1: A('Father,'), voice2: A('voice,', 22),
  all: A('all three'), three1: A('three at'), once: A('once.'),
  so1: A("So who's"), talking2: A('talking?', 26), father2: A('Father to'), son3: A('Son.', 28),
  thats: A("That's why"), water2: A('water,', 30), ice: A('ice,'), steam: A('steam'), fit: A('fit.'),
  here: A('Here,'), nobody: A('nobody'), turns: A('turns.'),
  but: A('But Jesus'), taught: A('taught'), one1: A('one.', 37),
  so2: A('So are'), three2: A('three gods?'), gods: A('gods?'),
  later: A('Later,'), baptize: A('baptize'), inThe: A('in the name'), name1: A('name of'), fatherQ: A('Father and'), sonQ: A('Son and'), holy: A('Holy'), spiritQ: A('Spirit.', 46),
  not: A('Not names,'), names: A('names,'), one2: A('one name,'), name2: A('name,', 49),
  because: A('because'), three3: A('three are'), one3: A('one God.'), godLast: A('God.', 51),
};
T.lastWord = tlT.end('God.', 51);
T.end = Math.round((T.lastWord + 0.45) * FPS) / FPS;   // HIDDEN ENDING: cut 0.45 s after the payoff, camera still moving → loop
export const TRINITY_TOTAL = T.end;

/* lip sync — ONLY Christ, ONLY while His own words are quoted (Matthew 28:19). Everyone else's mouth stays closed
   (the Father's voice at the baptism is a voice from heaven — no mouth anywhere). */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => {
  let lo = 0, hi = CUES.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (t < CUES[m].start) hi = m - 1; else if (t >= CUES[m].end) lo = m + 1; else return CUES[m].value;
  }
  return 'X';
};
export const christLip = (t: number) => (t >= T.inThe - 0.05 && t <= tlT.end('Spirit.', 46) + 0.05 ? cueAt(t) : 'X');
