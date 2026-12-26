/* CAMERA RECIPES (stage 5, the camera, 2026-12-25). OPT-IN, per shot. A NEW file: no finished video imports it.

   PLAIN WORDS: the camera standard (CameraStd.ts) has every part a move needs, and 133 of its 147 functions were never
   called by a finished video. A recipe is ONE call that puts those parts together for one story job, gives back the
   camera for every second AND the reason for the move, and can check itself.

     const r = followWalker({mode: 'behind', walker: {feet: (t) => at(routeAt(route, t).x)}, dir: [0, 0, -1],
                             t0: 0, t1: 7, word: route.tEnd, why: 'we go with him and do not know what waits at the door'});
     const cam = r.camAt(t);                       // the camera of this frame
     const rep = r.check({walls, near, far});      // speed, subject whole, no wall crossed, real parallax, holy limits
     notes.push(r.note);                           // the MoveNote for checkMoves()

   THE RECIPES
     followWalker   behind / lead (in front, walking backwards) / beside: the walker held at a chosen place on the screen
                    with a soft lag (THE spring), settling when he stops on a word
     pullOut        from a detail to the whole, ending on a held frame          (pullBackReveal)
     pushIn         a slow push that settles ON a word                          (springMove + springLead)
     panWith        the camera stands and turns with a mover
     tiltUp         from the foot of a thing to its top: size                   (panReveal, upward)
     craneUp        rise and draw back to end a scene (never over a holy figure)
     arcSmall       a small arc: only as far as flat people allow (15 degrees; 25 is refused)
     rackBetween    the focus goes from one thing to another on a word          (focusPull + lensDof)
     enterByDoor    through a doorway toward what is inside                     (doorReveal)
     lockOff        a held frame that is a CHOICE and says why

   WHAT THE CHECK KNOWS: numbers only. It cannot see the picture: whether the move helps the story is judged by a person
   on the rendered clip. The people are flat drawings over a 3D set: a wall between the lens and a person is drawn BEHIND
   the person, so `sight` fails a recipe whose line of sight crosses a wall.
   HOLY: a shot is holy when the flag says so, when `subject.holy` says so, or when the subject's name, the id or the reason NAMES
   a holy person (`namesHoly`): any one is enough and none of them can switch another off. Then the top speed is CAM_SPEED.holy,
   the camera may not look down on the figure (15 degrees or more, in ANY frame that shows him), a push under 1.2 s is refused
   as a punch-in, an arc over 15 degrees and a crane up are refused, and nothing here ever rolls or shakes the camera.
   THE GAP THAT STAYS: a subject called "the man" or "s1" with no `holy` cannot be known as Christ. The check then WARNS that
   nobody has said who he is. A camera changed AFTER the recipe (a shake, a roll) is not seen here. */
import {Cam3, FRAME_H, FRAME_W, V3, add, clamp, clamp01, cross, dist, dot, len, lerpV, mul, norm, projectPoint, sub} from './Lens';
import {critStep, omegaFor} from './CameraOperator';
import {CAM_SPEED, CAM_SPRING, MoveNote, ParallaxReport, checkMoves, checkParallax, doorReveal, focusPull, frameExact, lensDof, moveSpeed, panReveal, pullBackReveal, springLead, springMove} from './CameraStd';

const D2R = Math.PI / 180;
export type Issue = {level: 'FAIL' | 'WARN'; what: string};
/** metres of picture height from which a standing grown person can be WHOLE inside the safe part of this tall frame. Under it the
    frame cuts the body by design (a waist or a chest size) and only the head must stay whole. */
export const BODY_H = 2.95;
/** a person (or a thing) the shot is about. `feet` = its place on the floor at second t, metres. */
export type Subject = {feet: (t: number) => V3; /** top of the hair above the floor, m (a grown 2027 figure: 1.92 x its heightK; measured on the stage 5 stills) */ h?: number; /** eyes above the floor, m (1.5 x heightK) */ eye?: number;
  /** half its width, m (0.4) */ halfW?: number; name?: string; /** Christ, His mother, a saint, an angel */ holy?: boolean};
/** a straight wall (or any box the lens must stay out of and must not look through), metres */
export type WallBox = {min: V3; max: V3; name?: string};
/** a round thing the lens must not pass through (a pillar, a person): centre and radius, metres */
export type Block = {at: V3; r: number; name?: string; /** it is drawn in the foreground layer, so it may pass in front of a person */ front?: boolean};
export type CheckOpts = {walls?: WallBox[]; blocks?: Block[]; /** a thing near the lens and a thing far away, both in the shot: for the parallax measure */ near?: V3; far?: V3; fps?: number};
export type RecipeStats = {top: number; mean: number; turn: number; travel: number; /** degrees the camera stands above (+) or below (-) the subject's eyes, lowest and highest */ elev: [number, number]; /** degrees the lens itself is tilted down (+) or up (-) */ tilt: [number, number]; headY: [number, number]; headX: [number, number]; feetY: [number, number]; H: [number, number]; parallax?: ParallaxReport; settled?: number};
export type RecipeReport = {ok: boolean; issues: Issue[]; stats: RecipeStats; lines: string[]};
export type Recipe = {
  id: string; move: string; /** how the camera is carried: sets the top speed */ kind: keyof typeof CAM_SPEED; t0: number; t1: number; holy: boolean; /** the caller wrote holy: true or false (else the check asks) */ said?: boolean;
  camAt: (t: number) => Cam3; note: MoveNote; subject?: Subject;
  /** which part of the subject must stay whole in the frame: the whole body, or the head (a close size cuts the body by design) */ keep: 'body' | 'head' | 'none';
  /** rack focus only: the focus distance at second t (give it to lensDof / dofChars) */ focusAt?: (t: number) => number;
  /** a follow only (stage 7): the angle the walker is seen at through this camera at second t, for `<LampRig turned={...}>`
      (0 = his face, 90 = his side as he goes to the right, 180 = his back) */ turnedAt?: (t: number) => number;
  check: (o?: CheckOpts) => RecipeReport;
};
type Common = {id?: string; t0: number; t1: number; /** why the camera does this, in the story's own words (12 letters or more) */ why: string; holy?: boolean};

/** the part of the frame a whole person must stay in (phone truth, skill phone-screen: nothing important above y 260 or below y 1490) */
export const WHOLE = {x0: 60, x1: 1020, y0: 260, y1: 1490};
/** the eyes of the main person stay in this band (20 to 58 % of the height); the caption band is 60 to 74 % */
export const EYE_BAND = {y0: 0.2 * FRAME_H, y1: 0.58 * FRAME_H}, CAPTION_BAND = {y0: 0.6 * FRAME_H, y1: 0.74 * FRAME_H};
/** how far a camera may swing round FLAT people before the card shows. Our own working numbers (the research found no measured
    value): up to 15 degrees reads; 25 and more is refused. */
export const FLAT_ARC = {ok: 15, refuse: 25};
/** how steeply a camera may look down or up at FLAT people (degrees); a holy figure is never looked down on (15 = "high") */
export const FLAT_ELEV = {warn: 25, refuse: 40, holyHigh: 15, holyWorm: -25};

