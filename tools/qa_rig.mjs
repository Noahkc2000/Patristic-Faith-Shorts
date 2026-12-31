// RIG AUDIT (Ultra T09-2 / T09-3 / T32-7, 2026-12-18): read a probe file (tools/probe_scene.mjs) and report mistakes that are
// only visible in the SOLVED rig: where the elbow really ended up, what is really painted over a face.
//
//   node tools/qa_rig.mjs out/qa/<Comp>_probe.json [--evidence 12] [--json out/qa/<Comp>_rig.json] [--min-px 14] [--quiet-warn] [--by-id]
//   node tools/qa_rig.mjs --self-test        (made-up figures: every 2026-12-24 detector proved both ways)
//
// Detectors (rig units: 400 = 1 m; shoulder at y -405, feet at y 0; +x = the figure's own left as drawn, before flip):
//   FAIL ELBOW-IN-TORSO  elbow folded inside the body line (reads as an arm stuck to the stomach)
//   FAIL CHICKEN-WING    upper arm out near shoulder height with the forearm hanging down
//   FAIL FOREARM-CROSS   the two forearms cross in an X, or the hands have swapped sides
//   FAIL FACE-CROSS      a held prop, another figure or a scene piece is painted over >= 25 % of a face
//   WARN FACE-CROSS      ... over 14-25 % of a face
//   WARN TEXT-ON-FACE    a caption or label is painted over a face
//   WARN OWN-ARM-ON-FACE the figure's own arm or hand covers its face (fine for grief / thinking poses: those are skipped)
//   WARN FREE-ARM        an arm with nothing in its hand, bent, hand at belt height (reads as "hand on hip" / crooked arm)
//   WARN TWIN-ARMS       both arms raised in a mirror image
//   WARN OVER-REACH      the hand could not reach where the scene asked (the rig clamped it)
//   WARN ELBOW-UP        elbow above the shoulder with the hand below the elbow
//   WARN ROW             three or more people standing in an evenly spaced row, all facing the lens
//   WARN TWIN-POSE       two people holding the same arm pose
//   WARN BOARD-TILT      the whole standing figure tipped like a plank (a bow that does not bend at the hips); its legs must be in
//                        the picture; a tipped body FALLING PAST is not counted, it is said in a note (look at it)
//   WARN KNEEL-BOX       a kneeling body drawn as the standing robe squashed into a box (no knees, no feet)
//   WARN EMPTY-GRIP      a hand closed as if gripping, with nothing recorded in it and nobody within reach (the 8 longest); two
//                        closed hands low at both sides (fists; hands on arm rests) are not counted, they are said in a note
//   WARN BACK-VIEW       a bearded man from behind without the beard's rear shape; a hand that REACHES or holds drawn as a front-view
//                        hand; a hand that HANGS drawn mirrored (it keeps the front-view drawing: thumb toward the body)
//   WARN THUMB-OUT       a hanging hand whose thumb points away from the body, MEASURED from the drawn thumb (front and back views;
//                        needs true hands): a palm hanging toward the viewer, or a hanging hand left on `mirror`
//   WARN POINT-FINGER    a pointing hand with folded fingers on BOTH sides of the raised one: it reads as the middle finger
//   WARN WALK-WAY        (stage 7, turned views) a TURNED figure that moves across the picture AGAINST the way its body faces, for
//                        half a second or more: it walks backwards. Look first: with a camera that travels, the picture can lie
//   LOOK (no level, never counted) CUTS where the same person wears or holds something else than in the shot before
// A finding must last a minimum time (per detector) before it is reported, and gives its peak frame.
import fs from 'fs';
import path from 'path';
import {spawnSync} from 'child_process';

const args = process.argv.slice(2);
const SELF = args.includes('--self-test');
const file = SELF ? null : args[0];
if (!file && !SELF) { console.log('usage: node tools/qa_rig.mjs <probe.json> [--evidence N] [--json out.json] [--meant "DET@from-to=reason"]'); process.exit(2); }
const val = (f, d) => (args.includes(f) ? args[args.indexOf(f) + 1] : d);
const MINPX = Number(val('--min-px', '14'));
const BY_ID = args.includes('--by-id');   // follow the rig id, as before 2026-12-24 (later): only to compare with the person key
const ONLY_NAT = args.includes('--only-natural');   // QA sheets that pair an old-solver figure with a natural one
const FEATPX = Number(val('--featured-px', '100'));   // a face on a figure at least this wide across the shoulders is one the viewer reads
const SMALLPX = Number(val('--small-px', '40'));   // a figure narrower than this across the shoulders is a background extra: FAIL becomes WARN
const evidenceN = Number(val('--evidence', '0'));
// the 2026-12-24 detectors (what a blind review saw and no check did); the measured numbers behind them are beside each use
const LEAN_MIN = 14, LEAN_MAX = 75, LEAN_RATE = 40;   // degrees off upright; degrees a second above which it is a fall passing through
const FLOOR_VH = 0.85;   // a figure this much shorter than wide is seen through a floor projection: it LIES there, it is not a tipped board
const KNEEL_VH = 0.8;    // the lower body's height scale over its width scale (a standing robe 0.95-1.0, a full kneel 0.49-0.51)
const GRIP_PX = 60, GRIP_NEAR = 0.6, GRIP_OWN = 0.35, GRIP_KEEP = 8;   // px across the shoulders; then shoulder-widths
const GRIPPING = new Set(['grip', 'hug', 'pinch']);
// 2026-12-24 (later), after an independent look at every row of the first run (docs/research/TOPTIER_2026-12/merge/04_verify.md):
const WAY_SIDE = 0.5, WAY_SPEED = 0.8, WAY_SECONDS = 0.5;   // WALK-WAY: the body is turned this much to the side (the sine of its angle);
//                         it moves this many shoulder widths a second against its facing; for this long
const LEG_SEEN = 0.6;   // BOARD-TILT: this share of the line from the feet to the hips must be inside the picture (the knees and up)
const FLY = 2.5;        // ... and a body whose feet go DOWN the picture faster than this many shoulder widths a second is falling past
//                         (a walk toward the lens is under 1.5; the bound man dropped into the furnace measured 5 to 7)
const HANG_DOWN = 0.72, HANG_SIDE = 0.4, OUT_DOWN = 0.55, OUT_SIDE = 0.6;   // a hand from its own shoulder, in shoulder widths: it HANGS /
//                         it is held up or OUT (measured: hanging hands 0.79 to 0.99 down and under 0.2 out; a hand on its way up 0.58)
const PAIR_TOL = 0.08;  // two closed hands low at both sides that mirror each other this closely (the king on his throne: 0.00; a
//                         shovel held low across the body: 0.11)

// 2026-12-24 (round 3): the thumb is read from the PICTURE's own marks (handl / handr), not guessed from `mirror`
const THUMB_OUT = 0.12, HAND_PX = 24;   // hand lengths off the hand's own middle line, + = away from the body (measured on seven videos: hanging
//                         hands right as drawn -0.17 to -0.34; the wrong ones +0.23 to +0.58; nothing in between); shortest hand judged, px
const BOTH_SIDES = 0.06;   // POINT-FINGER: a folded finger this far off the index's line, on each side (swept with the hand model: the
//                         palm-side views, roll -120 to -165, have both; the back of the hand and the edge views have one side only)
const CUT_KEEP = 6;     // cut notes listed

const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
const len = (v) => Math.hypot(v[0], v[1]);
const deg = (r) => (r * 180) / Math.PI;
const angBetween = (u, v) => deg(Math.acos(Math.max(-1, Math.min(1, (u[0] * v[0] + u[1] * v[1]) / ((len(u) || 1) * (len(v) || 1))))));
const segX = (p1, p2, p3, p4) => {
  const d = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const d1 = d(p3, p4, p1), d2 = d(p3, p4, p2), d3 = d(p1, p2, p3), d4 = d(p1, p2, p4);
  return d1 * d2 < 0 && d3 * d4 < 0;
};
const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
// where a hand is, measured from its own shoulder in shoulder widths: [away from the body's middle, down the body].
// `w` = the figure's shoulder width in px (a turned figure's shoulders come together on screen, so the caller gives it)
const handRel = (r, sd, w) => {
  const S = r.scr, H = S['H' + sd], A = S['S' + sd], B = S[sd === 'L' ? 'SR' : 'SL'];
  if (!H || !A || !B) return null;
  const d0 = len(sub(A, B));
  if (!(d0 > 0) || !(w > 0)) return null;
  const u = [(A[0] - B[0]) / d0, (A[1] - B[1]) / d0];   // from the other shoulder to this one: outward
  let v = [-u[1], u[0]];                                // square to it ...
  const dn = S.foot ? sub(S.foot, mid(A, B)) : [0, 1];
  if (v[0] * dn[0] + v[1] * dn[1] < 0) v = [-v[0], -v[1]];   // ... on the side where the feet are: down the body
  const d = sub(H, A), W = Math.max(w, d0);
  return [(d[0] * u[0] + d[1] * u[1]) / W, (d[0] * v[0] + d[1] * v[1]) / W];
};
// which side of the hand's own middle line the DRAWN thumb is on, in hand lengths: + = away from the body, - = toward it.
// `hand` = the probe's mark of that hand (wrist w, finger direction x, thumb a4). null = no mark, thumb not seen, or a hand that lies
// along the shoulder line (then "toward the body" has no meaning: up or down is judged by eye)
const thumbSide = (r, hand, sd) => {
  const s = hand?.scr, A = r.scr['S' + sd], B = r.scr[sd === 'L' ? 'SR' : 'SL'];
  if (!s?.w || !s.x || !s.a4 || !A || !B) return null;
  const L = len(sub(s.x, s.w)), d0 = len(sub(A, B));
  if (!(L >= HAND_PX) || !(d0 > 0)) return null;
  const u = [(s.x[0] - s.w[0]) / L, (s.x[1] - s.w[1]) / L], o = [(A[0] - B[0]) / d0, (A[1] - B[1]) / d0];
  let n = [-u[1], u[0]], c = n[0] * o[0] + n[1] * o[1];
  if (Math.abs(c) < 0.7) return null;
  if (c < 0) n = [-n[0], -n[1]];
  const t = sub(s.a4, s.w);
  return (t[0] * n[0] + t[1] * n[1]) / L;
};
// how squashed a rig is drawn: its hip-to-foot scale on screen over its hip-to-hip scale (1 = not squashed)
const squash = (r) => {
  const S = r.scr, L = r.local;
  if (!S.hipL || !S.hipR || !S.foot || !L.hipL || !L.hipR || !L.foot) return null;
  const v = len(sub(mid(S.hipL, S.hipR), S.foot)) / len(sub(mid(L.hipL, L.hipR), L.foot)), h = len(sub(S.hipL, S.hipR)) / len(sub(L.hipL, L.hipR));
  return h > 0 ? v / h : null;
};
const tcAt = (f, fps) => { const s = f / fps; return `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`; };
const SYMMETRIC = new Set(['orans', 'armsUp', 'outstretch', 'cross', 'welcome', 'shrug', 'praying', 'headInHands', 'handsToCheeks', 'recoil', 'carry', 'tambourine']);
const FACE_OK = new Set(['headInHands', 'handsToCheeks', 'grief', 'thinkChin']);

