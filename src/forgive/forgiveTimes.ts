import wordsJson from '../data/forgive_words.json';
import wordsV1 from '../data/forgive_words_v1.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlF = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlF.at(p, after);
/* "Why did Jesus have to die? Couldn't God just forgive?" — v10: MARCUS (ElevenLabs v4, owner choice 2026-12-12; tightened 54.5 → 49.2 s). Earlier: the owner's OWN voice (PVC "Told By Noah-Me"; v2 take 2026-12-11:
   the slowest of 6 clean takes, NOT time-stretched (owner: the stretched v3 sounded smeared) — 179 → 169 wpm,
   polish chain, tightened 49.2 → 48.3 s). Matthew 18:23–27 · Romans 6:23 · Mark 10:45 · Hebrews 2:14–15 · Colossians 2:14.
   Every cut, label, punch-in and sound is keyed to these word times. */
/* W(old): the scenes' camera keys and ramps were written against the v1 voice's seconds. W maps any v1 second to the SAME
   moment in the current voice (piecewise-linear, word start → word start), so every move still lands on its word. */
const OLD = (wordsV1 as Word[]).map((w) => w.start), NEW = (wordsJson as Word[]).map((w) => w.start);
export const W = (old: number): number => {
  if (OLD.length !== NEW.length) return old;
  if (old <= OLD[0]) return old - OLD[0] + NEW[0];
  for (let i = 1; i < OLD.length; i++) if (old <= OLD[i]) {
    const k = (old - OLD[i - 1]) / (OLD[i] - OLD[i - 1]);
    return NEW[i - 1] + k * (NEW[i] - NEW[i - 1]);
  }
  const vEnd = (wordsV1 as Word[])[OLD.length - 1].end, nEnd = (wordsJson as Word[])[NEW.length - 1].end;
  return old <= vEnd ? NEW[NEW.length - 1] + (old - OLD[OLD.length - 1]) * (nEnd - NEW[NEW.length - 1]) / (vEnd - OLD[OLD.length - 1]) : nEnd + (old - vEnd);
};
export const T: Times = {
  couldnt: A("Couldn't"), god1: A('God just forgive us?'), forgive1: A('forgive us?'), us1: A('us?'),
  try: A('Try'), yourself: A('yourself.'),
  man: A('man owes'), owes1: A('owes you'), wages1: A("wages in"), silver1: A('silver.'),
  his: A('His hands'), hands: A('hands'), empty: A('empty,'),
  wipe: A('wipe'), tablet1: A('tablet clean.'), clean: A('clean.'),
  walks: A('walks'), free: A('free,'),
  but1: A('but the silver'), silver2: A('silver didn\'t'), vanish: A('vanish.'),
  debt1: A('debt moved'), moved: A('moved'), tablet2: A('tablet onto'), onto: A('onto'), you2: A('you.', 14),
  jesus1: A('Jesus told'), story: A('story.'),
  servant: A('servant'), king1: A('king 10,000'), talents: A('10,000'),
  mountain: A('mountain'), silver3: A('silver,', 19),
  sixty: A('60'), million: A('million'), days: A('days'), wages2: A('wages.', 21.5),
  king2: A('king forgives'), forgives: A('forgives'), takes: A('takes'), whole: A('whole'), loss: A('loss'), himself: A('himself.'),
  but2: A('But our'), debt2: A('debt isn\'t'), silver4: A('silver.', 27),
  paul: A('Paul'), sin: A('sin'), wage: A('wage,'), death1: A('death.', 30),
  so: A('So forgiving'), someone: A('someone'), take: A('take death.'), death2: A('death.', 34),
  jesus2: A('Jesus said'), give: A('give his'), life: A('life'), ransom: A('ransom'), many: A('many,'),
  but3: A('but Hebrews'), hebrews: A('Hebrews'), into: A('into death'), death3: A('death to'), break: A('break'), power: A('power'), over: A('over us.'),
  god2: A('God did'), forgive2: A('forgive.', 43), cross: A('cross'), costs: A('costs'), forgive3: A('forgive.', 46.5),
};
T.lastWord = tlF.end('forgive.', 46.5);
T.end = Math.round((T.lastWord + 0.4) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff, camera still moving → loop
export const FORGIVE_TOTAL = T.end;