/** The holy names (the same list as HOLY_NAMES in tools/picture_pick.py; `python tools/camera_pick.py --self-test` fails when the two differ). */
export const HOLY_NAME_LIST = `
  aaron abednego abel abraham adam agnes almighty ambrose amos andrew angel angels anna anthony apostle apostles aquila archangel archangels athanasius
  athenagoras augustine azariah balaam baptiser baptist baptizer barbara barnabas bartholomew basil benedict blandina caleb catherine cecilia cherub
  cherubim christ christopher chrysostom clement cleopas constantine cornelius creator cyprian cyril daniel david deborah demetrius disciple disciples
  dorcas elijah elisha elizabeth emmanuel enoch enos ephrem esther eutychus evangelist evangelists eve ezekiel ezra felicity francis gabriel galilean
  galilee george gideon godhead gregory habakkuk hagar haggai hananiah hannah helena hosea ignatius immanuel irenaeus isaac isaiah ishmael jacob james
  jehovah jeremiah jerome jesus joachim joakim job joel john jonah jonathan joseph joshua justin lazarus leah lucy luke lydia macarius magdalene magi
  malachi manger mark martha martyr martyrs mary matthew matthias melchizedek meshach messiah methuselah micah michael miriam mishael monica mordecai
  moses naaman nahum nathan nazarene nazareth nehemiah nicholas nicodemus noah obadiah onesimus origen pachomius patrick paul perpetua peter philemon
  philip phoebe polycarp priscilla prophet prophets rachel raphael rebekah redeemer ruth saint saintly saints samson samuel sarah saul savior saviour
  seraph seraphim shadrach silas simeon solomon spirit st stephen symeon tabitha teresa tertullian thaddaeus theotokos thomas timothy titus trinity
  valentine virgin yahweh zacchaeus zebedee zechariah zephaniah zerubbabel`.trim().split(/\s+/);
const HOLY_SET = new Set(HOLY_NAME_LIST), PLAIN_WORDS = new Set(['mark', 'job', 'eve', 'spirit']);   // these are also everyday words: they count only with a capital letter
const HOLY_PHRASE = /\b(sons? of (god|man|david)|mother of (god|jesus)|holy (one|spirit|family|child|bishop|man|woman|figure|walker)|good shepherd|(king|lord) of (kings|lords|glory)|most high|risen one|lamb of god|word of god|the lord|god)\b/i;
/** does this text name a holy person? A name, a phrase, or a title written with a capital letter inside a sentence */
export const namesHoly = (text?: string): boolean => {
  const s = String(text ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '');
  if (HOLY_PHRASE.test(s) || /\S\s+(Teacher|Master|Rabbi|Lamb|Shepherd|Word|Lord|Virgin|Carpenter)\b/.test(s)) return true;
  return (s.match(/[A-Za-z]+/g) ?? []).some((w) => { const l = w.toLowerCase(); return (HOLY_SET.has(l) || (l.endsWith('s') && HOLY_SET.has(l.slice(0, -1)))) && !(w === l && PLAIN_WORDS.has(l)); });
};
/** holy when ANY of them says so: the flag, the subject, a name. `holy: false` never clears a name or a holy subject. */
const holyOf = (o: {holy?: boolean; why?: string; id?: string}, S?: Subject): boolean => !!o.holy || !!S?.holy || namesHoly(S?.name) || namesHoly(o.why) || namesHoly(o.id?.replace(/[_-]/g, ' '));

const eyeOf = (s: Subject, t: number): V3 => { const f = s.feet(t); return [f[0], f[1] + (s.eye ?? 1.5), f[2]]; };
const yawOf = (c: V3) => Math.atan2(c[0], c[2]) / D2R;
const flat = (v: V3): V3 => norm([v[0], 0, v[2]]);
const inBox = (p: V3, b: WallBox, pad = 0.12) => [0, 1, 2].every((k) => p[k] > b.min[k] - pad && p[k] < b.max[k] + pad);
/** does the straight line from a to b pass through the box? (the slab test) */
export const crossesBox = (a: V3, b: V3, box: WallBox): boolean => {
  let t0 = 0, t1 = 1;
  for (let k = 0; k < 3; k++) {
    const d = b[k] - a[k];
    if (Math.abs(d) < 1e-9) { if (a[k] < box.min[k] || a[k] > box.max[k]) return false; continue; }
    let u0 = (box.min[k] - a[k]) / d, u1 = (box.max[k] - a[k]) / d; if (u0 > u1) [u0, u1] = [u1, u0];
    t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) return false;
  }
  return true;
};
/** THE spring (CAM_SPRING, critically damped), run once over a moving point and kept: the same step camSpring uses, but
    camSpring runs the whole spring again for every frame asked. Starts one second early so that it is already following at t0. */
const springTrack = (f: (t: number) => V3, tA: number, tB: number, seconds: number) => {
  const dt = 1 / 120, n = Math.max(2, Math.ceil((tB - tA) / dt) + 1), w = omegaFor(seconds), xs: V3[] = [];
  const x = [...f(tA)] as V3, g1 = f(tA + dt), v: V3 = [(g1[0] - x[0]) / dt, (g1[1] - x[1]) / dt, (g1[2] - x[2]) / dt];
  // a point that already moves at a steady speed is followed from its steady place behind it (no start-up lurch at t0)
  for (let k = 0; k < 3; k++) x[k] -= (v[k] * 2) / w;
  for (let i = 0; i < n; i++) {
    const g = f(tA + i * dt);
    for (let k = 0; k < 3; k++) [x[k], v[k]] = critStep(x[k], v[k], g[k], w, dt);
    xs.push([x[0], x[1], x[2]]);
  }
  return (t: number): V3 => { const u = clamp((t - tA) / dt, 0, n - 1), i = Math.floor(u); return lerpV(xs[i], xs[Math.min(n - 1, i + 1)], u - i); };
};

