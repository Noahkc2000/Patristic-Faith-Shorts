/* Self-test for the hero sets (Ultra T18): every set keeps the rules in src/engine/sets/HeroSet.tsx (five saved angles of
   three or more sizes, a reason for each, the main person in frame and at the size the angle claims, nobody off the
   floor, a card of six or more facts, period traps). No rendering.   Run: npx tsx tools/qa_sets.ts [--strict]
   Print a place's accuracy card: npx tsx tools/qa_sets.ts --card <setId>
   What the room shade does in each lamp-lit angle (numbers, no rendering): npx tsx tools/qa_sets.ts --shade */
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {HERO_SETS, checkHeroSet, roomShadeReport, heroSet, SeenThrough, seenThrough, throughClip, holeQuads, holeEnds, holeAxis, holeSide, screenPoly, checkSeenThrough} from '../src/engine/sets/index';
import {projectPoint} from '../src/engine/camera/Lens';
import type {Cam3, V3} from '../src/engine/Stylized3DEnvironment';

const strict = process.argv.includes('--strict');
if (process.argv.includes('--shade')) {
  console.log('THE ROOM SHADE, place by place (switch `roomShade` on <HeroSetShot>; off by default). The set keeps this share of its brightness:\n');
  let any = 0;
  for (const def of Object.values(HERO_SETS)) {
    const rows = roomShadeReport(def); if (!rows.length) continue; any++;
    console.log(`${def.id}`);
    for (const r of rows) {
      console.log(`  ${r.angle.padEnd(10)} ${r.hour.padEnd(6)} ${String(r.flames).padStart(2)} flame${r.flames === 1 ? ' ' : 's'}  ${r.skipped ? 'not used here (the camera stands outside the room)' : `darkest ${Math.round(r.min * 100)} %, average ${Math.round(r.mean * 100)} %, brightest ${Math.round(r.max * 100)} %`}`);
      for (const w of r.warns) console.log(`             note: ${w}`);
    }
  }
  console.log(any ? '\nA dark angle is a choice, not a fault: soften it with roomShade={{amount: 0.7}} or {floor: 0.5}.' : 'no place lists its lamps');
  process.exit(0);
}
const ci = process.argv.indexOf('--card');
if (ci >= 0) {
  const def = (HERO_SETS as Record<string, (typeof HERO_SETS)[keyof typeof HERO_SETS]>)[process.argv[ci + 1]];
  if (!def) { console.log(`no hero set "${process.argv[ci + 1]}" (there are: ${Object.keys(HERO_SETS).join(', ')})`); process.exit(1); }
  console.log(`${def.name}  [${def.id}]\nHours: ${def.hours.join(', ')} (usual: ${def.hour})\n\nScenes that happen here:`);
  for (const s of def.scenes) console.log(`  - ${s}`);
  console.log('\nAngles:');
  def.angles.forEach((a, i) => console.log(`  ${i}. ${a.id}: ${a.name} (${a.size}, ${a.angle}${a.hours ? ', hours ' + a.hours.join('/') : ''})\n       ${a.why}`));
  console.log(`\nSpots: ${Object.keys(def.spots).join(', ')}${def.options ? '\nOptions: ' + JSON.stringify(def.options) : ''}\n\nFacts (A = found or written, B = good evidence, C = our reconstruction):`);
  for (const f of def.facts) console.log(`  [${f.conf}] ${f.what}\n        source: ${f.src}`);
  console.log('\nTraps (never draw these):');
  for (const s of def.traps) console.log(`  - ${s}`);
  console.log('\nChoices this set makes:');
  for (const s of def.choices) console.log(`  - ${s}`);
  process.exit(0);
}
let fail = 0, warn = 0, pass = 0;
for (const def of Object.values(HERO_SETS)) {
  const issues = checkHeroSet(def);
  const f = issues.filter((i) => i.level === 'FAIL'), w = issues.filter((i) => i.level === 'WARN');
  fail += f.length; warn += w.length; if (!f.length) pass++;
  console.log(`${f.length ? 'FAIL' : w.length ? 'WARN' : 'PASS'}  ${def.id.padEnd(16)} ${def.angles.length} angles, ${def.facts.length} facts (${def.facts.filter((x) => x.conf === 'A').length} A / ${def.facts.filter((x) => x.conf === 'B').length} B / ${def.facts.filter((x) => x.conf === 'C').length} C), ${def.traps.length} traps, hours: ${def.hours.join(' ')}`);
  for (const i of issues) console.log(`      ${i.level}  ${i.what}`);
}

