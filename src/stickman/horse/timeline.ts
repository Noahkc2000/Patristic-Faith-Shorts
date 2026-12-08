/* "The Horse That Could Count" (Clever Hans, Berlin 1904–07) — beat timeline. Voice: the owner's PVC (s50), pauses over
   0.40 s cut to 0.30 s (59.1 s), the pause after "three right." kept (0.44 s) as the silence drop.
   Claims: NYT 4 Sept 1904; Hans Commission report 12 Sept 1904 (13 members incl. a circus manager); Pfungst, "Das Pferd des
   Herrn von Osten" (1907; Eng. "Clever Hans", 1911): 31 trials without knowledge, 3 correct; questioners' head movements. */
import type {Timeline, Word} from '../timeline';
import words from '../../data/stick_horse_words.json';
import {Act1 as A} from './scenes/Act1';
import {Act2 as B} from './scenes/Act2';
import {Act3 as C} from './scenes/Act3';

export const TIMELINE: Timeline = {
  name: 'stick_horse',
  words: words as Word[],
  endPad: 0.3,
  audio: 'stickman/horse/voice.mp3',
  beats: [
    {id: 'b01', word: 'this', key: 'maths', action: 'frame 1: hoof slams (dust, click); slate 3+2; experts lean in; punch on Hans', scene: A.B01Hook, camera: 'MS low · punch', emotion: 'shocked'},
    {id: 'b02', word: 'and', key: "can't", action: 'experts inspect hoof/ear/tail with magnifiers; turn and shrug on "can\'t"', scene: A.B02Inspect, camera: 'WS · push'},
    {id: 'b03', word: 'berlin', action: 'WHIP to the whole yard from above; BERLIN · 1904; counter resets', scene: A.B03Berlin, camera: 'WS high · whip'},
    {id: 'b04', word: 'a', key: 'hans', after: 5, action: 'von Osten points at the slate; name tag VON OSTEN; HANS tag pops', scene: A.B04Teacher, camera: 'MS · push'},
    {id: 'b05', word: 'if', key: 'friday', action: 'calendar: 8 under TUE circled, FRI ?; Hans leans in from the right', scene: A.B05Calendar, camera: 'ECU insert · punch'},
    {id: 'b06', word: 'hans', key: '11', after: 11, action: '11 taps (impacts), tally strokes chalk on', scene: A.B06Taps, camera: 'MS low · tap shakes'},
    {id: 'b07', word: 'correct', action: '11 lands under FRI + tick; carrot reward', scene: A.B07Correct, camera: 'CU · punch'},
    {id: 'b08', word: 'he', key: 'fractions', after: 13.5, action: 'slate 2/5 + 1/2 = 9/10 writes on as he taps', scene: A.B08Fractions, camera: 'MS · push'},
    {id: 'b09', word: 'he', key: 'time', after: 15, action: 'pocket watch swings at 3:00; his eye follows; 3 taps', scene: A.B09Time, camera: 'ECU · push'},
    {id: 'b10', word: 'new', key: 'papers', action: 'NYT front page spins in and slaps down; RECEIPT', scene: A.B10Paper, camera: 'insert · impact'},
    {id: 'b11', word: 'so', key: 'sends', action: 'the commission walks in through the arch; STAMP DECISION 1', scene: B.B11Experts, camera: 'WS · push'},
    {id: 'b12', word: 'even', key: 'circus', after: 20, action: 'circus manager steps in, magnifier up to his eye on "spot"; tag', scene: B.B12Circus, camera: 'MS · punch'},
    {id: 'b13', word: 'strangers', action: 'a woman + workman ask with the slate; von Osten not there', scene: B.B13Strangers, camera: 'MS wide · push'},
    {id: 'b14', word: 'hans', key: 'right', after: 24, action: '7 taps, tick on "right", commission shocked, a hat lifts', scene: B.B14Right, camera: 'low angle · punch'},
    {id: 'b15', word: 'their', key: 'no', after: 26, action: 'commission report; NO TRICK stamp slams; RECEIPT', scene: B.B15Verdict, camera: 'insert · impact'},
    {id: 'b16', word: 'reasonable', action: 'micro-stillness, then the professor\'s deadpan nod; DECISION 1 graded ✓', scene: B.B16Reasonable, camera: 'CU · still + punch'},
    {id: 'b17', word: 'then', key: 'pfungst', action: 'Pfungst walks in with a notebook; name tag', scene: B.B17Pfungst, camera: 'MS · push'},
    {id: 'b18', word: 'changes', key: 'one', action: 'ECU: one finger up on "one"; STAMP DECISION 2', scene: B.B18One, camera: 'ECU · punch'},
    {id: 'b19', word: 'two', key: 'whisper', after: 31.5, action: 'von Osten + Pfungst whisper; two hidden-number bubbles', scene: C.B19Whisper, camera: 'MS · push'},
    {id: 'b20', word: 'neither', key: 'total', action: 'both shrug at each other; TOTAL = ?', scene: C.B20Total, camera: 'two-shot · punch'},
    {id: 'b21', word: 'hans', key: 'taps', after: 35, action: 'ECU hoof strikes the cobbles; counter clicks', scene: C.B21Hoof, camera: 'ECU · tap shakes'},
    {id: 'b22', word: 'and', key: 'taps', after: 36.5, action: 'the men watch, Hans taps on', scene: C.B22Taps2, camera: 'MS · push'},
    {id: 'b23', word: 'and', key: 'keeps', after: 37.5, action: 'wide Dutch tilt: counter runs on (STOP WHERE?), men worried', scene: C.B23Keeps, camera: 'WS · Dutch roll'},
    {id: 'b24', word: '31', action: '31 tries fill the grid; RECEIPT Pfungst 1907', scene: C.B24Tries, camera: 'graphic · push'},
    {id: 'b25', word: 'three', key: 'three', after: 40, action: '28 go red, 3 green; DECISION 2 graded; then the silence drop (still)', scene: C.B25Three, camera: 'graphic · punch + still', hold: true},
    {id: 'b26', word: 'hans', key: 'count', after: 41, action: 'near-monochrome close-up, slow blink at us', scene: C.B26Cant, camera: 'CU · push + punch', emotion: 'neutral'},
    {id: 'b27', word: "he's", key: 'watching', action: 'Hans eye ECU, dotted sight-line to von Osten\'s face', scene: C.B27Watching, camera: 'ECU → pull'},
    {id: 'b28', word: 'as', key: 'lean', after: 44, action: 'taps 1–4; von Osten leans in on "lean"', scene: C.B28Lean, camera: 'MS · push'},
    {id: 'b29', word: 'on', key: 'lifts', after: 46.5, action: '6th tap: his head lifts a hair; yellow ring + arrow', scene: C.B29Lift, camera: 'CU · punch'},
    {id: 'b30', word: 'hans', key: 'stops', after: 49, action: 'hoof stays down, impact; 6 ✓', scene: C.B30Stops, camera: 'MS · impact + pull'},
    {id: 'b31', word: 'nobody', key: 'doing', action: 'four askers in a row, a lift arrow pops on each in turn', scene: C.B31Nobody, camera: 'WS · push'},
    {id: 'b32', word: 'even', key: 'pfungst', after: 51.8, action: 'Pfungst asks 3+2, tries to stay still, head lifts on 5; STAMP DECISION 3', scene: C.B32Self, camera: 'MS · punch'},
    {id: 'b33', word: 'and', key: 'secret', after: 53, action: 'facepalm; notebook "head lifts = Hans stops! (me too)"', scene: C.B33Secret, camera: 'MCU · punch'},
    {id: 'b34', word: 'the', key: 'trick', after: 54.5, action: 'high angle: commission swarming Hans with magnifiers again', scene: C.B34Experts, camera: 'WS high · push'},
    {id: 'b35', word: 'because', key: 'faces', action: 'magnifier turns round: his own face, eyebrow lifts on "faces"; cut while pushing', scene: C.B35Faces, camera: 'MCU · push'},
  ],
};