/* ------------------------------------------------------------------------------------------------ the one check */
function report(r: Omit<Recipe, 'check'>, extra: (issues: Issue[], o: CheckOpts) => void, o: CheckOpts = {}): RecipeReport {
  const issues: Issue[] = [], fail = (what: string) => issues.push({level: 'FAIL', what}), warn = (what: string) => issues.push({level: 'WARN', what});
  const fps = o.fps ?? 30, {camAt, t0, t1, subject: S} = r, lim = CAM_SPEED[r.holy ? 'holy' : r.kind];
  if (!r.note.why || r.note.why.trim().length < 12) fail(`${r.id}: the move "${r.move}" has no reason (say what it shows or why the feeling changes)`);
  // a number that is not a number would slip through every comparison below: say so and stop
  for (let i = 0, n = Math.max(1, Math.round((t1 - t0) * fps)); i <= n; i++) {
    const t = t0 + (i / n) * (t1 - t0), c = camAt(t);
    if (![...c.pos, ...c.target, c.fov].every(Number.isFinite) || !(dist(c.pos, c.target) > 1e-6)) {
      fail(`the camera has no real place at ${t.toFixed(2)} s: a number given to the recipe is not a number (a place, a size or a second)`);
      const none: [number, number] = [0, 0], st0: RecipeStats = {top: 0, mean: 0, turn: 0, travel: 0, elev: none, tilt: none, headY: none, headX: none, feetY: none, H: none};
      return {ok: false, issues, stats: st0, lines: [`${r.id}: ${r.move}`, ...issues.map((q) => `  ${q.level}     ${q.what}`)]};
    }
  }
  if (S && !r.holy && S.holy === undefined && !r.said) warn(`nobody has said whether ${S.name ?? 'the subject'} is a holy person: write holy: true or holy: false`);
  const sp = moveSpeed(camAt, t0, t1, fps);
  if (sp.top > lim + 1e-6) fail(`the camera reaches ${sp.top.toFixed(2)} m/s; the limit is ${lim} ${r.holy ? 'for a holy figure' : `for a camera on ${r.kind === 'foot' ? 'foot' : 'a crane'}`}: give the move more time or less distance`);
  if (sp.turn > 70) fail(`the camera turns ${sp.turn.toFixed(0)} degrees a second (limit 70): the picture would smear`);
  const N = Math.max(1, Math.round((t1 - t0) * fps));
  const st: RecipeStats = {top: sp.top, mean: sp.mean, turn: sp.turn, travel: sp.mean * (t1 - t0), elev: [99, -99], tilt: [99, -99], headY: [1e9, -1e9], headX: [1e9, -1e9], feetY: [1e9, -1e9], H: [1e9, -1e9]};
  let cut = '', cutAt = -1, wall = '', block = '', sight = '', behind = '', close = false, capt = -1, band = -1, low = false, down0 = -99, down0At = 0;
  const mm = (a: [number, number], v: number) => { a[0] = Math.min(a[0], v); a[1] = Math.max(a[1], v); };
  for (let i = 0; i <= N; i++) {
    const t = t0 + (i / N) * (t1 - t0), c = camAt(t);
    if (c.pos[1] < 0.2) low = true;
    for (const b of o.walls ?? []) if (!wall && inBox(c.pos, b)) wall = b.name ?? 'a wall';
    for (const b of o.blocks ?? []) if (!block && dist(c.pos, b.at) < b.r) block = b.name ?? 'something solid';
    // a holy figure is never looked down on, in ANY frame that shows him: also in a pull-out, a tilt or a rack, where no body is measured
    if (r.holy && (!S || r.keep === 'none')) {
      const e = S ? eyeOf(S, t) : null, q = e ? projectPoint(c, e) : null, tilt = Math.asin(clamp(-norm(sub(c.target, c.pos))[1], -1, 1)) / D2R;
      if (!e || (q!.depth > 0.1 && q!.x > 0 && q!.x < FRAME_W && q!.y > 0 && q!.y < FRAME_H)) {
        const el = e ? Math.asin(clamp((c.pos[1] - e[1]) / Math.max(1e-6, dist(c.pos, e)), -1, 1)) / D2R : -99, dn = r.move === 'tilt up' && e ? el : Math.max(el, tilt);
        if (dn > down0) { down0 = dn; down0At = t; }
      }
    }
    if (!S || r.keep === 'none') continue;
    const f = S.feet(t), h = S.h ?? 1.92, e = eyeOf(S, t), top: V3 = [f[0], f[1] + h, f[2]], hw = S.halfW ?? 0.4;
    const fw = norm(sub(c.target, c.pos)); let rt = cross(fw, [0, 1, 0]); rt = len(rt) < 1e-6 ? [1, 0, 0] : norm(rt);
    const pe = projectPoint(c, e), pt = projectPoint(c, top), pf = projectPoint(c, f), d = dist(c.pos, e);
    const el = Math.asin(clamp((c.pos[1] - e[1]) / Math.max(1e-6, d), -1, 1)) / D2R;
    mm(st.elev, el); mm(st.tilt, Math.asin(clamp(-fw[1], -1, 1)) / D2R); mm(st.headY, pe.y); mm(st.headX, pe.x); mm(st.feetY, pf.y); mm(st.H, (2 * pe.depth * Math.tan((c.fov * D2R) / 2)));
    if (d < 1.0) close = true;
    for (const b of o.walls ?? []) if (!sight && crossesBox(c.pos, [e[0], e[1] - 0.4, e[2]], b)) sight = b.name ?? 'a wall';
    for (const b of o.blocks ?? []) if (!behind && !b.front) {      // on the floor plan: does the line to him pass through a round thing?
      const dx = e[0] - c.pos[0], dz = e[2] - c.pos[2], L2 = dx * dx + dz * dz || 1, u = clamp(((b.at[0] - c.pos[0]) * dx + (b.at[2] - c.pos[2]) * dz) / L2, 0, 1);
      if (u > 0.02 && u < 0.98 && Math.hypot(c.pos[0] + dx * u - b.at[0], c.pos[2] + dz * u - b.at[2]) < b.r * 0.6) behind = b.name ?? 'something solid';
    }
    // a close size cuts the body by design: then the head must be whole (the hair may reach up to y 100, the chin stays above the captions)
    const B = r.keep === 'body' ? WHOLE : {...WHOLE, y0: 100, y1: CAPTION_BAND.y0};
    const pts: [string, {x: number; y: number; depth: number}][] = r.keep === 'body'
      ? [['the top of the head', pt], ['the feet', pf], ['one side', projectPoint(c, add([f[0], f[1] + 1.0, f[2]], mul(rt, hw)))], ['the other side', projectPoint(c, add([f[0], f[1] + 1.0, f[2]], mul(rt, -hw)))]]
      : [['the top of the head', pt], ['the chin', projectPoint(c, [e[0], e[1] - 0.42, e[2]])], ['one side of the head', projectPoint(c, add(e, mul(rt, 0.3)))], ['the other side of the head', projectPoint(c, add(e, mul(rt, -0.3)))]];
    for (const [name, q] of pts) if (!cut && (q.depth <= 0.1 || q.x < B.x0 || q.x > B.x1 || q.y < B.y0 || q.y > B.y1)) { cut = name; cutAt = t; }
    if (capt < 0 && pe.y >= CAPTION_BAND.y0 && pe.y <= CAPTION_BAND.y1) capt = t;
    if (band < 0 && (pe.y < EYE_BAND.y0 || pe.y > EYE_BAND.y1)) band = t;
  }
  const who = S?.name ?? 'the subject';
  if (low) fail('the lens goes under 20 cm above the floor');
  if (wall) fail(`the camera passes through ${wall}`);
  if (block) fail(`the camera passes through ${block}`);
  if (close) fail(`the lens comes closer than 1 m to ${who}: it would pass through a person`);
  if (sight) fail(`${sight} stands between the lens and ${who}: the flat person would be drawn over the wall`);
  if (behind) warn(`${behind} stands between the lens and ${who}: people are drawn over the set, so he would stand in front of it. Draw it in the foreground layer and say front: true, or move the camera`);
  if (down0 >= FLAT_ELEV.holyHigh) fail(`the camera looks DOWN on a holy figure (${down0.toFixed(0)} degrees at ${down0At.toFixed(2)} s): keep it level or low`);
  if (cut) fail(`${who} is cut by the frame at ${cutAt.toFixed(2)} s (${cut} leaves the safe part of the picture)`);
  if (capt >= 0) fail(`the eyes of ${who} are in the caption band at ${capt.toFixed(2)} s`);
  else if (band >= 0) warn(`the eyes of ${who} leave the 20 to 58 % band at ${band.toFixed(2)} s`);
  if (S && r.keep !== 'none') {
    const down = Math.max(st.elev[1], st.tilt[1]), up = Math.min(st.elev[0], st.tilt[0]);
    if (r.holy && down >= FLAT_ELEV.holyHigh) fail(`the camera looks DOWN on a holy figure (${down.toFixed(0)} degrees): keep it level or low`);
    if (r.holy && up <= FLAT_ELEV.holyWorm) fail(`the camera looks up at a holy figure from the ground (${up.toFixed(0)} degrees): it reads as a threat; stay above -25`);
    const steep = Math.max(Math.abs(st.elev[0]), Math.abs(st.elev[1]));
    if (steep >= FLAT_ELEV.refuse) fail(`the camera looks at flat people from ${steep.toFixed(0)} degrees above or below: the rig cannot be drawn from there`);
    else if (steep >= FLAT_ELEV.warn) warn(`the camera looks at flat people from ${steep.toFixed(0)} degrees: look at the still, the card may show`);
  }
  if (o.near && o.far) {
    st.parallax = checkParallax(camAt, t0, t1, o.near, o.far);
    const travels = !['pan with', 'tilt up', 'hold', 'rack focus'].includes(r.move);
    if (travels && st.parallax.verdict !== 'depth') fail(`the move does not show depth: ${st.parallax.note}`);
  }
  extra(issues, o);
  const lines = [`${r.id}: ${r.move}, ${(t1 - t0).toFixed(1)} s, ${r.holy ? 'HOLY limits' : r.kind}`,
    `  why      ${r.note.why}`,
    `  speed    top ${sp.top.toFixed(2)} m/s (limit ${lim}), travel ${st.travel.toFixed(2)} m, fastest turn ${sp.turn.toFixed(0)} deg/s`,
    ...(S && r.keep !== 'none' ? [`  subject  eyes at y ${st.headY[0].toFixed(0)} to ${st.headY[1].toFixed(0)} px, x ${st.headX[0].toFixed(0)} to ${st.headX[1].toFixed(0)}; ${r.keep === 'body' ? `feet at y ${st.feetY[0].toFixed(0)} to ${st.feetY[1].toFixed(0)}; ` : ''}picture height ${st.H[0].toFixed(1)} to ${st.H[1].toFixed(1)} m; the lens stands ${st.elev[0].toFixed(0)} to ${st.elev[1].toFixed(0)} deg above the eyes and is tilted ${st.tilt[0].toFixed(0)} to ${st.tilt[1].toFixed(0)} deg down`] : []),
    ...(st.parallax ? [`  depth    ${st.parallax.verdict}: ${st.parallax.note}`] : []),
    ...issues.map((q) => `  ${q.level}     ${q.what}`)];
  return {ok: !issues.some((q) => q.level === 'FAIL'), issues, stats: st, lines};
}
/** times that cannot be filmed: the recipe is not built, its camera stands still, and its check FAILS with a plain sentence */
const refuse = (o: Common, id: string, move: string): Recipe | null => {
  const what = !Number.isFinite(o.t0) || !Number.isFinite(o.t1) ? `t0 (${o.t0}) and t1 (${o.t1}) must both be real numbers of seconds` : o.t1 - o.t0 < 0.1 ? `the shot ends (${o.t1} s) before or as it begins (${o.t0} s): t1 must be later than t0` : o.t1 - o.t0 > 120 ? `a shot of ${(o.t1 - o.t0).toFixed(0)} s: t0 and t1 are seconds, not frames` : '';
  if (!what) return null;
  const cam: Cam3 = {pos: [0, 1.5, 6], target: [0, 1.3, 0], fov: 34}, name = o.id ?? id, none: [number, number] = [0, 0], issues: Issue[] = [{level: 'FAIL', what}];
  console.warn(`camera recipe ${name}: ${what}. The camera stands still until this is put right.`);
  return {id: name, move, kind: 'foot', t0: o.t0, t1: o.t1, holy: holyOf(o), keep: 'none', camAt: () => cam, focusAt: () => 6, note: {id: name, move, why: String(o.why ?? ''), t0: o.t0, t1: o.t1} as MoveNote,
    check: () => ({ok: false, issues, stats: {top: 0, mean: 0, turn: 0, travel: 0, elev: none, tilt: none, headY: none, headX: none, feetY: none, H: none}, lines: [`${name}: ${move}`, `  FAIL     ${what}`]})};
};
const make = (r: Omit<Recipe, 'check' | 'note'> & {why: string; fast?: boolean}, extra: (issues: Issue[], o: CheckOpts) => void = () => {}): Recipe => {
  const full = {...r, note: {id: r.id, move: r.move, why: r.why, t0: r.t0, t1: r.t1, fast: r.fast} as MoveNote};
  return {...full, check: (o) => report(full, extra, o)};
};

