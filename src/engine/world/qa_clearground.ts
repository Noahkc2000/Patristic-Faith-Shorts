/* qa_clearground.ts (stage 6, 2026-12-26): the self-test of ClearGround.ts. Numbers only, no picture.
     npx tsx src/engine/world/qa_clearground.ts
   What it proves: the value of a colour is right at the ends, a robe on a wall of its own colour is called out and a ground is
   offered that is a step away, the quiet zone lies round the head of a person the camera sees, things in it are taken out, and
   the small things for a bare floor keep off the feet, stay in the room and come out the same for the same seed.
   What it does NOT prove: that a picture made with it looks good. No stage 6 proof shot uses these functions. */
import {frameExact} from '../camera/CameraStd';
import {dressNear, groundFor, keepQuiet, quietZone, standsOut, valueOf, VALUE_STEP, depthOf} from './ClearGround';
import type {V3} from '../Stylized3DEnvironment';

let n = 0, bad = 0;
const ok = (c: boolean, name: string) => { n++; if (!c) bad++; console.log(`${c ? 'ok  ' : 'FAIL'}  ${name}`); };

ok(Math.abs(valueOf('#000000')) < 1e-6 && Math.abs(valueOf('#FFFFFF') - 1) < 1e-3, 'value: black is 0, white is 1');
ok(valueOf('#808080') > 0.5 && valueOf('#808080') < 0.56, 'value: middle grey is a little over one half (lightness, not the raw number)');
ok(valueOf('#7A4A2E') < valueOf('#E2D6BC'), 'value: a brown robe is darker than a plaster wall');

const same = standsOut(['#8A6A44', '#2A1C12'], '#8C6C46'), other = standsOut(['#5A2A6A', '#2A1C12'], '#E2D6BC');
ok(!same.ok && same.note.includes('only'), 'stand out: a brown robe on a wall of its own colour is called out, with the reason');
ok(other.ok && other.least > 0, 'stand out: a purple robe on a pale wall stands out');
ok(standsOut(['#5A2A6A', '#E0D4BA'], '#E2D6BC').ok, 'stand out: only the MAIN tone decides (a pale mantle on a pale wall does not fail a dark robe)');
const g = groundFor(['#8A6A44'], '#8C6C46');
ok(g.changed && Math.abs(valueOf(g.color) - valueOf('#8A6A44')) >= VALUE_STEP - 0.01, 'ground: the offered ground is a full step of value from the robe');
ok(!groundFor(['#5A2A6A'], '#E2D6BC').changed && groundFor(['#5A2A6A'], '#E2D6BC').color === '#E2D6BC', 'ground: a ground that already works is left alone');
ok(/^#[0-9a-fA-F]{6}$/.test(g.color), 'ground: the offered ground is a colour');

const feet: V3 = [0, 0, 0], cam = frameExact(0, [0, 1.5, 0], 3.2, 560, 0, 3, 34);
const z = quietZone(cam, feet, 1.92);
ok(z.x1 > z.x0 && z.y1 > z.y0, 'quiet zone: it has a size');
ok(z.x0 < 540 && z.x1 > 540 && z.y0 < 560 && z.y1 > 560, 'quiet zone: it lies round the head of a person in the middle (eyes at y 560)');
ok(quietZone(cam, feet, 1.92, 1.5).x1 - quietZone(cam, feet, 1.92, 1.5).x0 > z.x1 - z.x0, 'quiet zone: a bigger pad gives a wider zone');
const things = [{x: 0.05, y: 1.5, z: -2, h: 0.4, id: 'niche'}, {x: 2.4, y: 0, z: -2, h: 0.6, id: 'jar'}, {x: 0, y: 1.5, z: 1.5, h: 0.3, id: 'near'}];
const kq = keepQuiet(things, [{zone: z, depth: depthOf(cam, feet)}], cam);
ok(kq.out.some((t) => t.id === 'niche') && kq.keep.some((t) => t.id === 'jar'), 'keep quiet: a niche right behind the head is taken out, a jar at the side stays');
ok(kq.keep.length + kq.out.length === things.length, 'keep quiet: nothing is lost');

const room = {x0: -3, x1: 3, z0: -3, z1: 2}, d1 = dressNear([-1.5, 0, -1], room, 4, 7, cam), d2 = dressNear([-1.5, 0, -1], room, 4, 7, cam), d3 = dressNear([-1.5, 0, -1], room, 4, 8, cam);
ok(d1.length > 0 && d1.length <= 4, 'dress: it gives some places, never more than asked');
ok(JSON.stringify(d1) === JSON.stringify(d2), 'dress: the same seed gives the same places (no chance)');
ok(JSON.stringify(d1) !== JSON.stringify(d3), 'dress: another seed gives other places');
ok(d1.every((p) => Math.hypot(p[0] + 1.5, p[2] + 1) >= 0.45 - 1e-9), 'dress: nothing nearer than 0.45 m to the feet');
ok(d1.every((p) => p[0] >= room.x0 && p[0] <= room.x1 && p[2] >= room.z0 && p[2] <= room.z1), 'dress: everything inside the room');
ok(dressNear([0, 0, 0], room, 0, 1).length === 0, 'dress: asked for nothing, gives nothing');

console.log(`CLEAR GROUND: ${bad ? 'FAIL' : 'PASS'} - ${n} checks, ${bad} failed`);
process.exit(bad ? 1 : 0);
