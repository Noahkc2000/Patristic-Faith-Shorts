/** Self-test of src/engine/world/Occluders.ts (who the set hides). Run: npx tsx tools/qa_occluders.ts */
import {hiddenBy, insideAny, keepVisible, occlusionReport, seenFrom, topAt, type Occluder, type Vec3} from '../src/engine/world/Occluders';

let pass = 0, fail = 0;
const ok = (name: string, cond: boolean, got?: unknown) => { if (cond) pass++; else { fail++; console.log(`FAIL ${name}${got !== undefined ? ` (got ${JSON.stringify(got)})` : ''}`); } };

// a ridge tent 4 m wide, 6 m long, 2.4 m high at x 0, z -10; a hut (box) 3 x 3 x 2.5 at x 8, z -10 turned 45 degrees
const tent: Occluder = {c: [0, 0, -10], half: [2, 3], h: 2.4, roof: 'ridge'};
const hut: Occluder = {c: [8, 0, -10], half: [1.5, 1.5], h: 2.5, rot: Math.PI / 4};
const occ = [tent, hut];
const eye: Vec3 = [0, 1.6, 0];

ok('ridge top at the middle', Math.abs(topAt(tent, 0, -10) - 2.4) < 1e-6, topAt(tent, 0, -10));
ok('ridge falls to the ground at the long side', topAt(tent, 1.99, -10) < 0.05, topAt(tent, 1.99, -10));
ok('outside the footprint', topAt(tent, 2.5, -10) === -1);
ok('margin grows the footprint', topAt(tent, 2.2, -10, 0.35) >= 0);
ok('turned box: its corner reaches 2.1 m along x', topAt(hut, 8 + 2.0, -10) >= 0 && topAt(hut, 8 + 2.0, -10 + 1.0) === -1);
ok('a man in the tent is inside', insideAny([0.5, 0, -10.5], occ));
ok('a man in the open is not inside', !insideAny([4.5, 0, -10], occ));
ok('a man behind the tent: his feet are hidden', hiddenBy(eye, [0, 0.1, -16], occ));
ok('a man in front of the tent is not hidden', !hiddenBy(eye, [0, 0.1, -5], occ));
ok('a man beside the tent is not hidden', !hiddenBy(eye, [5, 0.9, -12], occ));
ok('a man far behind a low ridge edge: head clear, feet hidden = half', seenFrom({pos: [1.7, 0, -14.5]}, [eye], occ) === 'half', seenFrom({pos: [1.7, 0, -14.5]}, [eye], occ));
ok('straight behind the ridge from a low eye = behind', seenFrom({pos: [0, 0, -13.6]}, [[0, 1.0, 0]], occ) === 'behind', seenFrom({pos: [0, 0, -13.6]}, [[0, 1.0, 0]], occ));
ok('in the open = clear', seenFrom({pos: [4.5, 0, -8]}, [eye], occ) === 'clear');

const people = [{pos: [0.5, 0, -10.5] as Vec3, id: 'in'}, {pos: [0, 0, -16] as Vec3, id: 'behind'}, {pos: [4.5, 0, -8] as Vec3, id: 'open'}, {pos: [-5, 0, -6] as Vec3, id: 'open2'}];
const kept = keepVisible(people, [eye], occ).map((m) => m.id);
ok('keepVisible keeps only the people in the open', kept.join() === 'open,open2', kept);
ok('the same answer from the same cameras (no popping)', keepVisible(people, [eye], occ).length === keepVisible(people, [eye], occ).length);
ok('report counts add up', /4 people: 2 clear, 1 inside a solid/.test(occlusionReport(people, [eye], occ)), occlusionReport(people, [eye], occ));
// a moving camera: a man clear at the start but behind the hut at the end is left out for the WHOLE shot
const mover = {pos: [8, 0, -14] as Vec3};
ok('clear from the left', seenFrom(mover, [[0, 1.6, -14]], occ) === 'clear', seenFrom(mover, [[0, 1.6, -14]], occ));
ok('hidden from the front', seenFrom(mover, [[8, 1.6, 0]], occ) !== 'clear');
ok('so left out when the shot uses both cameras', keepVisible([mover], [[0, 1.6, -14], [8, 1.6, 0]], occ).length === 0);

console.log(`qa_occluders: ${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