/* ---------- the analysis of ONE probe (a function, so that --self-test can run it on made-up figures) ---------- */
function analyse(D) {
const fps = D.fps, every = D.every, [VW, VH] = D.viewport ?? [D.width, D.height];

/* ---------- 1. per frame: figures ---------- */
const hits = [];   // {det, lvl, key, f, val, msg, box}
const framesSorted = Object.keys(D.frames).map(Number).sort((a, b) => a - b);
const where = (x) => (x < VW * 0.36 ? 'left' : x > VW * 0.64 ? 'right' : 'centre');
let figureCount = 0;
const leans = {};   // person -> [{f, a: signed lean, hit}] (BOARD-TILT is decided after the loop: it needs the speed of the lean)
const ways = {};    // person -> [{f, x, sh, side, hit}] (WALK-WAY is decided after the loop: it needs the speed across the picture)
let recBeard = false, recMirror = false;   // does this probe carry the back-view fields at all?
// what the rules cannot decide is COUNTED and said in a note (person -> frames), never reported as a row and never dropped in silence
const flown = new Set(), pairs = {}, unsure = {};
const worn = {}, carried = {};   // person -> [{f, ...}] for the notes on cuts (what they wear / whether a hand holds something)
const headAt = {};   // frame -> rig id -> where that rig's head is on screen (to tell a person PASSING in front of a face from one standing there)
for (const f of framesSorted) {
  const reps = D.frames[f];
  const frameStart = hits.length;   // the rows this frame adds (their keys are turned into PERSON keys further down)
  const rigs = reps.filter((r) => r.part === 'rig'), heads = Object.fromEntries(reps.filter((r) => r.part === 'head').map((r) => [r.rid, r]));
  headAt[f] = Object.fromEntries(Object.entries(heads).filter(([, h]) => h.scr?.c).map(([id, h]) => [id, h.scr.c]));
  // a figure drawn in two layers (body, then furniture, then arms) is two <Person>s: same seed, same place
  const alias = {};
  const same = (q, a) => q.info.seed === a.info.seed && Math.abs(q.info.x - a.info.x) < 2 && Math.abs(q.info.y - a.info.y) < 2;
  // a body that bends at the hips (BodyActor: kneel, sit, bow) is drawn as THREE <Person>s in one place: the lower piece
  // (layer 'body'), the whole figure clipped to the upper body, and the arms. The whole figure is the person; the other two
  // are its own parts, never "another person in front of the face" (Ultra T14, 2026-12-19: the false alarm on every kneel)
  const whole = rigs.filter((r) => r.info.layer !== 'arms' && r.info.layer !== 'body');
  let bodies = rigs.filter((r) => r.info.layer !== 'arms');
  for (const a of rigs.filter((r) => r.info.layer === 'body')) {
    const w = whole.find((q) => same(q, a));
    if (w) { alias[a.rid] = w.rid; bodies = bodies.filter((q) => q !== a); }
  }
  for (const a of rigs.filter((r) => r.info.layer === 'arms')) {
    // (2026-12-24, later) a kneel with the drawn lap (`kneelSoft`) has NO 'body' piece: the whole figure is drawn, the lap over
    // its lower half, then its arms a second time over the lap. Those arms are the same person, never a second figure (they
    // were counted as one: TWIN-POSE "2 of 2 people hold the same arm pose" on one kneeling man, Nicholas 19.9 to 20.9 s, and
    // "another person in front of this face" when his own hand came near it). `--by-id` keeps the old pairing, to compare.
    const b = bodies.find((q) => same(q, a) && q.info.layer === 'body') ?? whole.find((q) => same(q, a) && rigs.some((z) => z.info.layer === 'body' && alias[z.rid] === q.rid))
      ?? (BY_ID ? undefined : whole.find((q) => same(q, a)));
    if (b) alias[a.rid] = b.rid; else bodies.push(a);
  }
  const figs = [];
  for (const r of bodies) {
    if ((r.op ?? 1) < 0.3) continue;
    const S = r.scr, I = r.info;
    let L = r.local;
    if (I.sp) {
      // a bending body (`spine`): the arm was solved in the chest's own frame and then carried with the chest. Take the
      // shoulder, elbow and hand back into that frame, so every arm rule is judged against the chest it belongs to.
      const th = -(I.sp.b * Math.PI) / 180, c = Math.cos(th), sn = Math.sin(th);
      L = {...L};
      for (const sd of ['L', 'R']) {
        const S0 = I.sp['S' + sd], S1 = r.local['S' + sd];
        if (!S0 || !S1) continue;
        for (const k of ['E', 'H']) { const q = r.local[k + sd]; if (q) { const x = q[0] - S1[0], y = q[1] - S1[1]; L[k + sd] = [S0[0] + x * c + y * sn, S0[1] - x * sn + y * c]; } }
        L['S' + sd] = S0;
      }
    }
    if (!S.SL || !S.SR) continue;
    let shPx = len(sub(S.SL, S.SR));
    const cx = (S.SL[0] + S.SR[0]) / 2, cy = (S.SL[1] + S.SR[1]) / 2;
    if (cx < -VW * 0.1 || cx > VW * 1.1 || cy < -VH * 0.1 || cy > VH * 1.2) continue;   // off screen
    const head = heads[r.rid];
    // a turned figure's shoulders come together on screen: size it from its head instead (shoulders ≈ 1.5 head radii apart)
    if (I.yaw && head?.scr?.r && head?.scr?.c) shPx = Math.max(shPx, 1.5 * len(sub(head.scr.r, head.scr.c)));
    if (ONLY_NAT && !I.nat) continue;
    const fig = {rid: r.rid, r, L, S, I, shPx, cx, cy, head, tiny: shPx < MINPX};
    figs.push(fig);
    figureCount++;
    const who = `${where(cx)} figure (robe ${I.robe ?? '?'}${I.beard && I.beard !== 'none' ? ', bearded' : ''}${I.back ? ', back view' : ''})`;
    const box = [Math.round(Math.min(S.SL[0], S.SR[0], S.HL?.[0] ?? cx, S.HR?.[0] ?? cx) - shPx * 0.3), Math.round((head?.scr.t?.[1] ?? cy - shPx * 1.4)),
      Math.round(Math.max(S.SL[0], S.SR[0], S.HL?.[0] ?? cx, S.HR?.[0] ?? cx) + shPx * 0.3), Math.round(Math.max(S.HL?.[1] ?? cy, S.HR?.[1] ?? cy, cy + shPx * 1.2))];
    fig.who = who; fig.box = box;
    const add = (det, lvl, side, v, msg) => hits.push({det, lvl: lvl === 'FAIL' && shPx < SMALLPX ? 'WARN' : lvl, key: `${det}|${r.rid}|${side}`, rid: r.rid, f, val: v, who, what: msg, tmpl: msg.replace(/-?\d+(\.\d+)?/g, '#'), px: shPx, box});
    // a TURNED figure (`yaw`, true turnaround): its arms were solved in the front view and then turned with the body, so the
    // front-view arm rules (elbow against the torso edge, chicken wing) do not describe what is on screen. Not judged yet.
    const turned = Math.abs(I.byaw ?? I.yaw ?? 0) > 25;
    if (fig.tiny || I.hang > 0 || turned) { /* too small to read, crucified (its own rules), or turned */ }
    else if (!I.back) {
      const b = I.build ?? 1, edge = (I.round ? 100 : 90) * b;
      const arms = {};
      for (const [sd, s] of [['L', -1], ['R', 1]]) {
        const Sp = L['S' + sd], E = L['E' + sd], H = L['H' + sd], T = L['T' + sd];
        if (!Sp || !E || !H) continue;
        const up = sub(E, Sp), fo = sub(H, E);
        const elev = deg(Math.acos(Math.max(-1, Math.min(1, up[1] / (len(up) || 1)))));
        const bend = angBetween(up, fo);
        const held = sd === 'L' ? I.holdL : I.holdR, behind = sd === 'L' ? I.behindL : I.behindR;
        arms[sd] = {Sp, E, H, elev, bend, held, s};
        const name = sd === 'L' ? 'screen-left arm' : 'screen-right arm';
        if (behind || I.layer === 'body') continue;
        const inT = edge - s * E[0];
        // a FULL-LENGTH upper arm slanting into the chest is the mistake. A shortened upper arm with the elbow a little inside
        // the body line is an elbow coming toward the camera (hand to the chin, hand on the heart): that is how it really looks.
        const upLen = len(up) / (98 * b), inward = deg(Math.atan2(-s * up[0], up[1]));
        if (E[1] > Sp[1] + 30 && !I.elb && ((inT > 16 && upLen > 0.8 && inward > 12) || inT > 38 * b)) add('ELBOW-IN-TORSO', 'FAIL', sd, inT, `${name}: elbow ${inT.toFixed(0)} units inside the body line (pose ${I.pose}${I.hands ? ', explicit hands' : ''})`);
        if (elev > 62 && elev < 120 && H[1] > E[1] + 25 && bend > 50 && !I.elb) add('CHICKEN-WING', 'FAIL', sd, elev, `${name}: upper arm lifted ${elev.toFixed(0)}° with the forearm hanging down`);
        if (E[1] < Sp[1] - 12 && H[1] > E[1] + 10 && !I.elb) add('ELBOW-UP', 'WARN', sd, Sp[1] - E[1], `${name}: elbow above the shoulder, hand below the elbow`);
        if (T && len(sub(T, H)) > 14 && !I.elb) add('OVER-REACH', 'WARN', sd, len(sub(T, H)), `${name}: the hand stops ${len(sub(T, H)).toFixed(0)} units short of where the scene put it (out of reach, the rig clamped it)`);
        if (!held && !I.elb && bend > 58 && H[1] > -335 && H[1] < -215 && s * H[0] > 40 * b && s * H[0] < 150 * b) {
          const other = sd === 'L' ? 'R' : 'L';
          const oH = L['H' + other], oHeld = other === 'L' ? I.holdL : I.holdR;
          const acting = oHeld || (oH && oH[1] < -300);
          add('FREE-ARM', 'WARN', sd, bend, `${name}: empty hand at belt height with the elbow bent ${bend.toFixed(0)}°${acting ? ' while the other arm acts' : ''} — reads as a hand on the hip`);
        }
      }
      if (arms.L && arms.R && I.layer !== 'body') {
        const A = arms.L, B = arms.R;
        if (segX(A.E, A.H, B.E, B.H) || A.H[0] > B.H[0] + 12) add('FOREARM-CROSS', 'FAIL', '', 1, `the forearms cross (pose ${I.pose})`);
        const raised = A.H[1] < -250 && B.H[1] < -250, apart = Math.abs(A.H[0] - B.H[0]) > 70;
        if (raised && apart && !SYMMETRIC.has(I.pose) && Math.abs(A.H[0] + B.H[0]) < 8 && Math.abs(A.H[1] - B.H[1]) < 8 && Math.abs(A.E[0] + B.E[0]) < 8)
          add('TWIN-ARMS', 'WARN', '', 1, `both arms raised as a mirror image (pose ${I.pose})`);
      }
    }
    // what is painted over the face
    const c = head?.cover;
    if (c && c.n >= 8 && !fig.tiny) {
      const by = (c.by ?? []).map((s) => s.replace(/rig (\w+) /, (m, id) => (alias[id] === r.rid ? 'own ' : m)));
      const ownAlias = (c.by ?? []).filter((s) => { const m = /rig (\w+) /.exec(s); return m && alias[m[1]] === r.rid; }).reduce((a, s) => a + Number(/x(\d+)$/.exec(s)?.[1] ?? 0), 0);
      const foreign = (c.ownProp + c.other + c.scenery - ownAlias) / c.n, own = (c.ownArm + ownAlias) / c.n, text = c.text / c.n;
      const hbox = [Math.round(head.scr.c[0] - shPx * 0.9), Math.round(head.scr.t[1] - 8), Math.round(head.scr.c[0] + shPx * 0.9), Math.round(head.scr.b[1] + 8)];
      const addH = (det, lvl, v, msg) => hits.push({det, lvl: lvl === 'FAIL' && shPx < SMALLPX ? 'WARN' : lvl, key: `${det}|${r.rid}|`, rid: r.rid, f, val: v, who, what: msg, tmpl: det, px: shPx, box: hbox});
      // WHO covers it decides how bad it is: a prop (the figure's own, or someone else's) or a scene piece across a face is a
      // mistake; another PERSON standing in front is staging (ranks of a crowd are skipped, a featured face is reported)
      const cnt = (re) => (c.by ?? []).filter((s) => re.test(s) && !(alias[/rig (\w+) /.exec(s)?.[1]] === r.rid)).reduce((a, s) => a + Number(/x(\d+)$/.exec(s)?.[1] ?? 0), 0);
      const otherProp = cnt(/^rig \w+ hold/) / c.n, otherBody = Math.max(0, c.other / c.n - otherProp - ownAlias / c.n);
      const prop = c.ownProp / c.n + otherProp, scen = c.scenery / c.n;
      const names = by.filter((s) => !s.startsWith('text') && !/^own arm/.test(s)).join(', ') || 'something';
      const pc = (v) => (v * 100).toFixed(0);
      const featured = shPx >= FEATPX;
      if (prop >= 0.09 && prop >= otherBody && prop >= scen) hits.push({det: 'FACE-CROSS', lvl: featured ? 'FAIL' : 'WARN', key: `FACE-CROSS|${r.rid}|prop`, rid: r.rid, f, val: prop, who, what: `a held prop crosses the face (${pc(prop)} % covered by ${names})`, tmpl: 'FACE-CROSS prop', px: shPx, box: hbox});
      else if (scen >= 0.14 && scen >= otherBody) hits.push({det: 'FACE-CROSS', lvl: featured && scen >= 0.25 ? 'FAIL' : 'WARN', key: `FACE-CROSS|${r.rid}|scen`, rid: r.rid, f, val: scen, who, what: `${pc(scen)} % of the face is covered by a scene piece or loose prop (${names})`, tmpl: 'FACE-CROSS scenery', px: shPx, box: hbox});
      else if (otherBody >= 0.25 && otherBody < 0.9 && featured) {
        // who it is that stands in front (the rig with the most samples over this face): its head is followed in flush()
        const front = (c.by ?? []).map((s) => [/^rig (\w+) (?!hold)/.exec(s)?.[1], Number(/x(\d+)$/.exec(s)?.[1] ?? 0)]).filter(([id]) => id && alias[id] !== r.rid && (alias[id] ?? id) !== r.rid).sort((a, b) => b[1] - a[1])[0]?.[0];
        hits.push({det: 'FACE-CROSS', lvl: otherBody >= 0.5 ? 'FAIL' : 'WARN', key: `FACE-CROSS|${r.rid}|person`, rid: r.rid, f, val: otherBody, who, what: `another person stands in front of ${pc(otherBody)} % of this face (${names})`, tmpl: 'FACE-CROSS person', px: shPx, box: hbox, front: front ? (alias[front] ?? front) : null});
      }
      if (text >= 0.1) addH('TEXT-ON-FACE', 'WARN', text, `${(text * 100).toFixed(0)} % of the face is under ${by.filter((s) => s.startsWith('text')).join(', ')}`);
      if (own >= 0.2 && !FACE_OK.has(I.pose) && !I.elb) addH('OWN-ARM-ON-FACE', 'WARN', own, `${(own * 100).toFixed(0)} % of the face is covered by the figure's own arm or hand (pose ${I.pose}${I.hands ? ', explicit hands' : ''})`);
    }
  }
  // ---- what a blind review saw and the arm rules did not (2026-12-24): all WARN, "look at this picture" ----
  // (a kneel with the soft lap draws no 'body' piece, so its 'arms' piece is not in `alias`: pair it with its whole figure here)
  const own = {...alias};
  for (const a of rigs) if (a.info.layer === 'arms' && !own[a.rid]) { const w = whole.find((q) => same(q, a)); if (w) own[a.rid] = w.rid; }
  const ownId = (id) => own[id] ?? id;
  const partsOf = (g) => rigs.filter((q) => q === g.r || ownId(q.rid) === g.rid);
  // the browser tabs of one probe run can give the same person different rig ids from frame to frame, which would cut a
  // held fault into pieces too short to report: follow the PERSON (seed + robe) wherever that names one figure in the frame
  const person = (g) => { const k = `${g.I.seed}/${g.I.robe}`; return figs.filter((q) => !own[q.rid] && `${q.I.seed}/${q.I.robe}` === k).length === 1 ? k : g.rid; };
  // ... and the ARM and FACE rows follow the person too (2026-12-24, later). Until now they followed the rig id: measured on
  // the furnace, the ids of 680 of 1,155 neighbouring frame pairs differ, so a fault held for seconds could fall under its
  // minimum time in pieces and never be reported. `--by-id` gives the old behaviour (to compare).
  const pkOf = (rid) => { if (BY_ID) return rid; const g = figs.find((q) => q.rid === rid); return g ? person(g) : rid; };
  for (let i = frameStart; i < hits.length; i++) {
    const h = hits[i];
    if (h.rid === undefined) continue;
    h.key = h.key.replace(`|${h.rid}|`, `|${pkOf(h.rid)}|`);
    if (h.front) h.front = pkOf(h.front);
  }
  for (const g of figs) if (g.head?.scr?.c) headAt[f][pkOf(g.rid)] = g.head.scr.c;
  const warn = (det, g, side, v, msg) => ({det, lvl: 'WARN', key: `${det}|${person(g)}|${side}`, f, val: v, who: g.who, what: msg, tmpl: msg.replace(/-?\d+(\.\d+)?/g, '#'), px: g.shPx, box: g.box});
  // the points of every person on screen, and the points a planned touch recorded (a hand ON a jar or a rope is not empty)
  const people = reps.filter((q) => (q.part === 'rig' || q.part === 'head') && (q.op ?? 1) >= 0.3)
    .map((q) => ({id: ownId(q.rid), pts: Object.entries(q.scr).filter(([k]) => k !== 'TL' && k !== 'TR').map(([, p]) => p)}));
  const contacts = reps.filter((q) => q.part === 'contact' && q.scr?.c).map((q) => q.scr.c);
  for (const r of rigs) { if (r.info.brear !== undefined) recBeard = true; if (r.info.mirL !== undefined || r.info.mirR !== undefined) recMirror = true; }
  for (const g of figs) {
    if (g.tiny || g.I.hang > 0 || own[g.rid]) continue;
    const parts = partsOf(g), S = g.S, I = g.I;
    // (a0) WALK-WAY: where a TURNED figure stands, frame by frame (decided after the loop)
    { const yw = I.byaw ?? I.yaw;
      if (typeof yw === 'number' && I.layer !== 'arms' && I.layer !== 'body') { const sd = Math.sin((yw * Math.PI) / 180), to = sd > 0 ? 'right' : 'left';
        (ways[person(g)] ??= []).push({f, x: S.foot ? S.foot[0] : g.cx, sh: g.shPx, side: sd,
          hit: warn('WALK-WAY', g, '', Math.abs(yw), `the body is turned to the picture's ${to} but it moves to the ${to === 'right' ? 'left' : 'right'}: it walks backwards (give the walker the angle of his own way: locoRig(..., {turned: true}); if the camera travels with him, look first)`)}); } }
    // (a) BOARD-TILT. A body drawn in pieces (with an 'arms' or 'body' partner) already bends at the hips: not judged.
    if (I.layer !== 'arms' && I.layer !== 'body' && parts.length === 1 && S.foot) {
      const top = S.hipL && S.hipR ? mid(S.hipL, S.hipR) : mid(S.SL, S.SR), up = sub(top, S.foot);
      const a = deg(Math.atan2(up[0], -up[1])), q = squash(g.r);
      const lies = q !== null && q < FLOOR_VH;
      // a body whose shoulders have left the picture cannot be read as a board or as anything else (measured on the furnace:
      // a bound man falling out of the bottom of the frame, behind the flames, was reported for 0.8 s)
      const shY = (S.SL[1] + S.SR[1]) / 2, seen = shY > 0 && shY < VH;
      // ... and a board is read from the LEGS in one line with the trunk: the line from the feet to the hips must be in the
      // picture down to about the knees. Cut at the waist (a medium shot, or a body sinking out of the frame), a lean can as
      // well be a bend at hips nobody sees (2026-12-24, later: the same furnace man was still reported for 0.5 s)
      const legIn = Array.from({length: 21}, (_, i) => [S.foot[0] + (up[0] * i) / 20, S.foot[1] + (up[1] * i) / 20]).filter((p) => p[0] >= 0 && p[0] <= VW && p[1] >= 0 && p[1] <= VH).length / 21;
      (leans[person(g)] ??= []).push({f, a, foot: S.foot, sh: g.shPx, hit: seen && legIn >= LEG_SEEN && !lies && Math.abs(a) >= LEAN_MIN && Math.abs(a) <= LEAN_MAX
        ? warn('BOARD-TILT', g, '', Math.abs(a), `the whole body leans ${Math.abs(a).toFixed(0)}° as one straight piece (a board): a bow or a fall bends at the hips and knees; use a side-view drawing or the kneel / fall poses`) : null});
    }
    // (c) EMPTY-GRIP. The hands are the ones of the piece that draws the arms; a prop on any piece of the figure counts.
    const src = parts.find((q) => q.info.layer === 'arms') ?? g.r;
    if (g.shPx >= GRIP_PX && src.info.layer !== 'body') {
      const cand = [];
      for (const sd of ['L', 'R']) {
        const shape = src.info['hs' + sd], H = src.scr['H' + sd], O = src.scr[sd === 'L' ? 'HR' : 'HL'];
        if (!GRIPPING.has(shape) || !H || src.info['behind' + sd] || parts.some((q) => q.info['hold' + sd])) continue;
        if (H[0] < 0 || H[0] > VW || H[1] < 0 || H[1] > VH) continue;   // the hand is outside the picture
        if (O && len(sub(H, O)) <= GRIP_OWN * g.shPx) continue;
        if (contacts.some((p) => len(sub(H, p)) <= GRIP_OWN * g.shPx)) continue;
        if (people.some((q) => q.id !== g.rid && q.pts.some((p) => len(sub(H, p)) <= GRIP_NEAR * g.shPx))) continue;
        cand.push(warn('EMPTY-GRIP', g, sd, 1, `${src.scr['S' + sd][0] < g.cx ? 'screen-left' : 'screen-right'} hand: a closed hand (${shape}) with nothing recorded in it and nobody within reach: if it holds a thing the scene draws, pass the thing with \`hold\` so the fingers wrap it; if it takes hold of a person, place the hand by its palm on the body; if the closed hand is meant (a fist; a hand closed on a thing of the set, such as an arm rest), give it the shape \`fist\`, which this row does not count`));
      }
      // TWO closed hands LOW AT BOTH SIDES that mirror each other are two fists, or two hands closed on a thing of the set (the
      // arm rests of a throne: the furnace king, 26.0 s, reported as two empty grips until 2026-12-24, later). Nothing can be
      // seen to be missing from them. Not counted; said once in a note, because one thing carried low between two hands
      // (a plank, the two poles of a litter) looks the same to this check.
      const rl = handRel(src, 'L', g.shPx), rr = handRel(src, 'R', g.shPx);
      if (cand.length === 2 && rl && rr && src.info.hsL === src.info.hsR && rl[1] >= HANG_DOWN && rr[1] >= HANG_DOWN && Math.abs(rl[0] - rr[0]) <= PAIR_TOL && Math.abs(rl[1] - rr[1]) <= PAIR_TOL)
        pairs[person(g)] = (pairs[person(g)] ?? 0) + 1;
      else hits.push(...cand);
    }
    // (e) THE DRAWN HAND ITSELF (2026-12-24, round 3): the probe's own marks of the wrist and the fingers, where true hands are on
    const marks = Object.fromEntries(['L', 'R'].map((sd) => [sd, src.info['behind' + sd] ? null : reps.find((q) => q.rid === src.rid && q.part === (sd === 'L' ? 'handl' : 'handr') && (q.op ?? 1) >= 0.3)]));
    const inFrame = (P) => !!P && P[0] > 0 && P[0] < VW && P[1] > 0 && P[1] < VH;
    const thumb = Object.fromEntries(['L', 'R'].map((sd) => [sd, marks[sd] ? thumbSide(src, marks[sd], sd) : null]));
    if (g.shPx >= SMALLPX && src.info.layer !== 'body' && !(Math.abs(I.byaw ?? I.yaw ?? 0) > 25)) for (const sd of ['L', 'R']) {
      const m = marks[sd];
      if (!m || !inFrame(m.scr.w) || !inFrame(m.scr.x)) continue;
      const nm = `${src.scr['S' + sd][0] < g.cx ? 'screen-left' : 'screen-right'} hand (\`${sd.toLowerCase()}\`)`, k = m.info;
      // THUMB-OUT. An arm that hangs, with a hand that hangs with it (not one lifted from the wrist), nothing in it, on nothing
      const p = handRel(src, sd, g.shPx), dn = S.foot ? sub(S.foot, mid(S.SL, S.SR)) : [0, 1], hv = sub(m.scr.x, m.scr.w);
      const downward = (hv[0] * dn[0] + hv[1] * dn[1]) / (len(hv) * len(dn) || 1);
      if (p && p[1] >= HANG_DOWN && Math.abs(p[0]) <= HANG_SIDE && downward > 0.75 && thumb[sd] !== null && thumb[sd] >= THUMB_OUT && !parts.some((q) => q.info['hold' + sd])
        && !contacts.some((c) => len(sub(src.scr['H' + sd], c)) <= GRIP_OWN * g.shPx)) {
        const palm = (k.palm ?? 0) < -0.3, mir = src.info['mir' + sd] === true;
        hits.push(warn('THUMB-OUT', g, sd, thumb[sd], `${nm}: a hand that HANGS has its thumb pointing away from the body (${palm ? `its PALM is turned to the viewer, shape ${k.kind}: on a hanging arm that reads as a stiff, turned-out arm` : mir || I.back ? 'it is drawn as the other hand, `mirror`' : `shape ${k.kind}, turned the wrong way`}). While the arm hangs give it \`{kind: 'relaxed', roll: 30}\`${mir || I.back ? ' without `mirror`' : ''}, and change the shape only once the hand has left the side`));
      }
      // POINT-FINGER. The other fingers and the thumb must lie on ONE side of the raised finger
      if (String(k.kind).startsWith('point') && m.scr.b0 && len(hv) >= HAND_PX) {
        const w = m.scr.w, L = len(hv), a = sub(m.scr.b0, w), n = len(a) || 1;
        const off = Object.entries(m.scr).filter(([q]) => /^[ab][1-4]$/.test(q)).map(([, q]) => (a[0] * (q[1] - w[1]) - a[1] * (q[0] - w[0])) / n / L);
        if (off.some((v) => v >= BOTH_SIDES) && off.some((v) => v <= -BOTH_SIDES)) hits.push(warn('POINT-FINGER', g, sd, 1, `${nm}: folded fingers show on BOTH sides of the raised finger, so it can be taken for the middle finger. Show the BACK of the hand with the index at its outer edge: \`trueHand {kind: 'point', point: -88, palm: [180, -85]}\``));
      }
    }
    // what this person wears and holds, for the notes on cuts (only a person who is alone with these marks in the frame)
    if (g.shPx >= SMALLPX && g.cx > 0 && g.cx < VW && g.cy > 0 && g.cy < VH) {
      if (figs.filter((q) => !own[q.rid] && q.I.seed === I.seed && q.I.skin === I.skin).length === 1) (worn[`${I.seed}/${I.skin}`] ??= []).push({f, robe: I.robe ?? 'none', 'head covering': I.head ?? 'none', beard: I.beard ?? 'none', who: g.who});
      const pk = person(g);
      if (pk !== g.rid) (carried[pk] ??= []).push({f, h: parts.some((q) => q.info.holdL || q.info.holdR), x: g.cx, y: g.cy, w: g.shPx, who: g.who});
    }
    // (d) BACK-VIEW, only where the probe records the fields (probes made from 2026-12-24 on)
    if (I.back && g.shPx >= SMALLPX) {
      // a hood, a headcloth or a veiled hat hides the jaw from behind, and a short or trimmed beard does not reach past it:
      // measured 2026-12-24 on Nicholas v5, both gave a warning about nothing that could be seen
      const jawHidden = ['mantle', 'headcloth', 'klobuk'].includes(I.head), beardShows = I.beard && !['none', 'short', 'trimmed'].includes(I.beard);
      // only what is IN the picture counts (measured on the furnace: a head that fills the bottom corner of an over-the-shoulder
      // shot has its jaw and both hands below the frame, and was warned about twice)
      const inPic = (P, low) => !!P && P[0] > 0 && P[0] < VW && P[1] > 0 && P[1] < VH * low;
      const hd = heads[g.r.rid] ?? heads[g.rid], jawSeen = !hd?.scr?.b || inPic(hd.scr.b, 0.9);
      // HANDS. The rig draws a figure's two hands as seen from the FRONT. From behind, the hand at the right of the picture is
      // his real right hand, so a hand whose back or palm we see (one that reaches, holds or is laid on something) must be the
      // other hand's drawing (`mirror`), or its thumb is on the wrong side. A hand that HANGS is the other case: its thumb is
      // toward the body from the front AND from behind, so it keeps the front-view drawing, and mirrored its thumb points away
      // from the body (the owner on Nicholas v5: on a hand that hangs "his thumb should be facing his body"). Until 2026-12-24
      // (later) this row told every front-view hand of a back view to be mirrored: on Nicholas v5 at 31.0 s it named the
      // father's hand that was RIGHT (not mirrored, thumb inward) and passed the one that was wrong (mirrored, thumb outward).
      const shown = (sd) => src.info['mir' + sd] !== undefined && !src.info['behind' + sd] && inPic(src.scr['H' + sd], 0.98);
      const holds = (sd) => parts.some((q) => q.info['hold' + sd]);
      const state = (sd) => { const p = handRel(src, sd, g.shPx); return !p ? 'between' : p[1] >= HANG_DOWN && Math.abs(p[0]) <= HANG_SIDE ? 'hang' : p[1] <= OUT_DOWN || Math.abs(p[0]) >= OUT_SIDE ? 'out' : 'between'; };
      const name = (sd) => `${src.scr['S' + sd][0] < g.cx ? 'screen-left' : 'screen-right'} hand (\`${sd.toLowerCase()}\`)`;
      if (beardShows && !jawHidden && jawSeen && I.brear === 'none')
        hits.push(warn('BACK-VIEW', g, 'beard', 1, 'a bearded man seen from behind without his beard\'s rear shape (`beardRear: \'full\'` on the look): from behind he reads as another man'));
      if (src.info.layer !== 'body') {
        const both = ['L', 'R'].filter(shown);
        const reach = both.filter((sd) => src.info['mir' + sd] === false && state(sd) === 'out');
        const hung = both.filter((sd) => src.info['mir' + sd] === true && state(sd) === 'hang' && !holds(sd) && thumb[sd] === null);   // (round 3) where the thumb can be measured, THUMB-OUT says it
        if (reach.length) hits.push(warn('BACK-VIEW', g, 'reach', 1, `back view, ${reach.map(name).join(' and ')}: a hand that reaches or holds is drawn as a front-view hand. From behind it is his other hand, so the thumb is on the wrong side: \`trueHand={{${reach.map((sd) => `${sd.toLowerCase()}: {mirror: true}`).join(', ')}}}\`. Only that hand: a hand that hangs keeps the front-view drawing`));
        if (hung.length) hits.push(warn('BACK-VIEW', g, 'hang', 1, `back view, ${hung.map(name).join(' and ')}: a hand that HANGS is mirrored, so its thumb points away from the body. A hanging hand keeps the front-view drawing (thumb toward the body): take \`mirror\` off while it hangs, and put it on from the moment the hand leaves the side`));
        // between hanging and reaching, or hanging with a thing in it: the rule cannot decide which drawing is right
        if (both.some((sd) => state(sd) === 'between' || (state(sd) === 'hang' && holds(sd))) && both.some((sd) => (state(sd) === 'between' || (state(sd) === 'hang' && holds(sd))) && !(thumb[sd] !== null && thumb[sd] < 0))) unsure[person(g)] = (unsure[person(g)] ?? 0) + 1;
      }
    }
  }
  // (b) KNEEL-BOX: the lower piece of a kneeling body, wherever the pairing above put it
  for (const r of rigs) {
    if (r.info.layer !== 'body' || !r.info.hideBelow || (r.op ?? 1) < 0.3) continue;
    const g = figs.find((q) => q.rid === ownId(r.rid)), q = squash(r);
    if (!g || g.shPx < SMALLPX || q === null || q >= KNEEL_VH) continue;
    hits.push(warn('KNEEL-BOX', g, '', 1 - q, 'the kneeling body is the standing robe squashed into a box with no knees or feet: give the body action `kneelSoft` (long robe) or `kneelLegs` (short tunic), or draw the folded body as its own side view'));
  }
  // people in a row, all facing the lens
  const big = figs.filter((g) => g.shPx >= MINPX && !g.I.back && Math.abs(g.I.turn ?? 0) < 0.2 && g.S.foot).sort((a, b) => a.S.foot[0] - b.S.foot[0]);
  for (let i = 0; i + 2 < big.length; i++) {
    const grp = [big[i]];
    for (let j = i + 1; j < big.length; j++) if (Math.abs(big[j].S.foot[1] - big[i].S.foot[1]) < VH * 0.025 && Math.abs(big[j].shPx / big[i].shPx - 1) < 0.12) grp.push(big[j]);
    if (grp.length < 3) continue;
    const gaps = grp.slice(1).map((g, k) => g.S.foot[0] - grp[k].S.foot[0]);
    const mean = gaps.reduce((a, b) => a + b, 0) / gaps.length, sd = Math.sqrt(gaps.reduce((a, b) => a + (b - mean) ** 2, 0) / gaps.length);
    if (mean > 0 && sd / mean < 0.35 && mean < grp[0].shPx * 4.5) {
      const xs = grp.map((g) => g.cx), ys = grp.map((g) => g.cy);
      hits.push({det: 'ROW', lvl: 'WARN', key: `ROW|${grp.map((g) => pkOf(g.rid)).join('+')}|`, f, val: grp.length, who: 'group', what: `${grp.length} people stand in an evenly spaced row, all facing the lens`, tmpl: 'ROW', px: grp[0].shPx,
        box: [Math.round(Math.min(...xs) - grp[0].shPx), Math.round(Math.min(...ys) - grp[0].shPx * 1.5), Math.round(Math.max(...xs) + grp[0].shPx), Math.round(Math.max(...ys) + grp[0].shPx * 2)]});
      break;
    }
  }
  // people holding the same arm pose (not the rest pose): one finding per pose, however many people share it
  const posed = figs.filter((g) => !g.tiny && !g.I.back && g.L.HL && g.L.HR && (g.L.HL[1] < -260 || g.L.HR[1] < -260));
  const clusters = {};
  for (const g of posed) {
    const q = (v) => Math.round(v / 12);
    const m = g.I.flip ? -1 : 1;   // a mirrored twin is still a twin
    const sig = m > 0 ? `${q(g.L.HL[0])},${q(g.L.HL[1])},${q(g.L.HR[0])},${q(g.L.HR[1])}` : `${q(-g.L.HR[0])},${q(g.L.HR[1])},${q(-g.L.HL[0])},${q(g.L.HL[1])}`;
    (clusters[sig] ??= []).push(g);
  }
  for (const [sig, grp] of Object.entries(clusters)) {
    if (grp.length < 2) continue;
    const xs = grp.map((g) => g.cx), ys = grp.map((g) => g.cy), w = Math.max(...grp.map((g) => g.shPx));
    hits.push({det: 'TWIN-POSE', lvl: 'WARN', key: `TWIN-POSE|${sig}|`, f, val: grp.length, who: 'group', px: w, tmpl: 'TWIN-POSE',
      what: `${grp.length} of ${figs.filter((g) => !g.tiny).length} people hold the same arm pose (${grp[0].I.pose}${grp[0].I.hands ? ', explicit hands' : ''})`,
      box: [Math.round(Math.min(...xs) - w), Math.round(Math.min(...ys) - w * 1.5), Math.round(Math.max(...xs) + w), Math.round(Math.max(...ys) + w * 2)]});
  }
}

// BOARD-TILT: keep the frames where the lean is HELD; faster than LEAN_RATE is a body on its way down (or a cut)
for (const list of Object.values(leans)) {
  list.forEach((x, i) => {
    if (!x.hit) return;
    const near = [list[i - 1], list[i + 1]].filter((y) => y && Math.abs(y.f - x.f) <= every * 2);
    // a tipped body whose feet go DOWN the picture fast, before this frame and after it, is falling past (the bound man dropped
    // into the furnace, hidden by the flames, was reported for 0.5 s). The probe does not record what the scene draws in front
    // of a person, so the check cannot say whether such a fall is seen: it is not counted, and said in a note to look at.
    if (near.length && near.every((y) => (y.foot[1] - x.foot[1]) / ((y.f - x.f) / fps) > FLY * x.sh)) { flown.add(x.hit.key); return; }
    if (near.every((y) => Math.abs(y.a - x.a) / (Math.abs(y.f - x.f) / fps) <= LEAN_RATE)) hits.push(x.hit);
  });
}

// WALK-WAY: a run of neighbouring frames in which a turned body moves against its facing
for (const list of Object.values(ways)) {
  let run = [];
  const close = () => { if (run.length && (run[run.length - 1].f - run[0].f + every) / fps >= WAY_SECONDS) for (const x of run) hits.push(x.hit); run = []; };
  list.forEach((x, i) => {
    const y = list[i + 1], next = y && y.f - x.f <= every * 2 ? y : null;
    const v = next ? (next.x - x.x) / ((next.f - x.f) / fps) / Math.max(1, x.sh) : 0;
    if (next && Math.abs(x.side) >= WAY_SIDE && v * x.side < 0 && Math.abs(v) >= WAY_SPEED) run.push(x); else close();
  });
  close();
}

/* ---------- 1b. --jumps: an elbow or hand that moves much more than its target did in one step (needs --every 1) ---------- */
if (args.includes('--jumps')) {
  const prev = {};
  let worst = [];
  for (const f of framesSorted) {
    // the same person, piece by piece (seed, robe and layer), wherever that names ONE piece in the frame: a step drawn by
    // another browser tab has another rig id, and was skipped without a word until 2026-12-24
    const pieces = D.frames[f].filter((r) => r.part === 'rig'), pk = (r) => `${r.info.seed}/${r.info.robe}/${r.info.layer}`, seenN = {};
    for (const r of pieces) seenN[pk(r)] = (seenN[pk(r)] ?? 0) + 1;
    for (const r of pieces) {
      const whoK = !BY_ID && seenN[pk(r)] === 1 ? pk(r) : r.rid;
      for (const sd of ['L', 'R']) {
        const E = r.local['E' + sd], H = r.local['H' + sd], T = r.local['T' + sd];
        if (!E || !H || !T) continue;
        const k = `${whoK}|${sd}`, p = prev[k];
        if (p && f - p.f === every) {
          const dT = len(sub(T, p.T)), dE = len(sub(E, p.E)), dH = len(sub(H, p.H));
          const excess = Math.max(dE - (2.2 * dT + 6 * every), dH - (1.5 * dT + 6 * every));
          if (excess > 0) worst.push({f, k, dT, dE, dH, excess, pose: r.info.pose});
        }
        prev[k] = {f, E, H, T};
      }
    }
  }
  worst.sort((a, b) => b.excess - a.excess);
  console.log(`JUMPS ${D.comp}: ${worst.length} step(s) where an elbow or hand moved much more than its target`);
  worst.slice(0, 8).forEach((w) => console.log(`  frame ${w.f} ${w.k}: target moved ${w.dT.toFixed(1)}, elbow ${w.dE.toFixed(1)}, hand ${w.dH.toFixed(1)} units (pose ${w.pose})`));
  if (worst.length) process.exitCode = 1;
}

/* ---------- 2. join frames into findings that last ---------- */
const MIN_S = {'ELBOW-IN-TORSO': 0.3, 'CHICKEN-WING': 0.3, 'FOREARM-CROSS': 0.2, 'FACE-CROSS': 0.15, 'TEXT-ON-FACE': 0.3, 'OWN-ARM-ON-FACE': 0.3,
  'FREE-ARM': 0.5, 'TWIN-ARMS': 0.8, 'OVER-REACH': 0.3, 'ELBOW-UP': 0.3, ROW: 1.0, 'TWIN-POSE': 1.0,
  'BOARD-TILT': 0.4, 'KNEEL-BOX': 0.4, 'EMPTY-GRIP': 0.5, 'BACK-VIEW': 0.5, 'THUMB-OUT': 0.15, 'POINT-FINGER': 0.3, 'WALK-WAY': 0.4};
const byKey = {};
for (const h of hits) (byKey[h.key] ??= []).push(h);
const findings = [];
for (const list of Object.values(byKey)) {
  list.sort((a, b) => a.f - b.f);
  let run = [list[0]];
  const flush = () => {
    const dur = (run[run.length - 1].f - run[0].f + every) / fps;
    if (dur >= MIN_S[run[0].det] - 1e-6) {
      const peak = run.reduce((a, b) => (b.val > a.val ? b : a));
      let lvl = run.some((h) => h.lvl === 'FAIL') ? 'FAIL' : 'WARN', what = peak.what;
      // A FACE that is covered while its owner is MOVING FAST is a pass or an exit (a man falling into the flames, someone
      // walking behind a pillar), not a face that is held behind something: a WARN to look at, never a FAIL (2026-12-21).
      // Fast = the head travels more than 1.2 of its own shoulder width a second for the whole time it is covered.
      if (run[0].det === 'FACE-CROSS' && lvl === 'FAIL' && run.length >= 2 && /\|(scen|person)$/.test(run[0].key)) {
        const c = (h) => [(h.box[0] + h.box[2]) / 2, (h.box[1] + h.box[3]) / 2], a = c(run[0]), b = c(run[run.length - 1]);
        const sp = Math.hypot(b[0] - a[0], b[1] - a[1]) / ((run[run.length - 1].f - run[0].f) / fps);
        if (sp >= 1.2 * peak.px) { lvl = 'WARN'; what += ` (the figure is MOVING, ${sp.toFixed(0)} px a second: a pass or an exit, not a held face)`; }
        // ... and the same when the person IN FRONT is the one moving fast (a man falling past a face that stands still):
        // that person's head travels 1.2 shoulder widths of the covered figure a second or more across the run (2026-12-22)
        else if (peak.front) {
          const p0 = headAt[run[0].f]?.[peak.front], p1 = headAt[run[run.length - 1].f]?.[peak.front];
          if (p0 && p1) {
            const sf = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / ((run[run.length - 1].f - run[0].f) / fps);
            if (sf >= 1.2 * peak.px) { lvl = 'WARN'; what += ` (the person in front is MOVING, ${sf.toFixed(0)} px a second: a pass, not a held face)`; }
          }
        }
      }
      findings.push({det: run[0].det, lvl, from: run[0].f, to: run[run.length - 1].f, dur, peak: peak.f, who: peak.who, what, tmpl: peak.tmpl, px: Math.max(...run.map((h) => h.px)), box: peak.box, n: 1});
    }
  };
  for (let i = 1; i < list.length; i++) {
    if (list[i].f - list[i - 1].f <= every * 2) run.push(list[i]); else { flush(); run = [list[i]]; }
  }
  flush();
}
// the same mistake on many figures at the same time (a crowd of soldiers in one pose) is ONE finding: keep the biggest figure
const merged = [];
for (const x of findings.sort((a, b) => b.px - a.px)) {
  const m = merged.find((y) => y.det === x.det && y.lvl === x.lvl && y.tmpl === x.tmpl && x.who !== 'group' && x.from <= y.to + every && x.to >= y.from - every);
  if (m) { m.n++; m.from = Math.min(m.from, x.from); m.to = Math.max(m.to, x.to); m.dur = (m.to - m.from + every) / fps; } else merged.push({...x});
}
// the same mistake on the same character in several shots is ONE finding with a list of times
const idOf = (who) => who.replace(/^(left|centre|right) figure/, 'figure');
const perWho = [];
for (const x of merged.sort((a, b) => a.from - b.from)) {
  // (a named pose that is wrong is wrong on everyone who uses it: one finding for the whole cast)
  const poseWide = !x.tmpl.includes('explicit hands') && /^(ELBOW-IN-TORSO|CHICKEN-WING|FOREARM-CROSS|ELBOW-UP|TWIN-POSE)$/.test(x.det);
  const m = perWho.find((y) => y.det === x.det && y.tmpl === x.tmpl && (poseWide || (y.lvl === x.lvl && idOf(y.who) === idOf(x.who))));
  if (m) {
    if (!m.times.some(([a, b]) => a === x.from && b === x.to)) { m.times.push([x.from, x.to]); m.dur += x.dur; }
    m.n = poseWide ? m.n + x.n : Math.max(m.n, x.n);
    if (x.lvl === 'FAIL') m.lvl = 'FAIL';
    if (x.px > m.px) { m.px = x.px; m.peak = x.peak; m.box = x.box; m.what = x.what; m.who = x.who; }
  }
  else perWho.push({...x, times: [[x.from, x.to]]});
}
findings.length = 0;
findings.push(...perWho);
// many empty grips would bury the rest of the list: keep the longest ones and say how many more there were
const notes = [];
const grips = findings.filter((x) => x.det === 'EMPTY-GRIP').sort((a, b) => b.dur - a.dur), extra = new Set(grips.slice(GRIP_KEEP));
if (extra.size) {
  findings.splice(0, findings.length, ...findings.filter((x) => !extra.has(x)));
  notes.push(`EMPTY-GRIP: ${extra.size} more, shorter, not listed (the ${GRIP_KEEP} longest are)`);
}
const held = (o, min) => Object.values(o).filter((c) => (c * every) / fps >= min - 1e-6).length;
if (flown.size) notes.push(`BOARD-TILT: ${flown.size} tipped ${flown.size === 1 ? 'body' : 'bodies'} FALLING PAST not counted (the feet go down the picture faster than ${FLY} shoulder widths a second). Look at it once: a fall that is seen bends at the hips and knees`);
if (held(pairs, MIN_S['EMPTY-GRIP'])) notes.push(`EMPTY-GRIP: ${held(pairs, MIN_S['EMPTY-GRIP'])} figure(s) with two closed hands low at both sides not counted (two fists, or two hands on a thing of the set). Look once: if they carry one thing between them, pass it with \`hold\``);
if (held(unsure, MIN_S['BACK-VIEW'])) notes.push(`BACK-VIEW hands: ${held(unsure, MIN_S['BACK-VIEW'])} figure(s) with a hand between hanging and reaching, or hanging with a thing in it. The rule cannot decide: look at the thumb (toward the body on a hand that hangs; \`mirror\` once it reaches or holds)`);
const missing = [!recBeard && 'beard', !recMirror && 'hands'].filter(Boolean);
if (missing.length) notes.push(`back-view checks${missing.length === 1 ? ` (${missing[0]})` : ''}: not recorded in this probe (made before 2026-12-24)`);
// CUTS (round 3): the same person (seed and skin) in another robe, head covering or beard than when we last saw them; the same person
// (seed and robe) who held something in the last picture of one shot and nothing in the first of the next. Never a row: a change can
// be the story (years pass, he put the bag down). The owner's rule is that it is SEEN or SAID, and only a person can judge that.
const cuts = [];
for (const list of Object.values(worn)) for (let i = 1; i < list.length; i++) {
  const a = list[i - 1], b = list[i], ch = ['robe', 'head covering', 'beard'].filter((k) => a[k] !== b[k]);
  if (ch.length) cuts.push({f: b.f, kind: 'WEARS', what: `${b.who}: ${ch.map((k) => `${k} ${a[k]} -> ${b[k]}`).join(', ')} (last seen ${tcAt(a.f, fps)}). Was the change seen or said?`});
}
for (const list of Object.values(carried)) for (let i = 1; i < list.length; i++) {
  const a = list[i - 1], b = list[i], cut = b.f - a.f > every * 2 || Math.abs(Math.log(b.w / a.w)) > 0.18 || Math.hypot(b.x - a.x, b.y - a.y) > 1.2 * a.w;
  if (cut && a.h && !b.h) cuts.push({f: b.f, kind: 'HELD', what: `${b.who}: held something at ${tcAt(a.f, fps)}, empty hands in the next shot. Is the thing worn, put down in sight, or given away?`});
}
cuts.sort((a, b) => a.f - b.f);
findings.forEach((x) => { x.msg = `${x.who === 'group' ? '' : x.who + ' — '}${x.what}${x.n > 1 ? ` (${x.n} figure-shots like this)` : ''}`; });
findings.sort((a, b) => (a.lvl !== b.lvl ? (a.lvl === 'FAIL' ? -1 : 1) : a.from - b.from));

return {findings, notes, cuts, framesSorted, figureCount};
}

