/* Check explicit hand targets the way the rig solves them (owner 2026-12-11: "arms bent the wrong way").
   Usage: npx tsx tools/qa_arm_targets.ts NAME,lx,ly,rx,ry [...]   → elbow, hand, shoulder angle, elbow bend + flags
   ELBOW-IN-TORSO (elbow folded onto the stomach) and ELBOW-FLARED (wings). Fix with other targets or `elbowsAtSides`. */
import {ikLimited, abduction} from '../src/characters/Person';
const S = (side: number): [number, number] => [80 * side, -405];
const show = (name: string, l: [number, number], r: [number, number]) => {
  for (const [side, T] of [[-1, l], [1, r]] as const) {
    const A = ikLimited(S(side), T as [number, number], side, true);
    const up = [A.E[0] - S(side)[0], A.E[1] - S(side)[1]], fo = [A.H[0] - A.E[0], A.H[1] - A.E[1]];
    const bend = Math.abs(Math.atan2(up[0] * fo[1] - up[1] * fo[0], up[0] * fo[0] + up[1] * fo[1]) * 180 / Math.PI);
    const flag = Math.abs(A.E[0]) < 86 ? ' ELBOW-IN-TORSO' : Math.abs(A.E[0]) > 140 ? ' ELBOW-FLARED' : '';
    console.log(`${name.padEnd(14)} ${side < 0 ? 'L' : 'R'} T=${T} E=[${A.E.map((v) => v.toFixed(0))}] H=[${A.H.map((v) => v.toFixed(0))}] abd=${abduction(S(side), A.E, side).toFixed(0)} bend=${bend.toFixed(0)}${flag}`);
  }
};
const args = process.argv.slice(2);
for (const a of args) { const [n, lx, ly, rx, ry] = a.split(','); show(n, [+lx, +ly], [+rx, +ry]); }