/* ---------------- a person seen through a door or a window (src/engine/sets/SeenThrough.tsx) ---------------- */
{
  let n = 0, bad = 0;
  const ok = (cond: boolean, what: string) => { n++; if (!cond) { bad++; fail++; console.log(`FAIL  seen through: ${what}`); } };
  type P2 = [number, number];
  const inPoly = (q: P2[], x: number, y: number) => { let c = false; for (let i = 0, j = q.length - 1; i < q.length; j = i++) { const [xi, yi] = q[i], [xj, yj] = q[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
  const edgeDist = (q: P2[], x: number, y: number) => { let m = Infinity; for (let i = 0; i < q.length; i++) { const [ax, ay] = q[i], [bx, by] = q[(i + 1) % q.length], dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))); m = Math.min(m, Math.hypot(x - ax - dx * t, y - ay - dy * t)); } return m; };
  const rnd = (i: number) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  // a window in a wall 0.3 m thick that runs along x: the hole is x -0.5..0.5, y 1..2, z -0.3..0
  const WIN = {min: [-0.5, 1, -0.3] as V3, max: [0.5, 2, 0] as V3};
  const front: Cam3 = {pos: [0, 1.5, 4], target: [0, 1.5, -2], fov: 40}, side: Cam3 = {pos: [3, 1.6, 3], target: [0, 1.5, -1], fov: 40};
  ok(holeAxis(WIN) === 2 && holeSide(front.pos, WIN) === 1 && holeSide([0, 1, -3], WIN) === -1 && holeSide([0, 1.5, -0.1], WIN) === 0, 'the wall\'s thickness is the thinnest side, and the camera\'s side of it is known');
  const [lo, hi] = holeEnds(WIN); ok(lo.every((p) => p[2] === -0.3) && hi.every((p) => p[2] === 0) && lo.length === 4, 'the two ends of the hole lie in the wall\'s two faces');
  ok(seenThrough(front, WIN, [0, 1.5, -2]) && throughClip(front, WIN, [0, 1.5, -2]), 'a person straight behind the window is seen');
  ok(!seenThrough(front, WIN, [2, 1.5, -2]) && !throughClip(front, WIN, [2, 1.5, -2]), 'a person behind the wall beside the window is hidden');
  ok(!seenThrough(front, WIN, [0, 0.4, -2]), 'his legs below the sill are hidden');
  // from the side, a line can pass the NEAR end and still end on the side of the opening: one clip would paint him over it
  const sly: V3 = [-2.025, 1.5, -1.5]; // the line crosses the near end at x -0.35 and the far face at x -0.69, outside the opening
  ok(throughClip(side, WIN, sly, undefined, 'near') && !throughClip(side, WIN, sly) && !seenThrough(side, WIN, sly), 'from the side: a point that passes the near end but ends on the side of the opening is cut (the near edge alone would paint it over the wall)');
  ok(seenThrough(front, WIN, [0, 1.5, 2]) && seenThrough(front, WIN, [3, 0.2, 1]), 'a person on the camera\'s side of the wall is not hidden by it');
  ok(seenThrough(front, WIN, [0, 1.02, -0.15]) && !seenThrough(front, WIN, [0.8, 1.5, -0.15]), 'a hand on the sill, inside the wall\'s thickness, is seen; a point inside the wall itself is not');
  // what the component draws is exactly the two outlines on screen: 3,000 seeded points, three cameras
  let agree = 0, tried = 0, nearOnly = 0;
  for (const cam of [front, side, {pos: [-2.2, 2.4, 2.6], target: [0.2, 1.4, -1.5], fov: 34} as Cam3]) {
    const q = holeQuads(cam, WIN);
    for (let i = 0; i < 1000; i++) {
      const p: V3 = [-3 + 6 * rnd(i * 3 + 1), 0.2 + 2.4 * rnd(i * 3 + 2), -0.4 - 4 * rnd(i * 3 + 3)], s = projectPoint(cam, p);
      if (s.depth < 0.2 || !q.near || Math.min(edgeDist(q.near, s.x, s.y), edgeDist(q.far, s.x, s.y)) < 0.5) continue;
      tried++; const a = inPoly(q.near, s.x, s.y), b = inPoly(q.far, s.x, s.y);
      if ((a && b) === throughClip(cam, WIN, p) && a === throughClip(cam, WIN, p, undefined, 'near') && (a && b) === seenThrough(cam, WIN, p)) agree++;
      if (a && !b) nearOnly++;
    }
  }
  ok(tried > 2000 && agree === tried, `the drawn cut must be the two outlines on screen (${agree} of ${tried} points agree)`);
  ok(nearOnly > 20, `the second outline must do work: ${nearOnly} points pass the near end alone and are cut by the far end`);
  // a camera so close that a corner of the opening is behind the lens: the outline is still a sane shape
  const close: Cam3 = {pos: [0.45, 1.9, 0.12], target: [-0.6, 1.2, -2], fov: 46}, qc = holeQuads(close, WIN);
  ok(!!qc.near && qc.near.length >= 3 && qc.near.concat(qc.far).every(([x, y]) => Number.isFinite(x) && Number.isFinite(y)), 'a corner behind the lens is cut at the lens plane, never mirrored or infinite');
  ok(screenPoly(front, [[0, 1, 5], [1, 1, 5], [1, 2, 5], [0, 2, 5]]).length === 0, 'an opening wholly behind the camera gives no outline (nothing is drawn through it)');
  // the camera inside the wall's thickness (passing a door): only the end ahead cuts
  const inside: Cam3 = {pos: [0, 1.5, -0.15], target: [0, 1.5, -3], fov: 40}, qi = holeQuads(inside, WIN);
  ok(qi.near === null && qi.side === 0 && throughClip(inside, WIN, [0, 1.5, -2]) && throughClip(inside, WIN, [2.5, 1.5, -1]) && !throughClip(inside, WIN, [4, 1.5, -0.6]), 'a camera passing through the opening is cut by the end ahead only');
  // the markup: two nested cuts, one with ends="near", ids from the given id
  const svg = (el: React.ReactElement) => renderToStaticMarkup(React.createElement('svg', null, el));
  const both = svg(React.createElement(SeenThrough, {id: 'w1', cam: front, hole: WIN}, React.createElement('rect', {width: 5, height: 5})));
  const nearM = svg(React.createElement(SeenThrough, {id: 'w2', cam: front, hole: WIN, ends: 'near'}, React.createElement('rect', {width: 5, height: 5})));
  ok((both.match(/<clipPath/g) ?? []).length === 2 && both.includes('id="w1-near"') && both.includes('id="w1-far"') && both.includes('url(#w1-near)') && both.includes('url(#w1-far)') && both.indexOf('url(#w1-near)') < both.indexOf('url(#w1-far)'), 'the children are drawn inside both cuts, the near one outside');
  ok((nearM.match(/<clipPath/g) ?? []).length === 1 && nearM.includes('url(#w2-near)') && !nearM.includes('w2-far'), 'ends="near" draws inside the near cut alone');
  // the check: who to wrap, and what the opening shows
  const notes = (cam: Cam3, at: V3) => checkSeenThrough(cam, WIN, [{name: 'the man', at}]);
  ok(notes(front, [0, 0, 2]).some((x) => x.level === 'WARN' && x.what.includes('camera\'s side')), 'a person on the camera\'s side must be named as not to wrap');
  ok(notes(front, [0, 0, -0.15]).some((x) => x.level === 'WARN' && x.what.includes('ends="near"')), 'a person in the opening itself must be sent to ends="near"');
  ok(notes(front, [3, 0, -2]).some((x) => x.level === 'WARN' && x.what.includes('cannot be seen')), 'a person hidden by the wall must be named');
  ok(notes(front, [0.62, 0, -1.2]).some((x) => x.level === 'WARN' && x.what.includes('face is cut')), 'a face cut by the edge of the opening must be named');
  ok(notes(front, [0, 0, -1]).every((x) => x.level === 'NOTE') && notes(front, [0, 0, -1])[0].what.includes('face is seen'), 'a person framed by the window passes with a note of how much is seen');
  ok(checkSeenThrough(front, {min: [-0.3, 1, -0.5], max: [0.3, 2, 0]}, []).some((x) => x.level === 'WARN' && x.what.includes('axis')), 'a slit nearly as deep as it is wide must ask for `axis`');
  ok(checkSeenThrough(front, {min: [0, 1, 0], max: [0, 2, 0.3]}, [])[0]?.level === 'FAIL', 'a hole with no width is refused');
  // our own door: the Upper Room's doorway on the night, from its saved "door" angle (the camera is inside the room)
  const up = heroSet('upperRoom'), door = up.room!.open![0], dcam = up.angles.find((a) => a.id === 'door')!.cam as Cam3;
  ok(holeAxis(door) === 0 && holeSide(dcam.pos, door) === -1, 'the Upper Room door: the hole runs through the right wall and the camera is inside the room');
  const out = checkSeenThrough(dcam, door, [{name: 'the man on the landing', at: [4.1, 0, 2.75]}, {name: 'the man by the jar', at: [2.4, 0, 1.4]}, {name: 'the man behind the wall', at: [4.1, 0, -0.5]}]);
  ok(checkSeenThrough(dcam, door, [{name: 'the man at the jamb', at: [4.1, 0, 2.5]}])[0].what.includes('face is cut'), 'the Upper Room door: a man half behind the jamb must be named (his face is cut by 2 mm from this camera)');
  ok(out[0].level === 'NOTE' && out[0].what.includes('face is seen') && out[1].what.includes('camera\'s side') && out[2].what.includes('cannot be seen'), `the Upper Room door must sort three people (${out.map((x) => x.what.slice(0, 40)).join(' | ')})`);
  console.log(`${bad ? 'FAIL' : 'PASS'}  seen through      ${n} checks of the cut for a person seen through a door or a window (${agree} of ${tried} points drawn as the two outlines say; ${nearOnly} of them pass the near end alone and are cut by the far end)`);
}
console.log(`\nRESULT: ${fail || (strict && warn) ? 'FAIL' : 'PASS'} - ${Object.keys(HERO_SETS).length} sets, ${pass} without a failure, ${fail} failures, ${warn} warnings`);
process.exit(fail || (strict && warn) ? 1 : 0);