/** THE ANGLE A PERSON IS SEEN AT (stage 7, turned views). `at` = where the person stands, `dir` = the way the person faces
    on the floor, `cam` = the shot's camera. The answer goes into `<LampRig turned={...}>`: 0 = we see the face, 90 = the
    side of someone who faces the picture's right, -90 = the picture's left, 180 = the back. */
export const turnedFor = (cam: Cam3, at: V3, dir: V3): number => {
  const toCam = flat(sub(cam.pos, at)), d = flat(dir), right = norm(cross(mul(toCam, -1), [0, 1, 0]));
  return Math.atan2(dot(d, right), dot(d, toCam)) / D2R;
};

/* ------------------------------------------------------------------------------------------------ 1. follow a walker */
export type FollowOpts = Common & {
  mode: 'behind' | 'lead' | 'beside'; walker: Subject;
  /** the way he walks on the floor (default: from his place at t0 to his place at t1) */ dir?: V3;
  /** metres of picture height at the walker (3.9 = his whole body with room; under 2.95 his feet leave the safe part. Measured on a 2027 figure with the eyes a third down: 2.2 = the whole person, feet at the bottom edge; 1.65 = down to the thighs; 1.35 = down to the belt, the head half the picture) */ H?: number;
  /** where his eyes sit on the screen, px (default: x in the middle, or with room ahead of him for `beside`; y 680) */ screenX?: number; eyeY?: number;
  /** degrees the camera stands above (+) or below (-) his eyes (default 2; a holy walker 0) */ elev?: number;
  /** `beside`: which side of his way the camera travels on (1 = his right) */ side?: 1 | -1;
  /** degrees the camera stands off the pure view: behind and lead may stand up to 15 degrees to one side so that he does not hide the way ahead */ off?: number;
  /** the soft lag: THE spring's 90 % time in seconds (default 0.45; 0.7 = a heavier camera) */ lag?: number; fov?: number;
  /** how much of the lag the operator makes up by aiming ahead, 0 to 1 (default 0.6; beside 0.85: there the lag eats the room ahead of him) */ anticipate?: number;
  /** the second he arrives (a word): the camera must have come to rest soon after it */ word?: number;
  /** stage 7: the walker is drawn with TURNED VIEWS (`<LampRig turned={recipe.turnedAt(t)}>`), so the camera may stand up to 60
      degrees off the pure view: the 15 degree limit is for flat people */ turned?: boolean;
};
/** FOLLOW A WALKER. The walker is held at a chosen place on the screen; the camera is carried at his speed with a soft lag
    and comes to rest when he stops. `behind`: we go with him and see what he walks toward (draw him with `back`).
    `lead`: the camera walks backwards in front of him, his face matters (front view). `beside`: the camera travels at his
    side and the world passes behind him (he is drawn in his side walk: `routeAt(route, t, {sideYaw})`). */
