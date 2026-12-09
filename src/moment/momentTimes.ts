import wordsJson from '../data/moment_words.json';
import mouthJson from '../data/moment_mouth.json';
import {Timeline, Word} from '../lib/timing';
import {FPS} from '../theme';

export type Times = Record<string, number>;
export type ShotProps = {t: number; T: Times};
export const tlM = new Timeline(wordsJson as Word[], FPS);
const A = (p: string, after = 0) => tlM.at(p, after);
/* "What happens the moment you die?" — owner's Marcus VO (tightened, 41.1 s). Luke 23:42–43 · 2 Corinthians 5:8 ·
   John 5:28–29 · 1 Corinthians 15. Every cut, label, punch-in and sound is keyed to these word times. */
export const T: Times = {
  jesus1: A('Jesus, remember'), remember: A('remember'), me: A('me.'),
  criminal: A('criminal'), dying: A('dying'), cross1: A('cross beside'), beside: A('beside'), jesus2: A('Jesus', 4.9),
  hours: A('Hours'), live: A('live.'),
  what: A('What happens'), moment1: A('moment he'), dies: A('dies?'),
  jesus3: A('Jesus told'), told: A('told'), today1: A('"Today'), with1: A('with me'), paradise1: A('paradise."'),
  not1: A('Not someday'), someday: A('someday,'), today2: A('today.', 14.5),
  paul: A('Paul,'), apostle: A('apostle,'), same: A('same,'),
  away: A('"Away'), body1: A('body,'), home: A('home'), lord: A('Lord."'),
  so: A('So the'), moment2: A('moment you'), die: A('die in'), christ: A('Christ,'), with2: A('with him.'),
  but: A('But the'), thiefs: A("thief's"), body2: A('body stayed'), stayed: A('stayed'), cross2: A('cross,', 26),
  and: A('and God'), god: A('God'), done: A('done'),
  three: A('Three'), days: A('days'), later: A('later,'), jesuss: A("Jesus's"), body3: A('body walked'), walked: A('walked'), tomb: A('tomb.'),
  he: A('He promised'), promised: A('promised'), ours: A('ours'), follow: A('follow.'),
  paradise2: A('Paradise is'), end1: A('end.'),
  the: A('The body you'), body4: A('body you'), leave: A('leave'), behind: A('behind'), coming: A('coming'), back: A('back.'),
};
T.lastWord = tlM.end('back.', 40);
T.end = Math.round((T.lastWord + 0.4) * FPS) / FPS;   // HIDDEN ENDING: cut 0.4 s after the payoff, camera still moving → loop
export const MOMENT_TOTAL = T.end;

/* lip sync — only the quoted speaker, only during their own quoted words:
   the criminal "Jesus, remember me." · Christ "Today you will be with me in paradise." · Paul "Away from the body, at home with
   the Lord." (read aloud as he writes). Everyone else's mouth stays closed. */
const CUES = (mouthJson as {mouthCues: {start: number; end: number; value: string}[]}).mouthCues;
const cueAt = (t: number) => {
  let lo = 0, hi = CUES.length - 1;
  while (lo <= hi) {
    const m = (lo + hi) >> 1;
    if (t < CUES[m].start) hi = m - 1; else if (t >= CUES[m].end) lo = m + 1; else return CUES[m].value;
  }
  return 'X';
};
const span = (a: number, b: number) => (t: number) => (t >= a - 0.04 && t <= b + 0.04 ? cueAt(t) : 'X');
export const thiefLip = span(T.jesus1, tlM.end('me.', 1));
export const christLip = span(T.today1, tlM.end('paradise."', 12));
export const paulLip = span(T.away, tlM.end('Lord."', 20));
