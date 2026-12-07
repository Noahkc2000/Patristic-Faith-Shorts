/* "The Captain Outside His Own Plane" (BA Flight 5390, 10 June 1990) — beat timeline. Voice: the owner's PVC (s40),
   untightened (no gap > 0.7 s) except ONE inserted silence drop after "blows out." (0.70 s).
   Claims: AAIB report 1/92 + Wikipedia/SKYbrary/ASN (scripts_library/023_captain_out_the_window.md). */
import type {Timeline, Word} from '../timeline';
import words from '../../data/stick_captain_words.json';
import {B01Hook, B03Altitude, B14PulledOut, B20Limp} from './scenes/Exterior';
import {B02Halfway, B12Calm, B13Blowout, B15Knees, B16Ogden, B17Grab, B18Freeze, B19TakeOver, B21Hold, B22Alone, B29Back, B30Window} from './scenes/Cockpit';
import {B04Earlier, B05Replace, B06ByEye, B07Manual} from './scenes/Hangar';
import {B08Count, B09Macro} from './scenes/Bolts';
import {B10Roll, B11Takeoff, B25Land} from './scenes/Airfield';
import {B23Map, B24Twenty, B26Hospital, B27Alive, B28Months} from './scenes/After';

export const TIMELINE: Timeline = {
  name: 'stick_captain',
  words: words as Word[],
  endPad: 0.3,
  audio: 'stickman/captain/voice.mp3',
  beats: [
    {id: 'b01', word: 'the', key: 'captain', action: 'frame 1: captain bent back over the roof, wind + shake; punch onto his face', scene: B01Hook, camera: 'punch + shake', emotion: 'scared'},
    {id: 'b02', word: 'is', key: 'halfway', action: 'inside: his legs in the empty frame, Ogden gripping the belt; punch on "halfway"', scene: B02Halfway, camera: 'punch'},
    {id: 'b03', word: 'at', key: '17000', action: 'pull out to the tiny jet over the clouds; altimeter pulses 17,300', scene: B03Altitude, camera: 'pull'},
    {id: 'b04', word: 'a', key: 'earlier', action: 'WHIP back: altimeter drops to ON THE GROUND; night hangar, label THE DAY BEFORE', scene: B04Earlier, camera: 'whip'},
    {id: 'b05', word: 'a', key: 'replaces', after: 5.9, action: 'manager lifts the new windscreen into the frame', scene: B05Replace, camera: 'push'},
    {id: 'b06', word: 'he', key: 'eye', action: 'holds an old bolt beside the drawer, squints (skeptical) on "eye"', scene: B06ByEye, camera: 'punch'},
    {id: 'b07', word: 'not', key: 'manual', action: 'manual sits closed on the shelf; shrug + STAMP DECISION 1 on "close"', scene: B07Manual, camera: 'whip + push'},
    {id: 'b08', word: '84', key: '84', action: '90 bolt icons, 84 turn red one after another; counter 84', scene: B08Count, camera: 'push'},
    {id: 'b09', word: 'by', key: 'millimetre', after: 14.5, action: 'macro: right bolt vs fitted bolt, 0.66 mm gap; RECEIPT', scene: B09Macro, camera: 'punch'},
    {id: 'b10', word: 'sunday', key: 'flight', action: 'morning runway, the jet rolls; label FLIGHT 5390 → MÁLAGA', scene: B10Roll, camera: 'track'},
    {id: 'b11', word: 'takes', key: 'off', action: 'rotate 12° nose-up, lift-off, gear up; altimeter starts climbing', scene: B11Takeoff, camera: 'track'},
    {id: 'b12', word: 'climbing', key: '17000', action: 'cockpit calm in sunshine; altimeter reaches 17,300', scene: B12Calm, camera: 'push'},
    {id: 'b13', word: 'the', key: 'blows', after: 22.5, action: 'BANG: captain\'s pane blows out, fog, papers out, shake → silence-drop hold', scene: B13Blowout, camera: 'shake + freeze', hold: true},
    {id: 'b14', word: 'out', key: 'out', after: 24.3, action: 'he is pulled out head first over the roof', scene: B14PulledOut, camera: 'shake + punch', emotion: 'shocked'},
    {id: 'b15', word: 'his', key: 'knees', action: 'insert: knees hooked under the control column', scene: B15Knees, camera: 'punch'},
    {id: 'b16', word: 'flight', key: 'nigel', after: 28, action: 'Ogden bursts in through the door; name label', scene: B16Ogden, camera: 'whip'},
    {id: 'b17', word: 'grabs', key: 'grabs', action: 'both hands clamp the belt; STAMP DECISION 2; HOLDING ON watch starts', scene: B17Grab, camera: 'punch'},
    {id: 'b18', word: 'when', key: 'freeze', action: 'frost on Ogden, breath steam, shivering (worried)', scene: B18Freeze, camera: 'push'},
    {id: 'b19', word: 'two', key: 'two', action: 'two crewmates wedge in and take over; name labels', scene: B19TakeOver, camera: 'whip'},
    {id: 'b20', word: 'by', key: 'dead', after: 35.5, action: 'near-monochrome: he hangs limp outside; RECEIPT crew accounts', scene: B20Limp, camera: 'slow push'},
    {id: 'b21', word: 'they', key: 'hold', after: 38, action: 'white knuckles on the belt; STAMP DECISION 3 HOLD ON ANYWAY', scene: B21Hold, camera: 'punch'},
    {id: 'b22', word: 'copilot', key: 'alone', action: 'Atchison flies alone into the gale; label; STAMP DECISION 4', scene: B22Alone, camera: 'push', emotion: 'determined'},
    {id: 'b23', word: 'to', key: 'southampton', after: 42, action: 'map: the route bends from Didcot to Southampton', scene: B23Map, camera: 'push'},
    {id: 'b24', word: 'about', key: '20', action: 'HOLDING ON watch ≈ 20 min; RECEIPT', scene: B24Twenty, camera: 'punch'},
    {id: 'b25', word: 'they', key: 'land', after: 45, action: 'flare, main wheels touch, tyre smoke; altimeter ON THE GROUND', scene: B25Land, camera: 'track'},
    {id: 'b26', word: 'frostbite', key: 'frostbite', action: 'hospital bed: bandaged frostbitten hands, arm in a cast; labels pop', scene: B26Hospital, camera: 'push'},
    {id: 'b27', word: 'alive', key: 'alive', action: 'he opens his eyes, a small warm smile; ALIVE', scene: B27Alive, camera: 'punch'},
    {id: 'b28', word: 'within', key: 'five', action: 'calendar flips JUNE → NOVEMBER', scene: B28Months, camera: 'push'},
    {id: 'b29', word: "he's", key: "captain's", after: 50.8, action: 'back in the left seat in uniform, calm sky', scene: B29Back, camera: 'push'},
    {id: 'b30', word: 'right', key: 'window', after: 52.8, action: 'he glances at his window; push toward it; cut while moving', scene: B30Window, camera: 'push'},
  ],
};