export function followWalker(o: FollowOpts): Recipe {
  const no = refuse(o, `follow-${o.mode}`, `follow ${o.mode}`); if (no) return no;
  const S = o.walker, holy = holyOf(o, S), fov = o.fov ?? 46, H = o.H ?? 3.9, lag = o.lag ?? CAM_SPRING.seconds;
  const d0 = flat(o.dir ?? sub(S.feet(o.t1), S.feet(o.t0))), right: V3 = [-d0[2], 0, d0[0]], side = o.side ?? 1, off = (o.off ?? 0) * D2R;
  // the direction from the walker TO the camera
  const base: V3 = o.mode === 'behind' ? mul(d0, -1) : o.mode === 'lead' ? d0 : mul(right, side);
  const perp: V3 = o.mode === 'beside' ? mul(d0, -1) : right, c: V3 = norm(add(mul(base, Math.cos(off)), mul(perp, Math.sin(off))));
  const elev = o.elev ?? (holy ? 0 : 2), eyeY = o.eyeY ?? 680;
  // beside: room in front of him. On the screen he walks toward +x when the camera is on his right... the camera's right is cross(forward, up)
  const fw = mul(c, -1), camRight = norm(cross(fw, [0, 1, 0])), goesRight = dot(d0, camRight) > 0;
  const screenX = o.screenX ?? (o.mode === 'beside' ? (goesRight ? 0.4 : 0.6) * FRAME_W : FRAME_W / 2);
  // a good operator aims a little ahead of a mover: the point followed is his place plus part of what the spring would lose
  const ant = (o.anticipate ?? (o.mode === 'beside' ? 0.85 : 0.6)) * (2 / omegaFor(lag)), dt = 1 / 60;
  const aim = (t: number): V3 => { const a = eyeOf(S, t - dt), b = eyeOf(S, t + dt); return add(eyeOf(S, t), mul(sub(b, a), ant / (2 * dt))); };
  const track = springTrack(aim, o.t0 - 1, o.t1 + 2.5, lag);
  const camAt = (t: number): Cam3 => { const k = frameExact(t, track(t), H, eyeY, yawOf(c), elev, fov, screenX); return {pos: k.pos, target: k.target, fov: k.fov}; };
  const id = o.id ?? `follow-${o.mode}`;
  const turnedAt = (t: number) => turnedFor(camAt(t), S.feet(t), d0);
  return make({said: o.holy !== undefined, id, move: `follow ${o.mode}`, kind: 'foot', t0: o.t0, t1: o.t1, holy, camAt, subject: S, keep: H >= BODY_H ? 'body' : 'head', why: String(o.why ?? ''), turnedAt}, (issues) => {
    if (o.turned) { if (Math.abs(o.off ?? 0) > 60) issues.push({level: 'WARN', what: `the camera stands ${Math.abs(o.off ?? 0)} degrees off the ${o.mode === 'beside' ? 'side' : o.mode === 'lead' ? 'front' : 'back'} view: that is a different kind of follow (name the mode it is nearest to)`}); }
    else if (Math.abs(o.off ?? 0) > FLAT_ARC.ok) issues.push({level: Math.abs(o.off ?? 0) >= FLAT_ARC.refuse ? 'FAIL' : 'WARN', what: `the camera stands ${Math.abs(o.off ?? 0)} degrees off the ${o.mode === 'beside' ? 'side' : o.mode === 'lead' ? 'front' : 'back'} view: flat people are drawn from the front, the back or the side, so keep it within ${FLAT_ARC.ok}`});
    const walked = dist(S.feet(o.t0), S.feet(o.t1)), went = flat(sub(S.feet(o.t1), S.feet(o.t0)));
    if (walked < 0.3) issues.push({level: 'FAIL', what: `nobody walks here (${walked.toFixed(1)} m): a follow needs a walk (use lockOff or pushIn)`});
    else if (dot(went, d0) < 0.5) issues.push({level: 'FAIL', what: `the walker does not go the way \`dir\` says: the camera would stand on the wrong side of him (leave \`dir\` out, or turn it round)`});
    if (walked >= 0.3 && walked < 1.5) issues.push({level: 'WARN', what: `the walker goes only ${walked.toFixed(1)} m: a follow needs a walk (use a hold or a pan)`});
    if (o.word !== undefined) {
      const at = Math.min(o.t1 - 1 / 30, o.word + springLead(lag) + 0.35), a = camAt(at), b = camAt(at + 1 / 30), v = dist(a.pos, b.pos) * 30;
      if (v > 0.08) issues.push({level: 'FAIL', what: `the camera is still moving at ${v.toFixed(2)} m/s ${(at - o.word).toFixed(2)} s after he has arrived: it does not settle on the word (a shorter lag, or a longer shot)`});
      // no bounce: after he has arrived the camera only closes up, it never goes back
      let back = 0; const e1 = camAt(o.t1).pos; for (let q = o.word; q < o.t1; q += 1 / 30) back = Math.max(back, dot(sub(camAt(q).pos, e1), d0));
      if (back > 0.03) issues.push({level: 'WARN', what: `the camera overshoots by ${(back * 100).toFixed(0)} cm and comes back after he stops: a bounce (less anticipation)`});
    }
  });
}

/* ------------------------------------------------------------------------------------------------ 2. pull out, push in */
export type PullOutOpts = Common & {
  /** the small thing the shot starts on (a point), and the metres of picture height there (0.5 = a hand's width of world) */ detail: V3; detailH?: number;
  /** the whole: the point the end frame is built round, its picture height, and (for the check) the person who must then be whole */ whole: V3; wholeH: number; subject?: Subject;
  /** where the two points sit on the screen, px */ detailY?: number; wholeY?: number; wholeX?: number;
  /** the side the camera pulls back to (degrees; 0 = toward +z; `yaw1` = another side for the end frame, default the same) and its height angle at the start and the end */ yaw?: number; yaw1?: number; elev0?: number; elev1?: number; fov0?: number; fov1?: number;
  /** seconds the end frame is HELD still inside the shot (default 1.2): the picture the viewer keeps */ hold?: number; carry?: 'foot' | 'crane'};
/** PULL OUT from a detail to the whole. The move ends `hold` seconds before `t1` and the last frame is held. The detail must
    still be in the picture at the end (the viewer has to know where it is), and the end must show something the start hid. */