if (SELF) process.exit(selfTest());

/* ---------- 3. report ---------- */
const D = JSON.parse(fs.readFileSync(file, 'utf8'));
const fps = D.fps, every = D.every, [VW, VH] = D.viewport ?? [D.width, D.height];
const tc = (f) => tcAt(f, fps);
const {findings, notes, cuts, framesSorted, figureCount} = analyse(D);
// opt-in (2026-12-31): `--meant "DET@from-to=reason"` (seconds; may be given several times). A FAIL of that kind whose every
// time lies inside the window was asked for (people who wait with their arms crossed on the chest): it is printed as a WARN
// with the reason. Without the option nothing changes.
const MEANT = args.map((a, i) => (a === '--meant' ? args[i + 1] : null)).filter(Boolean)
  .map((q) => { const m = /^([A-Z-]+)@([\d.]+)-([\d.]+)=(.+)$/.exec(q); return m && {det: m[1], a: +m[2], b: +m[3], why: m[4]}; }).filter(Boolean);
for (const x of findings) {
  const m = x.lvl === 'FAIL' && MEANT.find((q) => q.det === x.det && x.times.every(([a, b]) => a / fps >= q.a - 1e-6 && (b + every) / fps <= q.b + 1e-6));
  if (m) { x.lvl = 'WARN'; x.msg += ` [meant: ${m.why}]`; }
}
const nFail = findings.filter((x) => x.lvl === 'FAIL').length, nWarn = findings.length - nFail;
console.log(`RIG AUDIT ${D.comp}: ${framesSorted.length} frames with people (every ${every}), ${figureCount} figure-frames`);
const counts = {};
findings.forEach((x) => { counts[`${x.lvl} ${x.det}`] = (counts[`${x.lvl} ${x.det}`] ?? 0) + 1; });
Object.entries(counts).sort().forEach(([k, v]) => console.log(`  ${String(v).padStart(3)}  ${k}`));
notes.forEach((n) => console.log(`  ${n}`));
cuts.slice(0, CUT_KEEP).forEach((c) => console.log(`  LOOK ${c.kind.padEnd(5)} ${tc(c.f)} ${c.what}`));
if (cuts.length > CUT_KEEP) console.log(`  LOOK: ${cuts.length - CUT_KEEP} more changes at cuts, not listed`);
console.log('');
for (const x of findings) {
  if (x.lvl === 'WARN' && args.includes('--quiet-warn')) continue;
  const when = x.times.slice(0, 3).map(([a, b]) => `${tc(a)}-${tc(b + every)}`).join(', ') + (x.times.length > 3 ? `, +${x.times.length - 3} more` : '');
  console.log(`${x.lvl} ${x.det.padEnd(16)} ${when} (${x.dur.toFixed(1)} s in all, look at frame ${x.peak}, ${Math.round(x.px)} px wide)\n       ${x.msg}`);
}
console.log(`\nRESULT: ${nFail ? 'FAIL' : nWarn ? 'PASS with warnings' : 'PASS'} — ${nFail} FAIL, ${nWarn} WARN`);
const jsonOut = val('--json', file.replace(/_probe\.json$/, '_rig.json'));
fs.writeFileSync(jsonOut, JSON.stringify({comp: D.comp, findings, cuts}, null, 1));

