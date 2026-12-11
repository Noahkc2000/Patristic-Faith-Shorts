import wordsJson from '../data/forgive_words.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlF = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlF.at(p, after);
/* "Why did Jesus have to die? Couldn't God just forgive?" — the owner's OWN voice (PVC "Told By Noah-Me", tightened 45.7 →
   45.6 s, narrator polish chain). Matthew 18:23–27 · Romans 6:23 · Mark 10:45 · Hebrews 2:14–15 · Colossians 2:14.
   Every cut, label, punch-in and sound is keyed to these word times. */
export const T: Times = {
  couldnt: A("Couldn't"), god1: A('God just forgive us?'), forgive1: A('forgive us?'), us1: A('us?'),
  try: A('Try'), yourself: A('yourself.'),
  man: A('man owes'), owes1: A('owes you'), wages1: A("wages in"), silver1: A('silver.'),
  his: A('His hands'), hands: A('hands'), empty: A('empty,'),
  wipe: A('wipe'), tablet1: A('tablet clean.'), clean: A('clean.'),
  walks: A('walks'), free: A('free,'),
  but1: A('but the silver'), silver2: A('silver didn\'t'), vanish: A('vanish.'),
  debt1: A('debt moved'), moved: A('moved'), tablet2: A('tablet onto'), onto: A('onto'), you2: A('you.', 13),
  jesus1: A('Jesus told'), story: A('story.'),
  servant: A('servant'), king1: A('king 10,000'), talents: A('10,000'),
  mountain: A('mountain'), silver3: A('silver,', 19),
  sixty: A('60'), million: A('million'), days: A('days'), wages2: A('wages.', 21),
  king2: A('king forgives'), forgives: A('forgives'), takes: A('takes'), whole: A('whole'), loss: A('loss'), himself: A('himself.'),
  but2: A('But our'), debt2: A('debt isn\'t'), silver4: A('silver.', 26),
  paul: A('Paul'), sin: A('sin'), wage: A('wage,'), death1: A('death.', 30),
  so: A('So forgiving'), someone: A('someone'), take: A('take death.'), death2: A('death.', 33),
  jesus2: A('Jesus said'), give: A('give his'), life: A('life'), ransom: A('ransom'), many: A('many,'),
  but3: A('but Hebrews'), hebrews: A('Hebrews'), into: A('into death'), death3: A('death to'), break: A('break'), power: A('power'),
  god2: A('God did'), forgive2: A('forgive.', 42), cross: A('cross'), costs: A('costs'), forgive3: A('forgive.', 44.5),
};
T.lastWord = tlF.end('forgive.', 44.5);
T.end = Math.round((T.lastWord + 0.4) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff, camera still moving → loop
export const FORGIVE_TOTAL = T.end;