export function pullOut(o: PullOutOpts): Recipe {
  const no = refuse(o, 'pull-out', 'pull out'); if (no) return no;
  const holy = holyOf(o, o.subject), hold = o.hold ?? 1.2, tm = o.t1 - hold, yaw = o.yaw ?? 0;
  const A = frameExact(o.t0, o.detail, o.detailH ?? 0.5, o.detailY ?? 760, yaw, o.elev0 ?? 4, o.fov0 ?? 34), B = frameExact(tm, o.whole, o.wholeH, o.wholeY ?? 700, o.yaw1 ?? yaw, o.elev1 ?? o.elev0 ?? 4, o.fov1 ?? o.fov0 ?? 34, o.wholeX ?? FRAME_W / 2);
  const camAt = (t: number): Cam3 => pullBackReveal(t, {t0: o.t0, t1: tm, detail: A, wide: B});
  return make({said: o.holy !== undefined, id: o.id ?? 'pull-out', move: 'pull out', kind: o.carry ?? 'crane', t0: o.t0, t1: o.t1, holy, camAt, subject: o.subject, keep: 'none', why: String(o.why ?? '')}, (issues, chk) => {
    const end: V3 = o.subject ? add(eyeOf(o.subject, o.t1), [0, -0.4, 0]) : o.whole, inWay = (chk.walls ?? []).find((b) => crossesBox(B.pos, end, b) && !inBox(end, b, 0));
    if (inWay) issues.push({level: 'FAIL', what: `${inWay.name ?? 'a wall'} stands between the lens and ${o.subject?.name ?? 'the whole'} in the end frame`});
    if (hold < 0.8) issues.push({level: 'WARN', what: `the end frame is held ${hold.toFixed(1)} s: under about 0.8 s the viewer cannot read the whole`});
    if (tm - o.t0 < 1.2) issues.push({level: 'FAIL', what: 'the pull-out itself is shorter than 1.2 s: that is a snap, not a reveal'});
    const q = projectPoint(B, o.detail);
    if (q.depth <= 0 || q.x < 0 || q.x > FRAME_W || q.y < 0 || q.y > FRAME_H) issues.push({level: 'FAIL', what: 'the detail is outside the end frame: the viewer loses the thing the shot started on'});
    const grow = (o.wholeH / (o.detailH ?? 0.5));
    if (grow < 3) issues.push({level: 'WARN', what: `the picture grows only ${grow.toFixed(1)} times: a pull-out that reveals needs about 3 times or more`});
    if (o.subject) {
      const S = o.subject, f = S.feet(o.t1), top = projectPoint(B, [f[0], f[1] + (S.h ?? 1.92), f[2]]), ft = projectPoint(B, f);
      if (top.y < WHOLE.y0 || ft.y > WHOLE.y1 || ft.x < WHOLE.x0 || ft.x > WHOLE.x1) issues.push({level: 'FAIL', what: `${S.name ?? 'the person'} is not whole in the end frame (head at y ${top.y.toFixed(0)}, feet at y ${ft.y.toFixed(0)})`});
      const e = eyeOf(S, o.t1), el = Math.asin(clamp((B.pos[1] - e[1]) / Math.max(1e-6, dist(B.pos, e)), -1, 1)) / D2R;
      if (holy && el >= FLAT_ELEV.holyHigh) issues.push({level: 'FAIL', what: `the end frame looks DOWN on a holy figure (${el.toFixed(0)} degrees): pull back level, do not rise`});
    }
  });
}
export type PushInOpts = Common & {
  subject: Subject; /** metres of picture height at the eyes at the start and at the end (measured on a 2027 figure with the eyes a third down: 1.35 = down to the belt, the head half the picture; 1.65 = down to the thighs; 2.2 = the whole person with the feet at the bottom edge; 3.0 to 3.4 = the whole person inside the safe part) */ H0: number; H1: number;
  /** the second the push has SETTLED (the key word) and the spring's own time (default 1.6 s: slow) */ word: number; seconds?: number;
  yaw?: number; elev?: number; fov?: number; eyeY?: number; screenX?: number};
/** PUSH IN: a slow push that has settled ON the word (it starts springLead(seconds) before it). On a holy figure it is
    always slow: a push that closes fast is a punch-in and is refused. */
export function pushIn(o: PushInOpts): Recipe {
  const no = refuse(o, 'push-in', 'push in'); if (no) return no;
  const S = o.subject, holy = holyOf(o, S), sec = o.seconds ?? 1.6, yaw = o.yaw ?? 0, elev = o.elev ?? (holy ? -6 : 0), fov = o.fov ?? 34, eyeY = o.eyeY ?? 640;
  const A = (t: number) => frameExact(t, eyeOf(S, t), o.H0, eyeY, yaw, elev, fov, o.screenX), B = (t: number) => frameExact(t, eyeOf(S, t), o.H1, eyeY, yaw, elev, fov, o.screenX);
  const camAt = (t: number): Cam3 => springMove(t, o.word - springLead(sec), A(t), B(t), sec);
  return make({said: o.holy !== undefined, id: o.id ?? 'push-in', move: 'push in', kind: 'foot', t0: o.t0, t1: o.t1, holy, camAt, subject: S, keep: Math.max(o.H0, o.H1) >= BODY_H ? 'body' : 'head', why: String(o.why ?? ''), fast: sec < 0.6}, (issues) => {
    if (o.word - springLead(sec) < o.t0 - 1e-6) issues.push({level: 'WARN', what: `the push must start ${springLead(sec).toFixed(2)} s before the word: the shot begins too late for it`});
    if (holy ? sec < 1.2 : sec < 0.6 && o.H1 / o.H0 < 0.8) issues.push({level: holy ? 'FAIL' : 'WARN', what: holy ? 'a punch-in on a holy figure: use a slow push (1.2 s or more) or hold' : 'this is a punch-in: one or two a video at most, on a key word'});
    if (o.H1 >= o.H0) issues.push({level: 'FAIL', what: 'a push-in must end closer than it starts (use pullOut for the other way)'});
  });
}

/* ------------------------------------------------------------------------------------------------ 3. pan, tilt, crane, arc */
export type PanWithOpts = Common & {mover: Subject; /** where the camera stands */ pos: V3; fov?: number; /** metres it aims ahead of him, in his direction of travel */ lead?: number; lag?: number};
/** PAN WITH A MOVER: the camera stands still and turns with him (a watcher who stays). It shows no depth: that is its nature. */
export function panWith(o: PanWithOpts): Recipe {
  const no = refuse(o, 'pan-with', 'pan with'); if (no) return no;
  const S = o.mover, holy = holyOf(o, S), d0 = flat(sub(S.feet(o.t1), S.feet(o.t0))), track = springTrack((t) => eyeOf(S, t), o.t0 - 1, o.t1 + 2, o.lag ?? CAM_SPRING.seconds);
  const camAt = (t: number): Cam3 => ({pos: o.pos, target: add(add(track(t), mul(d0, o.lead ?? 0.3)), [0, -0.35, 0]), fov: o.fov ?? 40});
  const H = 2 * dist(o.pos, eyeOf(S, o.t0)) * Math.tan(((o.fov ?? 40) * D2R) / 2);
  return make({said: o.holy !== undefined, id: o.id ?? 'pan-with', move: 'pan with', kind: 'foot', t0: o.t0, t1: o.t1, holy, camAt, subject: S, keep: H >= BODY_H ? 'body' : 'head', why: String(o.why ?? '')});
}
export type TiltUpOpts = Common & {pos: V3; /** the foot of the thing and its top */ from: V3; to: V3; fov?: number; subject?: Subject};
/** TILT UP from the foot of a thing to its top, to show how big it is. The top must be out of the picture at the start. */
export function tiltUp(o: TiltUpOpts): Recipe {
  const no = refuse(o, 'tilt-up', 'tilt up'); if (no) return no;
  const camAt = (t: number): Cam3 => panReveal(t, {t0: o.t0, t1: o.t1, pos: o.pos, from: o.from, to: o.to, fov: o.fov ?? 44});
  return make({said: o.holy !== undefined, id: o.id ?? 'tilt-up', move: 'tilt up', kind: 'foot', t0: o.t0, t1: o.t1, holy: holyOf(o, o.subject), camAt, subject: o.subject, keep: 'none', why: String(o.why ?? '')}, (issues) => {
    const a = projectPoint(camAt(o.t0), o.to), b = projectPoint(camAt(o.t1), o.to);
    if (a.depth > 0 && a.y >= 0 && a.y <= FRAME_H && a.x >= 0 && a.x <= FRAME_W) issues.push({level: 'FAIL', what: 'the top is already in the picture at the start: the tilt reveals nothing (stand closer or start lower)'});
    if (b.y < WHOLE.y0 - 50 || b.y > WHOLE.y1) issues.push({level: 'FAIL', what: `the tilt ends with the top at y ${b.y.toFixed(0)}: outside the safe part of the picture`});
    if (o.to[1] <= o.from[1]) issues.push({level: 'FAIL', what: 'a tilt UP must end higher than it starts'});
    if (holyOf(o, o.subject) && o.subject) { const e = eyeOf(o.subject, o.t1), c = camAt(o.t1); if (c.pos[1] - e[1] > 0.5) issues.push({level: 'WARN', what: 'the camera stands above the holy figure\'s eyes: lower it'}); }
  });
}
export type CraneUpOpts = Common & {subject: Subject; /** metres of picture height at the person at the start and at the end */ H0?: number; H1?: number;
  /** degrees the camera stands above his eyes at the end (default 14) */ elev1?: number; yaw?: number; fov?: number; eyeY0?: number; eyeY1?: number};