/* ---------- 4. evidence pictures: the peak frame with the place boxed ---------- */
if (evidenceN > 0 && findings.length) {
  const pick = findings.slice(0, evidenceN);
  const dir = path.join(path.dirname(file), `${D.comp}_rig`);
  fs.mkdirSync(dir, {recursive: true});
  const frames = [...new Set(pick.map((x) => x.peak))];
  const sc = 0.5;
  const r = spawnSync('node', ['tools/stills_multi.mjs', dir, String(sc), `${D.comp}:${frames.join(',')}`], {encoding: 'utf8', env: process.env});
  if (r.status !== 0) console.log('evidence stills failed: ' + (r.stderr ?? '').split('\n')[0]);
  pick.forEach((x, i) => {
    const src = path.join(dir, `${D.comp}-${String(x.peak).padStart(4, '0')}.png`);
    if (!fs.existsSync(src)) return;
    const kx = (D.width / VW) * sc, ky = (D.height / VH) * sc;
    const [x0, y0, x1, y1] = x.box;
    const bx = Math.max(0, Math.round(x0 * kx)), by = Math.max(0, Math.round(y0 * ky));
    const bw = Math.max(8, Math.round((x1 - x0) * kx)), bh = Math.max(8, Math.round((y1 - y0) * ky));
    const out = path.join(dir, `${String(i + 1).padStart(2, '0')}_${x.lvl}_${x.det}_f${x.peak}.jpg`);
    spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', `drawbox=x=${bx}:y=${by}:w=${bw}:h=${bh}:color=${x.lvl === 'FAIL' ? 'red' : 'yellow'}@0.95:t=5`, '-q:v', '3', out]);
  });
  frames.forEach((f) => fs.rmSync(path.join(dir, `${D.comp}-${String(f).padStart(4, '0')}.png`), {force: true}));
  console.log(`evidence pictures: ${dir}`);
}
process.exit(nFail || process.exitCode ? 1 : 0);   // --jumps sets exitCode 1 when it finds a pop: keep it (it was overwritten here until 2026-12-24)

