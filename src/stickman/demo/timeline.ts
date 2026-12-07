/* ENGINE DEMO timeline — the first 12 s of the Pig War VO, cut into beats (template for every new Stickman video).
   Copy src/stickman/demo/ → src/stickman/<video>/, swap the words file, write one scene per beat in scenes/. */
import type {Timeline, Word} from '../timeline';
import pigWords from '../../data/stick_pig_words.json';
import {B01Armed} from './scenes/B01Armed';
import {B02Warships} from './scenes/B02Warships';
import {B03JustAPig} from './scenes/B03JustAPig';
import {B04BothClaim} from './scenes/B04BothClaim';
import {B05Farmer} from './scenes/B05Farmer';
import {B06Shoots} from './scenes/B06Shoots';

const words = (pigWords as Word[]).filter((x) => x.end <= 12.1);

export const TIMELINE: Timeline = {
  name: 'stick_demo',
  words,
  endPad: 0.4,
  beats: [
    {id: 'b01', word: '2600', key: 'armed', action: 'punch-in 1.25×; both men SNAP to shocked + recoil', scene: B01Armed, camera: 'push → punch', emotion: 'shocked'},
    {id: 'b02', word: 'five', key: 'one', action: 'five ships ride the sea; punch-in on "one"', scene: B02Warships, camera: 'push → punch'},
    {id: 'b03', word: 'that', key: 'just', action: 'Pip walks in, stops and snaps SKEPTICAL, hands on hips', scene: B03JustAPig, camera: 'slow push', emotion: 'skeptical'},
    {id: 'b04', word: 'island', key: 'america', action: 'whip-pan Britain → America; both point, DETERMINED', scene: B04BothClaim, camera: 'whip + pull', emotion: 'determined'},
    {id: 'b05', word: 'an', key: 'farmer', action: 'punch on the farmer holding a scroll, CONFUSED', scene: B05Farmer, camera: 'punch', emotion: 'confused'},
    {id: 'b06', word: 'finds', key: 'shoots', action: 'looks down at potatoes → ANGRY point + shake + smoke puff off-screen', scene: B06Shoots, camera: 'push → punch + shake', emotion: 'angry'},
  ],
};