/** CRANE UP to end a scene: the camera rises and draws back, the person grows small in the place. Never over a holy figure:
    the check refuses it (use a level pullOut). */
export function craneUp(o: CraneUpOpts): Recipe {
  const no = refuse(o, 'crane-up', 'crane up'); if (no) return no;
  const S = o.subject, holy = holyOf(o, S), fov = o.fov ?? 40, yaw = o.yaw ?? 0, elev1 = o.elev1 ?? (holy ? 6 : 14);
  const A = frameExact(o.t0, eyeOf(S, o.t0), o.H0 ?? 3.9, o.eyeY0 ?? 680, yaw, 0, fov), B = frameExact(o.t1, eyeOf(S, o.t1), o.H1 ?? 7.5, o.eyeY1 ?? 880, yaw, elev1, fov);
  const film = (x: number) => { const u = clamp01(x); return u * u * u * (u * (u * 6 - 15) + 10); };
  const camAt = (t: number): Cam3 => { const k = film((t - o.t0) / (o.t1 - o.t0)); return {pos: lerpV(A.pos, B.pos, k), target: lerpV(A.target, B.target, k), fov}; };
  return make({said: o.holy !== undefined, id: o.id ?? 'crane-up', move: 'crane up', kind: 'crane', t0: o.t0, t1: o.t1, holy, camAt, subject: S, keep: 'body', why: String(o.why ?? '')}, (issues) => {
    const rise = B.pos[1] - A.pos[1];
    if (holy) issues.push({level: 'FAIL', what: 'a crane up is never used over a holy figure: end the scene with a level pullOut'});
    if (rise < 0.8) issues.push({level: 'WARN', what: `the lens rises ${rise.toFixed(1)} m: under 0.8 m that is a drift back, not a crane`});
    if ((o.H1 ?? 7.5) / (o.H0 ?? 3.9) < 1.5) issues.push({level: 'WARN', what: 'the person hardly gets smaller: a crane that ends a scene shows the place (about twice the picture height)'});
  });
}
export type ArcOpts = Common & {subject: Subject; H: number; yaw0: number; /** degrees the camera swings round the person */ sweep: number; elev?: number; fov?: number; eyeY?: number};
/** A SMALL ARC round a person. Flat people are drawn from one side only: up to 15 degrees reads as a move round a body;
    at 25 the card shows, and the recipe refuses it. For more, cut to the other view (front to back) instead. */
export function arcSmall(o: ArcOpts): Recipe {
  const no = refuse(o, 'arc', 'arc'); if (no) return no;
  const S = o.subject, holy = holyOf(o, S);
  const film = (x: number) => { const u = clamp01(x); return u * u * (3 - 2 * u); };
  const camAt = (t: number): Cam3 => { const k = frameExact(t, eyeOf(S, t), o.H, o.eyeY ?? 640, o.yaw0 + o.sweep * film((t - o.t0) / (o.t1 - o.t0)), o.elev ?? (holy ? -6 : 0), o.fov ?? 34); return {pos: k.pos, target: k.target, fov: k.fov}; };
  return make({said: o.holy !== undefined, id: o.id ?? 'arc', move: 'arc', kind: 'foot', t0: o.t0, t1: o.t1, holy, camAt, subject: S, keep: o.H >= BODY_H ? 'body' : 'head', why: String(o.why ?? '')}, (issues) => {
    const a = Math.abs(o.sweep), yawEnd = Math.abs(o.yaw0 + o.sweep), yawMax = Math.max(Math.abs(o.yaw0), yawEnd);
    if (a >= FLAT_ARC.refuse) issues.push({level: 'FAIL', what: `an arc of ${a} degrees round flat people: the card shows. Keep it to ${FLAT_ARC.ok}, or cut to the other view`});
    else if (a > FLAT_ARC.ok && holy) issues.push({level: 'FAIL', what: `an arc of ${a} degrees round a holy figure: ${FLAT_ARC.ok} at most`});
    else if (a > FLAT_ARC.ok) issues.push({level: 'WARN', what: `an arc of ${a} degrees: over ${FLAT_ARC.ok} the flat person starts to show; look at the clip`});
    if (yawMax > 35) issues.push({level: 'WARN', what: `the camera ends ${yawMax.toFixed(0)} degrees off the person's front: a front drawing seen from there looks pasted on`});
  });
}

/* ------------------------------------------------------------------------------------------------ 4. focus, doorway, hold */
export type RackOpts = Common & {cam: Cam3 | ((t: number) => Cam3); /** the thing in focus first, then the thing the focus goes to */ a: V3; b: V3; /** the second the focus has ARRIVED on b (a word) */ word: number; fStop?: number; seconds?: number; subject?: Subject};
/** RACK FOCUS between two things at different distances: the eye is led from one to the other without a cut. Draw the
    blur with `lensDof(cam, {fStop, focusAt: r.focusAt(t)})` (people: dofChars; the set: setBlur). */
export function rackBetween(o: RackOpts): Recipe {
  const no = refuse(o, 'rack-focus', 'rack focus'); if (no) return no;
  const camAt = typeof o.cam === 'function' ? o.cam : () => o.cam as Cam3, sec = o.seconds ?? 0.5, fStop = o.fStop ?? 2;
  const focusAt = (t: number) => focusPull(camAt(t), t, [[o.t0, o.a], [o.word - springLead(sec), o.b]], sec);
  const blur = (t: number, p: V3) => lensDof(camAt(t), {fStop, focusAt: focusAt(t)}).blurAt(p);
  const r = make({said: o.holy !== undefined, id: o.id ?? 'rack-focus', move: 'rack focus', kind: 'foot', t0: o.t0, t1: o.t1, holy: holyOf(o, o.subject), camAt, subject: o.subject, keep: 'none', why: String(o.why ?? '')}, (issues) => {
    const a0 = blur(o.t0, o.a), b0 = blur(o.t0, o.b), a1 = blur(o.t1, o.a), b1 = blur(o.t1, o.b);
    if (b0 - a0 < 1.5 || a1 - b1 < 1.5) issues.push({level: 'FAIL', what: `the two things are too near each other in depth for this lens: the first is ${a0.toFixed(1)} px soft and the second ${b0.toFixed(1)} px at the start, ${a1.toFixed(1)} and ${b1.toFixed(1)} at the end (it needs 1.5 px of difference: a longer lens, a wider stop, or more distance between them)`});
    for (const [n, p] of [['the first thing', o.a], ['the second thing', o.b]] as [string, V3][]) { const q = projectPoint(camAt(o.t1), p); if (q.depth <= 0 || q.x < WHOLE.x0 || q.x > WHOLE.x1 || q.y < WHOLE.y0 - 50 || q.y > WHOLE.y1) issues.push({level: 'FAIL', what: `${n} is outside the safe part of the picture`}); }
    if (o.word - springLead(sec) < o.t0) issues.push({level: 'WARN', what: 'the focus must start to move before the shot begins: start the shot earlier'});
  });
  return {...r, focusAt};
}
export type DoorOpts = Common & {/** the middle of the opening at lens height, and its width */ door: V3; doorW: number; /** what is found inside (a point, or a person: his eyes) */ subject: Subject | V3; back?: number; past?: number; fov?: number; lift?: number;
  /** a person only: where the eyes sit in the END frame, px from the top (default 700). The lens aims that much below the eyes all the way. */ eyeY?: number};