/* ---------- 5. --self-test: made-up probes, each 2026-12-24 detector proved both ways ---------- */
function selfTest() {
  // one clean standing person: feet at (x, y), `k` px per rig unit, one arm hanging and one a little forward, a prop in neither.
  // `lean` tips the whole drawing about the feet, `sy` squashes it toward the ground, `info` / `local` change what is recorded.
  const rig = (o = {}) => {
    const {rid = 'r1', x = 540, y = 1500, k = 1.4, lean = 0, sy = 1, info = {}, local = {}} = o;
    const L = {SL: [-94, -405], SR: [94, -405], EL: [-108, -310], HL: [-104, -218], ER: [104, -308], HR: [128, -262], foot: [0, 0], hipL: [-100, -300], hipR: [100, -300], neck: [0, -430], ...local};
    L.TL ??= L.HL; L.TR ??= L.HR;
    const a = (lean * Math.PI) / 180, to = ([u, v]) => { const p = u * k, q = v * k * sy; return [x + p * Math.cos(a) - q * Math.sin(a), y + p * Math.sin(a) + q * Math.cos(a)]; };
    const scr = (pts) => Object.fromEntries(Object.entries(pts).map(([n, p]) => [n, to(p)]));
    const I = {seed: 1, x, y, scale: k, flip: false, back: false, turn: 0.3, pitch: 0, tilt: 0, pose: 'idle', layer: 'all', hands: true, holdL: false, holdR: false, hsL: 'relaxed', hsR: 'relaxed',
      build: 1, round: true, nat: true, behindL: false, behindR: false, elb: false, hang: 0, walking: false, hideBelow: false, robe: '#5A4030', skin: '#C89468', beard: 'medium', brear: 'full', mirL: false, mirR: false, ...info};
    for (const n of Object.keys(I)) if (I[n] === undefined) delete I[n];   // as JSON does
    const H = {c: [0, -545], r: [125, -545], t: [0, -670], b: [0, -420]};
    return [{rid, part: 'rig', op: 1, info: I, scr: scr(L), local: L},
      ...(I.layer === 'all' ? [{rid, part: 'head', op: 1, info: {back: I.back}, scr: scr(H), local: H, cover: {n: 20, face: 20, ownArm: 0, ownProp: 0, other: 0, text: 0, scenery: 0, by: []}}] : [])];
  };
  const probe = (n, at) => ({comp: 'SelfTest', fps: 30, every: 3, width: 1080, height: 1920, viewport: [1080, 1920], frames: Object.fromEntries(Array.from({length: n}, (_, i) => [i * 3, at(i)]))});
  const kneel = (sy, info = {}, k = 1.4) => () => [...rig({rid: 'lo', k, sy, info: {layer: 'body', hideBelow: true, ...info}}), ...rig({rid: 'up', k}), ...rig({rid: 'ar', k, info: {layer: 'arms'}})];
  const grip = {info: {hsR: 'grip'}, local: {HR: [150, -330]}};
  const fold = {local: {EL: [-40, -310], HL: [-60, -200]}};   // the screen-left elbow 60 units inside the body line
  const crowd = (n) => probe(12 * n, (i) => (i % 12 > 8 ? [] : rig({...grip, info: {hsR: 'grip', robe: `#0000${10 + Math.floor(i / 12)}`}})));   // n different men, one after the other
  const old = {brear: undefined, mirL: undefined, mirR: undefined}, back = {back: true};
  const NEW = ['BOARD-TILT', 'KNEEL-BOX', 'EMPTY-GRIP', 'BACK-VIEW', 'THUMB-OUT', 'POINT-FINGER', 'WALK-WAY'];
  const side = (a) => ({info: {yaw: a, byaw: a}});   // a figure turned to the side (stage 7)
  // a figure with the probe's marks of its hand: `th` = the thumb's side in hand lengths (+ = away from the body), `u` = where the
  // fingers point (in the picture), `o` = as for rig(); more marks (`pts`, in hand lengths along / across the finger direction)
  const withHand = (sd, th, o = {}, h = {}) => {
    const r = rig(o), b = r[0], {u = [0, 1], L = 90, kind = 'relaxed', palm = 0.61, pts = {}, op = 1} = h, w = b.scr['H' + sd], out = b.scr['S' + sd][0] > b.scr[sd === 'L' ? 'SR' : 'SL'][0] ? 1 : -1;
    let n = [-u[1], u[0]]; if (n[0] * out < 0) n = [-n[0], -n[1]];
    const at = ([along, across]) => [w[0] + (u[0] * along + n[0] * across) * L, w[1] + (u[1] * along + n[1] * across) * L];
    return [...r, {rid: b.rid, part: sd === 'L' ? 'handl' : 'handr', op, info: {kind, palm, roll: 0, L: 60}, local: {}, scr: {w, x: at([1, 0]), a4: at([0.5, th]), ...Object.fromEntries(Object.entries(pts).map(([k, p]) => [k, at(p)]))}}];
  };
  const upHand = {local: {HR: [150, -420]}}, upU = {u: [0, -1]}, point = (pts, o = {}) => withHand('R', 0.2, upHand, {...upU, kind: 'point', pts: {a0: [1, 0], b0: [1.4, 0], ...pts}, ...o});
  const cases = [   // name, probe, the new rows it must give (no more, no less), a note it must or must not print
    ['a clean standing figure (no row of any kind)', probe(20, () => rig()), [], {clean: true}],
    ['the whole figure tipped 25 degrees', probe(20, () => rig({lean: 25})), ['BOARD-TILT']],
    ['... with a new rig id every other frame (parallel tabs)', probe(20, (i) => rig({rid: `r${i % 2}`, lean: 25})), ['BOARD-TILT']],
    ['... tipped the other way', probe(20, () => rig({lean: -40})), ['BOARD-TILT']],
    ['... tipped, but the shoulders are below the frame', probe(20, () => rig({lean: 25, y: 2600})), []],
    ['... cut at the waist by the frame: the legs are not seen', probe(20, () => rig({lean: 25, y: 2330})), [], {noNote: 'BOARD-TILT'}],
    ['... cut at the ankles: the knees and up are seen', probe(20, () => rig({lean: 25, y: 1990})), ['BOARD-TILT']],
    ['... a tipped body falling past (the furnace: dropped behind the flames)', probe(20, (i) => rig({lean: 23, y: 900 + i * 81})), [], {note: 'FALLING PAST'}],
    ['... a tipped walker coming at the lens (1.2 shoulder widths a second)', probe(20, (i) => rig({lean: 25, y: 1100 + i * 32})), ['BOARD-TILT'], {noNote: 'BOARD-TILT'}],
    ['... a 10 degree lean', probe(20, () => rig({lean: 10})), []],
    ['... a lean that passes in 0.2 s', probe(20, (i) => rig({lean: i === 8 || i === 9 ? 20 : 0})), []],
    ['... a fall passing through at 120 degrees a second', probe(20, (i) => rig({lean: Math.min(90, i * 12)})), []],
    ['... a body lying at 85 degrees', probe(20, () => rig({lean: 85})), []],
    ['... a sleeper on the floor (foreshortened by the projection)', probe(20, () => rig({lean: 60, sy: 0.72})), []],
    ['... a bow drawn in pieces, bent at the hips', probe(20, () => [...rig({rid: 'up', lean: 30}), ...rig({rid: 'ar', lean: 30, info: {layer: 'arms'}})]), []],
    ['a kneeling robe squashed to half its height', probe(20, kneel(0.5)), ['KNEEL-BOX']],
    ['... a lower piece that is not squashed (kneelLegs)', probe(20, kneel(1)), []],
    ['... squashed for 0.2 s only (on the way down)', probe(20, (i) => kneel(i === 8 || i === 9 ? 0.5 : 1)()), []],
    ['... a sitting body (feet drawn)', probe(20, kneel(0.75, {hideBelow: false})), []],
    ['... a small far figure', probe(20, kneel(0.5, {}, 0.2)), []],
    ['a gripping hand with nothing in it', probe(20, () => rig(grip)), ['EMPTY-GRIP']],
    ['... the same grip WITH hold', probe(20, () => rig({...grip, info: {hsR: 'grip', holdR: true}})), []],
    ['... the same grip next to another figure', probe(20, () => [...rig(grip), ...rig({rid: 'r2', x: 870, info: {seed: 2, robe: '#333333'}})]), []],
    ['... another figure on the far side of the frame', probe(20, () => [...rig({...grip, x: 240, k: 0.8}), ...rig({rid: 'r2', x: 900, k: 0.8, info: {seed: 2, robe: '#333333'}})]), ['EMPTY-GRIP']],
    ['... gripping his own other hand', probe(20, () => rig({info: {hsR: 'grip'}, local: {HL: [-20, -250], HR: [22, -262]}})), []],
    ['... on a planned touch (a jar, a rope)', probe(20, () => { const r = rig(grip); return [...r, {rid: 't', part: 'contact', info: {}, scr: {c: r[0].scr.HR}, local: {c: [0, 0]}}]; }), []],
    ['... for 0.3 s only', probe(20, (i) => rig(i > 4 && i < 8 ? grip : {})), []],
    ['... a figure 50 px wide', probe(20, () => rig({...grip, k: 0.265})), []],
    ['two closed hands low at both sides (the furnace king on his throne)', probe(20, () => rig({info: {hsL: 'grip', hsR: 'grip'}, local: {HL: [-156, -238], HR: [156, -238]}})), [], {note: 'two closed hands'}],
    ['... one of them further out (a shovel held low across the body)', probe(20, () => rig({info: {hsL: 'grip', hsR: 'grip'}, local: {HL: [-128, -245], HR: [98, -260]}})), ['EMPTY-GRIP'], {noNote: 'two closed hands'}],
    ['... both held up (two grips at chest height)', probe(20, () => rig({info: {hsL: 'grip', hsR: 'grip'}, local: {HL: [-150, -330], HR: [150, -330]}})), ['EMPTY-GRIP'], {noNote: 'two closed hands'}],
    ['... two fists named as fists (never counted, no note)', probe(20, () => rig({info: {hsL: 'fist', hsR: 'fist'}, local: {HL: [-104, -218], HR: [104, -218]}})), [], {noNote: 'EMPTY-GRIP'}],
    ['ten men with empty grips: eight are listed', crowd(10), ['EMPTY-GRIP'], {count: 8, note: 'EMPTY-GRIP: 2 more'}],
    ['a bearded man from behind, no rear beard', probe(20, () => rig({info: {...back, brear: 'none'}})), ['BACK-VIEW'], {says: 'beardRear'}],
    ['... with the rear beard drawn', probe(20, () => rig({info: back})), [], {noNote: 'back-view'}],
    ['... a man with no beard', probe(20, () => rig({info: {...back, beard: 'none', brear: 'none'}})), []],
    ['... a short beard (it does not reach past the jaw)', probe(20, () => rig({info: {...back, beard: 'short', brear: 'none'}})), []],
    ['... a long beard under a hood', probe(20, () => rig({info: {...back, beard: 'long', head: 'mantle', brear: 'none'}})), []],
    ['... a long beard under a plain band', probe(20, () => rig({info: {...back, beard: 'long', head: 'band', brear: 'none'}})), ['BACK-VIEW'], {says: 'beardRear'}],
    ['... the same look seen from the front', probe(20, () => rig({info: {brear: 'none', mirL: false, mirR: false}})), []],
    ['a back view, both hands hang, front-view drawings (right as drawn)', probe(20, () => rig({info: {...back, mirL: false, mirR: false}})), [], {noNote: 'BACK-VIEW'}],
    ['... a front-view hand that reaches', probe(20, () => rig({info: back, local: {HR: [150, -330]}})), ['BACK-VIEW'], {says: 'r: {mirror: true}'}],
    ['... the same reaching hand, mirrored', probe(20, () => rig({info: {...back, mirR: true}, local: {HR: [150, -330]}})), [], {noNote: 'BACK-VIEW'}],
    ['... a mirrored hand that hangs (Nicholas v5, 31.0 s: thumb outward)', probe(20, () => rig({info: {...back, mirL: true}})), ['BACK-VIEW'], {says: 'HANGS'}],
    ['... a front-view hand half-way up (the rule cannot decide)', probe(20, () => rig({info: back, local: {HR: [140, -285]}})), [], {note: 'look at the thumb'}],
    ['... a hanging hand with a thing in it (the rule cannot decide)', probe(20, () => rig({info: {...back, holdL: true}})), [], {note: 'look at the thumb'}],
    ['... both of them hidden behind the body', probe(20, () => rig({info: {...back, mirL: false, mirR: false, behindL: true, behindR: true}})), []],
    ['... over a shoulder: the jaw and both hands are below the frame', probe(20, () => rig({y: 2700, info: {...back, brear: 'none', mirL: false, mirR: false}})), []],
    ['a back view in an older probe (fields not recorded)', probe(20, () => rig({info: {...back, ...old}})), [], {note: 'back-view checks: not recorded in this probe'}],
    // the OLD rows follow the person too (`all` = every row the case must give, of any level)
    ['an elbow folded into the chest, held (an old row)', probe(20, () => rig(fold)), [], {all: ['ELBOW-IN-TORSO']}],
    ['... with a new rig id on every frame (parallel tabs)', probe(20, (i) => rig({...fold, rid: `t${i}`})), [], {all: ['ELBOW-IN-TORSO']}],
    ['... two men in turn under ONE rig id, 0.2 s each: not glued', probe(20, (i) => rig({...fold, info: i % 4 < 2 ? {} : {seed: 2, robe: '#333333'}})), [], {clean: true}],
    ['... two men with the SAME seed and robe, ids new each frame (not followed: the known limit)', probe(20, (i) => [...rig({...fold, rid: `a${i}`, x: 300}), ...rig({...fold, rid: `b${i}`, x: 780})]), [], {all: ['TWIN-POSE']}],
    // a kneel with the drawn lap: the whole figure, then its arms a second time over the lap. One person, not two
    ['a kneeling man with the drawn lap: his arms drawn again are not a second person', probe(20, () => [...rig({rid: 'up'}), ...rig({rid: 'ar', info: {layer: 'arms'}})]), [], {clean: true}],
  ];
  // round 3 (2026-12-24): the thumb and the pointing finger read from the drawn hand; what changes at a cut
  const later = (n, a, b, gap = 0) => probe(n * 2 + gap, (i) => (i < n ? a() : i < n + gap ? [] : b()));
  cases.push(
    ['a hanging hand, thumb toward the body, front view', probe(20, () => withHand('R', -0.29)), [], {clean: true}],
    ['... thumb away from the body: the palm hangs to the viewer', probe(20, () => withHand('R', 0.23, {}, {kind: 'palmUp', palm: -0.7})), ['THUMB-OUT'], {says: 'PALM'}],
    ['... the same on the other arm', probe(20, () => withHand('L', 0.23, {}, {kind: 'palmUp', palm: -0.7})), ['THUMB-OUT'], {says: 'screen-left'}],
    ['... for one frame only (0.1 s)', probe(20, (i) => withHand('R', i === 8 ? 0.23 : -0.29)), []],
    ['... for 0.2 s (Nicholas v5, 31.0 s)', probe(20, (i) => withHand('L', i === 8 || i === 9 ? 0.29 : -0.29, {info: back})), ['THUMB-OUT'], {says: 'mirror'}],
    ['... the arm raised to the side', probe(20, () => withHand('R', 0.4, {local: {HR: [190, -330]}}, {u: [0.9, 0.44]})), []],
    ['... the arm hangs but the hand is lifted from the wrist', probe(20, () => withHand('R', 0.4, {}, {u: [1, 0.1]})), []],
    ['... with a thing in it', probe(20, () => withHand('R', 0.4, {info: {holdR: true}})), []],
    ['... on a planned touch', probe(20, () => { const r = withHand('R', 0.4); return [...r, {rid: 't', part: 'contact', info: {}, scr: {c: r[0].scr.HR}, local: {c: [0, 0]}}]; }), []],
    ['... a hand hidden behind the body', probe(20, () => withHand('R', 0.4, {info: {behindR: true}})), []],
    ['... a hand too small to read', probe(20, () => withHand('R', 0.4, {}, {L: 15})), []],
    ['... a hand below the frame', probe(20, () => withHand('R', 0.4, {y: 2320})), []],
    ['from behind: a mirrored hanging hand, measured (one row, not two)', probe(20, () => withHand('R', 0.48, {info: {...back, mirR: true}})), ['THUMB-OUT'], {count: 1, says: 'mirror'}],
    ['... a mirrored hanging palm whose thumb is toward the body', probe(20, () => withHand('R', -0.23, {info: {...back, mirR: true}}, {palm: -0.7})), [], {noNote: 'BACK-VIEW'}],
    ['... a raised front-view hand, its thumb drawn on the outer side', probe(20, () => withHand('R', 0.47, {info: back, ...upHand}, upU)), ['BACK-VIEW'], {says: 'r: {mirror: true}'}],
    ['... a raised palm to us: still named (the thumb side alone cannot clear it)', probe(20, () => withHand('R', -0.4, {info: back, ...upHand}, {...upU, palm: -0.9})), ['BACK-VIEW']],
    ['... a hanging hand with a thing in it, thumb toward the body', probe(20, () => withHand('L', -0.29, {info: {...back, holdL: true}})), [], {noNote: 'look at the thumb'}],
    ['a pointing hand, the back of the hand: fingers on one side', probe(20, () => point({a1: [0.8, 0.07], a2: [0.75, 0.18], a3: [0.7, 0.29]})), []],
    ['... folded fingers on both sides of the raised one', probe(20, () => point({a2: [0.8, -0.11], a3: [0.7, -0.23], a4: [0.5, 0.12]})), ['POINT-FINGER']],
    ['... the same marks on an open hand', probe(20, () => point({a2: [0.8, -0.11], a3: [0.7, -0.23], a4: [0.5, 0.12]}, {kind: 'open'})), []],
    ['the same man in another robe after a cut', later(10, () => rig(), () => rig({info: {robe: '#112233'}})), [], {cut: 'robe #5A4030 -> #112233'}],
    ['... another man (other skin) with the same seed', later(10, () => rig(), () => rig({info: {robe: '#112233', skin: '#E0B088'}})), [], {cuts: 0}],
    ['... the same clothes in a new place', later(10, () => rig(), () => rig({x: 300, k: 2})), [], {cuts: 0}],
    ['a staff in his hand, then a cut and empty hands (Goliath, 19.1 s)', later(10, () => rig({info: {holdR: true}}), () => rig({k: 2})), [], {cut: 'empty hands'}],
    ['... he lets go of it inside one shot', later(10, () => rig({info: {holdR: true}}), () => rig()), [], {cuts: 0}],
    ['... still holding it after the cut', later(10, () => rig({info: {holdR: true}}), () => rig({k: 2, info: {holdR: true}})), [], {cuts: 0}],
  );
  cases.push(   // stage 7 (turned views): a turned body must move the way it faces
    ['a turned walker who goes the way he faces', probe(20, (i) => rig({...side(90), x: 100 + i * 45})), []],
    ['... who moves AGAINST his facing (walks backwards)', probe(20, (i) => rig({...side(90), x: 960 - i * 45})), ['WALK-WAY'], {says: 'walks backwards'}],
    ['... turned left and going left', probe(20, (i) => rig({...side(-90), x: 960 - i * 45})), []],
    ['... turned left and going right', probe(20, (i) => rig({...side(-90), x: 100 + i * 45})), ['WALK-WAY']],
    ['... at three quarters, against his facing', probe(20, (i) => rig({...side(45), x: 960 - i * 45})), ['WALK-WAY']],
    ['... turned, standing still', probe(20, () => rig(side(90))), []],
    ['... turned, a slow drift against his facing (a camera that eases)', probe(20, (i) => rig({...side(90), x: 600 - i * 8})), []],
    ['... against his facing for 0.3 s only (a step back)', probe(20, (i) => rig({...side(90), x: 500 + (i > 6 && i < 10 ? -(i - 6) * 45 : i >= 10 ? -135 : 0)})), []],
    ['... seen from the front or the back (10 and 170 degrees): not judged', probe(20, (i) => rig({...side(i % 2 ? 10 : 170), x: 960 - i * 45})), []],
    ['a front-view figure that slides (no turned view): not judged here', probe(20, (i) => rig({x: 960 - i * 45})), []],
  );
  let bad = 0;
  for (const [name, P, want, o = {}] of cases) {
    const {findings, notes, cuts} = analyse(P);
    const mine = findings.filter((x) => NEW.includes(x.det)), got = [...new Set(mine.map((x) => x.det))];
    let ok = got.sort().join() === [...want].sort().join() && mine.every((x) => x.lvl === 'WARN') && (!o.clean || findings.length === 0) && (!o.count || mine.length === o.count)
      && (!o.note || notes.filter((n) => n.includes(o.note)).length === 1) && (!o.noNote || !notes.some((n) => n.includes(o.noNote))) && (!o.says || (mine.length === 1 && mine[0].what.includes(o.says)))
      && (!o.all || [...new Set(findings.map((x) => x.det))].sort().join() === [...o.all].sort().join());
    ok = ok && (o.cuts === undefined || cuts.length === o.cuts) && (!o.cut || (cuts.length === 1 && cuts[0].what.includes(o.cut)));
    if (!ok) bad++;
    console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(62)} ${(o.all ? [...new Set(findings.map((x) => x.det))] : got).join(', ') || '-'}${ok ? '' : `   (wanted ${want.join(', ') || 'nothing'}; notes: ${notes.join(' | ') || 'none'}; all: ${findings.map((x) => x.det).join(', ')})`}`);
  }
  console.log(`\nSELF-TEST: ${bad ? 'FAIL' : 'PASS'}, ${cases.length - bad} of ${cases.length} cases`);
  return bad ? 1 : 0;
}