/** ENTER BY A DOORWAY: the camera starts outside with the opening framing the view and goes through it toward what is
    inside. Give the walls beside the door to `check({walls})`: the lens must pass through the opening, not the wall. */
export function enterByDoor(o: DoorOpts): Recipe {
  const no = refuse(o, 'door-enter', 'enter by a doorway'); if (no) return no;
  const S: Subject | undefined = Array.isArray(o.subject) ? undefined : o.subject, fov = o.fov ?? 44;
  // a tall frame wants the eyes above its middle: aim the lens below them by what puts them at `eyeY` when the move has ended
  const drop = (t: number): number => { if (!S) return 0; const e = eyeOf(S, t), d1 = Math.max(0.5, Math.hypot(e[0] - o.door[0], e[2] - o.door[2]) - (o.past ?? 0.9)); return ((FRAME_H / 2 - (o.eyeY ?? 700)) / FRAME_H) * 2 * d1 * Math.tan((fov * D2R) / 2); };
  const tgt = (t: number): V3 => { if (Array.isArray(o.subject)) return o.subject; const e = eyeOf(o.subject, t); return [e[0], e[1] - drop(t), e[2]]; };
  const camAt = (t: number): Cam3 => doorReveal(t, {t0: o.t0, t1: o.t1, door: o.door, subject: tgt(t), back: o.back, past: o.past, fov, lift: o.lift});
  return make({said: o.holy !== undefined, id: o.id ?? 'door-enter', move: 'enter by a doorway', kind: 'foot', t0: o.t0, t1: o.t1, holy: holyOf(o, S), camAt, subject: S, keep: S ? 'head' : 'none', why: String(o.why ?? '')}, (issues) => {
    const c0 = camAt(o.t0), dir = flat(sub(tgt(o.t0), o.door)), rt: V3 = [-dir[2], 0, dir[0]];
    const l = projectPoint(c0, add(o.door, mul(rt, o.doorW / 2))), r = projectPoint(c0, add(o.door, mul(rt, -o.doorW / 2)));
    if (Math.min(l.x, r.x) < 0 || Math.max(l.x, r.x) > FRAME_W) issues.push({level: 'WARN', what: 'at the start the door is wider than the picture: its sides do not frame the view (start farther back)'});
    if (Math.abs(l.x - r.x) < 160) issues.push({level: 'WARN', what: 'at the start the opening is under 160 px wide: nothing can be seen through it (start nearer)'});
    if ((o.back ?? 2.6) < 0.8) issues.push({level: 'WARN', what: 'the camera starts less than 0.8 m outside: the doorway never frames the view'});
  });
}
/** A HELD FRAME that is a choice: the camera does not move because stillness says something (awe, a verdict, a holy
    figure speaking, the answer line). The reason must be a real sentence. Add life with camShake(cam, t, 'calm'). */
export function lockOff(o: Common & {cam: Cam3; subject?: Subject}): Recipe {
  const no = refuse(o, 'lock-off', 'hold'); if (no) return no;
  return make({said: o.holy !== undefined, id: o.id ?? 'lock-off', move: 'hold', kind: 'foot', t0: o.t0, t1: o.t1, holy: holyOf(o, o.subject), camAt: () => o.cam, subject: o.subject,
    keep: o.subject ? (2 * dist(o.cam.pos, eyeOf(o.subject, o.t0)) * Math.tan((o.cam.fov * D2R) / 2) >= BODY_H ? 'body' : 'head') : 'none', why: String(o.why ?? '')}, (issues) => {
    if (String(o.why ?? '').trim().length < 24) issues.push({level: 'FAIL', what: 'a held frame must say why stillness is right here, in a full sentence (a camera that only forgot to move is the fault this recipe replaces)'});
    if (o.t1 - o.t0 > 6) issues.push({level: 'WARN', what: `a frame held ${(o.t1 - o.t0).toFixed(1)} s: over about 6 s something in the picture must change (a person moves, the light changes)`});
  });
}

/* ------------------------------------------------------------------------------------------------ a run of recipes */
/** The whole plan of a video: every recipe's own check, then the rules for a run of moves (a reason for each, not the same
    move twice in a row, no move over 40 % of the shots). */
export function checkRecipes(list: {r: Recipe; o?: CheckOpts}[]) {
  const reports = list.map(({r, o}) => ({id: r.id, ...r.check(o)})), run = checkMoves(list.map(({r}) => r.note));
  const issues: Issue[] = [...reports.flatMap((q) => q.issues.map((i) => ({...i, what: `${q.id}: ${i.what}`}))), ...run.issues];
  return {ok: !issues.some((q) => q.level === 'FAIL'), issues, reports, kinds: run.kinds};
}
/** a straight wall as a box: from a to b on the floor plan [x, z], `t` thick, `h` high */
export const wallBox = (a: [number, number], b: [number, number], h: number, t = 0.45, name?: string): WallBox => {
  const dx = b[0] - a[0], dz = b[1] - a[1], L = Math.hypot(dx, dz) || 1, nx = (-dz / L) * (t / 2), nz = (dx / L) * (t / 2);
  const xs = [a[0] + nx, a[0] - nx, b[0] + nx, b[0] - nx], zs = [a[1] + nz, a[1] - nz, b[1] + nz, b[1] - nz];
  return {min: [Math.min(...xs), 0, Math.min(...zs)], max: [Math.max(...xs), h, Math.max(...zs)], name};
};
export const RECIPE_MENU: Record<string, string> = {
  followWalker: 'go WITH a person who walks: behind (what waits ahead?), lead (the face matters), beside (the world passes)',
  pullOut: 'from one small thing to the whole: the end frame changes what the detail meant; held at the end',
  pushIn: 'a slow push that settles on the key word: the thought goes inward',
  panWith: 'the camera stays and turns with someone who passes: a watcher who remains',
  tiltUp: 'from the foot to the top: how big it is',
  craneUp: 'rise and draw back: the scene is over, the person is small in the place (never over a holy figure)',
  arcSmall: 'a small move round a person: a new side of the same moment (15 degrees at most with flat people)',
  rackBetween: 'the focus goes from one thing to another on a word, without a cut',
  enterByDoor: 'through a doorway into a place: we are let in',
  lockOff: 'a frame held on purpose: awe, a verdict, a holy figure speaking, the answer line',
};
