/* CAMERA LANGUAGE — one visual grammar per video, an intensity graph per section, and a plan/check that keeps the camera
   VARIED WITHOUT BEING RANDOM (Mastery 6/7 — cinematography, 2026-12-18; doc docs/research/MASTERY_2026-12/06_CINEMATOGRAPHY.md;
   rules .claude/skills/shot-design/references/CAMERA_DOCTRINE.md + CAMERA_LANGUAGE_CARD.md).

   Plain words for the owner: great films decide HOW the camera behaves before they shoot. Pixar's Inside Out gave each world
   its own camera rules and rated every scene's visual intensity 0–10 so the camera got bolder exactly where the story did
   (Patrick Lin, SIGGRAPH 2015). Bruce Block (The Visual Story) says the same thing in one line: more CONTRAST = more intensity,
   more AFFINITY (sameness) = calm. This file lets every video carry such a plan:
     1. a GRAMMAR ("scale-contrast" for Goliath, "witness" for a Gospel scene, …) that says, per ROLE (hero, holy figure,
        threat, witness, object, place), which shot sizes, lenses, camera heights and moves are allowed and what they mean;
     2. an INTENSITY GRAPH: each section of the script gets a number 0–10;
     3. `planShots()` turns beats into concrete shot suggestions (size, lens mm, elevation, yaw, move + its reason, where the
        eye should land) — deterministic, so the same script always gets the same plan;
     4. `checkCameraPlan()` catches what our audit found in real videos: one move used for everything (Goliath v2: 13 of 19
        shots were push-ins), no still shot anywhere (no "ma"), moves with no reason, a giant filmed at his own eye level (so
        he reads normal-sized), the camera's energy not following the story, the eye jumping across a cut.

   Pure TypeScript (no React / three / remotion) so tools/plan_camera.ts runs it in node. No randomness. */
import {FRAME_W, FRAME_H, mmFromFov, projectPoint, shotHeightAt, yawElevOf, V3} from './Lens';
import {ShotSize, SIZE, SIZE_ORDER, sizeFromH} from './ShotPresets';
import type {ShotEntry} from './Continuity';
import type {Frame} from './Moves';

/* ======================================================= vocabulary ======================================================= */
export type Role = 'hero' | 'holy' | 'threat' | 'authority' | 'witness' | 'crowd' | 'object' | 'place' | 'text';
export type MoveName = 'hold' | 'drift' | 'pushIn' | 'punchIn' | 'pullOut' | 'arc' | 'craneUp' | 'craneDown' | 'jib' | 'truck' | 'follow'
  | 'tiltReveal' | 'reveal' | 'wipe' | 'rack' | 'dollyZoom' | 'whip' | 'handheld' | 'lensZoom';
export type BeatKind = 'hook' | 'proof' | 'establish' | 'introduce' | 'dialogue' | 'reaction' | 'action' | 'impact' | 'insert' | 'scripture'
  | 'rehook' | 'answer' | 'turn' | 'grief' | 'glory' | 'payoff' | 'journey' | 'threat' | 'prayer';
/** Bruce Block's seven visual components (The Visual Story): each can be pushed toward CONTRAST (intense) or AFFINITY (calm). */
export type BlockComponent = 'space' | 'line' | 'shape' | 'tone' | 'colour' | 'movement' | 'rhythm';

/** What each move MEANS and how fast/energetic it is (0 still … 3 violent). Source of the meanings: shot-design §4, Moves.MOVE_MENU,
    Katz "Shot by Shot", Brown "Cinematography: Theory and Practice"; Deakins: "if the camera moves it's got to be for a reason". */
export const MOVE_MEANING: Record<MoveName, {why: string; energy: 0 | 1 | 2 | 3; holyOk: boolean}> = {
  hold: {why: 'stillness: let the moment land (Miyazaki\'s "ma"; Deakins\'s held shot in Sicario builds tension by holding)', energy: 0, holyOk: true},
  drift: {why: 'alive but neutral: the handheld breath only', energy: 0, holyOk: true},
  pushIn: {why: 'a thought lands; attention tightens toward the key word', energy: 1, holyOk: true},
  punchIn: {why: 'the stressed word hits', energy: 3, holyOk: false},
  pullOut: {why: 'isolation, consequence, or the reveal of scale', energy: 1, holyOk: true},
  arc: {why: 'a decision or a turn of thought; the world swings behind the face', energy: 2, holyOk: true},
  craneUp: {why: 'hope, rising, revealing what lies beyond', energy: 1, holyOk: true},
  craneDown: {why: 'arriving, grounding: "here"', energy: 1, holyOk: true},
  jib: {why: 'awe and scale: the camera rises on an arc over the foreground into the world', energy: 2, holyOk: true},
  truck: {why: 'journey, searching, time passing; the foreground slides past (parallax)', energy: 1, holyOk: true},
  follow: {why: 'we go WITH them (operator follow with lead room)', energy: 1, holyOk: true},
  tiltReveal: {why: 'dignity or menace revealed from the feet up', energy: 1, holyOk: true},
  reveal: {why: 'the hidden thing uncovered ON its word (from behind a foreground piece)', energy: 2, holyOk: true},
  wipe: {why: 'a foreground body/pillar crosses the lens and hides the cut (time or place moves on)', energy: 2, holyOk: true},
  rack: {why: 'attention passes from near to far (or back) without a cut', energy: 1, holyOk: true},
  dollyZoom: {why: 'a stomach-drop realisation (max once per video)', energy: 3, holyOk: false},
  whip: {why: 'meanwhile / elsewhere / cause → effect', energy: 3, holyOk: false},
  handheld: {why: 'urgency, chaos, being there (Kaminski: ~90 % handheld in Saving Private Ryan\'s battle)', energy: 2, holyOk: false},
  lensZoom: {why: 'a watcher\'s eye, documentary distance', energy: 1, holyOk: true},
};

export type RoleRule = {
  /** allowed sizes, WIDE → TIGHT */
  sizes: ShotSize[];
  /** camera elevation range (deg; − = camera below = looking UP at the subject) */
  elev: [number, number];
  /** lens range (mm, full-frame-on-its-side; Lens.ts) */
  mm: [number, number];
  /** camera height above the ground (m) when it matters (scale shots): e.g. the hero's eye height */
  camHeightM?: [number, number];
  moves: MoveName[];
  never?: MoveName[];
  note: string;
};
export type Grammar = {
  id: string;
  name: string;
  /** the one-sentence idea, said to the owner */
  idea: string;
  roles: Partial<Record<Role, RoleRule>>;
  /** how the language changes across the video (Inside Out: the scale of the two worlds FLIPS in Act 2) */
  progression: string;
  /** the Block components this grammar leans on */
  axes: BlockComponent[];
  /** the lens set (mm) for the whole video — few lenses, each with a meaning */
  lensSet: number[];
  /** signature devices to use at least once */
  signature: string[];
  restraint: {maxShareOneMove: number; minHolds: number; maxFastInRow: number; maxDollyZoom: number};
  /** films that use this grammar well (look them up for reference) */
  refs: string[];
};

const R = (r: RoleRule) => r;
/** Roles every grammar falls back to (reverence first: holy figures never worm's-eye, dutch, punch, whip or dolly-zoom). */
export const DEFAULT_ROLES: Record<Role, RoleRule> = {
  hero: R({sizes: ['WS', 'FS', 'MS', 'MCU', 'CU'], elev: [-8, 6], mm: [35, 65], moves: ['pushIn', 'hold', 'follow', 'arc', 'truck', 'rack'], note: 'eye level or a touch low; close enough to read the face'}),
  holy: R({sizes: ['FS', 'MS', 'MCU', 'CU'], elev: [-18, -4], mm: [50, 85], moves: ['hold', 'pushIn', 'craneUp', 'arc', 'rack', 'drift'], never: ['punchIn', 'whip', 'dollyZoom', 'handheld'], note: 'HOLY presets: low 3/4, portrait lens, slow pushes and holds, light from behind'}),
  threat: R({sizes: ['WS', 'FS', 'MS', 'MCU'], elev: [-30, -8], mm: [24, 50], moves: ['tiltReveal', 'hold', 'pushIn', 'follow', 'reveal'], note: 'seen from the threatened person\'s height, looking up'}),
  authority: R({sizes: ['FS', 'MS', 'MCU'], elev: [-14, -4], mm: [40, 65], moves: ['hold', 'pushIn', 'arc'], note: 'slightly low, steady'}),
  witness: R({sizes: ['MS', 'MCU', 'CU'], elev: [-2, 8], mm: [50, 85], moves: ['hold', 'pushIn', 'rack', 'drift'], note: 'reactions: eyes first; listeners react to the word'}),
  crowd: R({sizes: ['EWS', 'WS', 'FS'], elev: [8, 40], mm: [24, 50], moves: ['jib', 'arc', 'truck', 'hold'], note: 'high to read the pattern, then one face in it'}),
  object: R({sizes: ['INSERT', 'ECU'], elev: [10, 70], mm: [65, 100], moves: ['pushIn', 'rack', 'hold', 'reveal'], note: 'inserts 0.6–1.2 s; held by a hand, never floating'}),
  place: R({sizes: ['EWS', 'WS'], elev: [2, 30], mm: [24, 35], moves: ['jib', 'craneDown', 'truck', 'reveal', 'pullOut', 'wipe'], note: 'establish in depth with a reveal; never a flat backdrop'}),
  text: R({sizes: ['INSERT'], elev: [0, 0], mm: [85, 85], moves: ['pushIn', 'hold'], note: 'pages squared to camera, readable, in the safe band'}),
};

/* ---------------------------------------------------- the grammar library ---------------------------------------------------- */
export const GRAMMARS: Record<string, Grammar> = {
  'scale-contrast': {
    id: 'scale-contrast', name: 'Scale contrast (giant vs small)',
    idea: 'The big one is always filmed from the small one\'s eye height, looking up, often cut off by the frame top; the small one is filmed level and close. At the turn the camera FLIPS: the big one is seen from above and far, the small one from slightly below.',
    roles: {
      threat: R({sizes: ['WS', 'FS', 'MS', 'MCU'], elev: [-35, -12], mm: [24, 40], camHeightM: [1.3, 1.7], moves: ['hold', 'tiltReveal', 'pushIn', 'follow', 'reveal'], never: ['craneUp'], note: 'camera at the HERO\'s eye height (1.3–1.7 m), never at the giant\'s own; wide lens close; head may break the frame top; slow, heavy motion'}),
      hero: R({sizes: ['MS', 'MCU', 'CU'], elev: [-4, 8], mm: [50, 85], moves: ['hold', 'pushIn', 'rack', 'arc'], never: ['whip', 'punchIn', 'dollyZoom'], note: 'level and close: we stand WITH him; longer lens isolates him'}),
      witness: R({sizes: ['MS', 'FS', 'WS'], elev: [0, 12], mm: [35, 65], moves: ['hold', 'pullOut', 'drift'], note: 'the frightened army: crowded, compressed, slightly high'}),
    },
    progression: 'Act 1: threat low + wide + close (big), hero small in wides. Act 2: the gap narrows (OTS from the hero up at the threat). Turn: FLIP — threat seen high and far (small, fallen), hero low and steady.',
    axes: ['space', 'line', 'movement'],
    lensSet: [24, 35, 50, 85],
    signature: ['a reference figure (a normal man) beside the giant in ≥ 2 shots', 'an OTS from the hero up at the threat with the threat cut by the frame top', 'the flip: one high, far shot of the fallen threat'],
    restraint: {maxShareOneMove: 0.4, minHolds: 2, maxFastInRow: 2, maxDollyZoom: 0},
    refs: ['Godzilla (2014, G. Edwards / S. McGarvey): monsters from the humans\' ground level', 'Shadow of the Colossus (game): the tiny hero framed against the giant', 'The Prince of Egypt (1998): Moses small against monuments'],
  },
  witness: {
    id: 'witness', name: 'Witness (Gospel scene around Christ)',
    idea: 'The camera stands among the people at their height; around Christ the scene "shrinks" — closer, quieter, steadier; the person He speaks to is the focus; His key line gets the low 3/4 slow push.',
    roles: {
      holy: R({sizes: ['MS', 'MCU', 'CU'], elev: [-16, -6], mm: [50, 85], moves: ['hold', 'pushIn', 'craneUp', 'rack'], never: ['punchIn', 'whip', 'dollyZoom', 'handheld', 'arc'], note: 'HOLY.teach / promise / glory'}),
      witness: R({sizes: ['MCU', 'CU', 'MS'], elev: [-2, 6], mm: [50, 85], moves: ['hold', 'pushIn', 'rack', 'drift'], note: 'reaction first, then the work'}),
      crowd: R({sizes: ['WS', 'FS'], elev: [4, 18], mm: [35, 50], moves: ['truck', 'follow', 'hold'], note: 'handheld-height observer inside the crowd'}),
    },
    progression: 'Busy and moving at the edges of the crowd; stiller and closer the nearer we get to Him; the key line is the stillest shot.',
    axes: ['movement', 'space', 'tone'],
    lensSet: [35, 50, 65, 85],
    signature: ['foreground heads/shoulders of the crowd passing the lens (wipe)', 'a rack from a listener\'s face to Christ', 'the low 3/4 slow push landing on His key word'],
    restraint: {maxShareOneMove: 0.4, minHolds: 3, maxFastInRow: 1, maxDollyZoom: 0},
    refs: ['The Chosen (DP Akis Konstantakopoulos): intimate handheld, the scene shrinks around Jesus', 'The Passion of the Christ (C. Deschanel): Caravaggio light, faces'],
  },
  investigation: {
    id: 'investigation', name: 'Investigation (evidence, documents, a myth tested)',
    idea: 'Locked-off and precise; the proof gets macro inserts and rack focus between the evidence and the face reading it; the camera moves only when a clue connects.',
    roles: {
      object: R({sizes: ['INSERT', 'ECU'], elev: [20, 80], mm: [85, 100], moves: ['rack', 'pushIn', 'hold', 'reveal'], note: 'top shots of pages, slow slides along a line of text'}),
      hero: R({sizes: ['MCU', 'CU', 'MS'], elev: [-2, 6], mm: [50, 65], moves: ['hold', 'rack', 'pushIn'], note: 'the reader'}),
      text: R({sizes: ['INSERT'], elev: [0, 0], mm: [85, 85], moves: ['pushIn', 'hold'], note: 'readable English, squared'}),
    },
    progression: 'Static → one connecting move per clue → the answer gets the only big move.',
    axes: ['rhythm', 'tone', 'shape'],
    lensSet: [35, 50, 85, 100],
    signature: ['rack focus evidence → face', 'a match cut from one document shape to the next', 'one big pull-out at the answer'],
    restraint: {maxShareOneMove: 0.45, minHolds: 3, maxFastInRow: 1, maxDollyZoom: 1},
    refs: ['Spotlight (M. Takayanagi): restrained, documents as characters', 'All the President\'s Men (G. Willis): the overhead pull-out from the library desk'],
  },
  'icon-stillness': {
    id: 'icon-stillness', name: 'Icon stillness (prayer, death, the sacred)',
    idea: 'Frontal symmetry and long holds like an icon; tiny pushes; high angles for grief, low for glory; the camera barely breathes.',
    roles: {
      holy: R({sizes: ['MS', 'MCU', 'FS'], elev: [-14, 0], mm: [50, 85], moves: ['hold', 'pushIn', 'craneUp'], never: ['punchIn', 'whip', 'dollyZoom', 'handheld', 'arc', 'truck'], note: 'symmetry allowed (tag icon)'}),
      hero: R({sizes: ['MS', 'CU', 'WS'], elev: [6, 40], mm: [35, 85], moves: ['hold', 'pullOut', 'pushIn'], note: 'grief = high and alone'}),
    },
    progression: 'Stillness throughout; the only big move is the light changing (darkness → dawn).',
    axes: ['tone', 'colour', 'movement'],
    lensSet: [35, 65, 85],
    signature: ['one long hold ≥ 2.5 s', 'a frontal icon frame', 'the light change as the "move"'],
    restraint: {maxShareOneMove: 0.55, minHolds: 4, maxFastInRow: 0, maxDollyZoom: 0},
    refs: ['Andrei Rublev (Tarkovsky / V. Yusov)', 'Ghibli: Miyazaki\'s "ma" (Roger Ebert interview, 2002)'],
  },
  journey: {
    id: 'journey', name: 'Journey (travel, pursuit, pilgrimage)',
    idea: 'One screen direction for the whole trip (left→right = going out, right→left = coming home); lateral trucks with foreground parallax; wide lenses; the operator follow with lead room.',
    roles: {
      hero: R({sizes: ['EWS', 'WS', 'FS', 'MS'], elev: [-4, 14], mm: [24, 50], moves: ['truck', 'follow', 'hold', 'jib', 'wipe'], note: 'keep the travel direction'}),
      place: R({sizes: ['EWS', 'WS'], elev: [6, 35], mm: [24, 35], moves: ['jib', 'truck', 'pullOut', 'hold'], note: 'the road as a leading line'}),
    },
    progression: 'Wide and small at the start; closer as the goal nears; the arrival is a crane-down "here".',
    axes: ['line', 'movement', 'space'],
    lensSet: [24, 35, 50],
    signature: ['a foreground wipe hiding a time jump', 'a high EWS with the road as a line', 'the crane-down arrival'],
    restraint: {maxShareOneMove: 0.4, minHolds: 2, maxFastInRow: 2, maxDollyZoom: 0},
    refs: ['Lawrence of Arabia (F. Young): figures tiny in wides, the cut on the match', 'The Revenant (Lubezki): wide lenses close, the land always in frame'],
  },
  confrontation: {
    id: 'confrontation', name: 'Confrontation (a trial, a challenge, two sides)',
    idea: 'A strict 180° line, OTS pairs that get tighter and longer-lensed as the tension rises, profiles facing off, the verdict from a new axis.',
    roles: {
      hero: R({sizes: ['MS', 'MCU', 'CU'], elev: [-6, 4], mm: [50, 85], moves: ['hold', 'pushIn', 'rack'], note: 'OTS from the opponent'}),
      authority: R({sizes: ['FS', 'MS', 'MCU'], elev: [-14, -2], mm: [40, 85], moves: ['hold', 'pushIn', 'arc'], note: 'the judge/king seated above'}),
      holy: R({sizes: ['MS', 'MCU', 'CU'], elev: [-14, -4], mm: [65, 85], moves: ['hold', 'pushIn'], never: ['punchIn', 'whip', 'dollyZoom', 'handheld'], note: 'Christ before Pilate: still, low 3/4'}),
    },
    progression: 'Sizes tighten and lenses lengthen step by step (affinity of the line); the break is a cut across the axis on the verdict.',
    axes: ['space', 'rhythm', 'line'],
    lensSet: [40, 50, 65, 85],
    signature: ['OTS pair both ways (same lineSide)', 'profile face-off', 'a deliberate axis change on the verdict'],
    restraint: {maxShareOneMove: 0.45, minHolds: 3, maxFastInRow: 1, maxDollyZoom: 0},
    refs: ['12 Angry Men (B. Kaufman): lenses get longer and the camera lower as the film goes on', 'Kurosawa: telephoto compression for face-offs'],
  },
};

/* ======================================================= the card ======================================================= */
export type LangSection = {from: number; to: number; label: string; /** story intensity 0 (calm) … 10 (climax) — Pixar Inside Out rated every scene 0–10 */ intensity: number};
export type CameraLanguageCard = {
  video: string;
  grammar: keyof typeof GRAMMARS | string;
  /** the video's own one-line camera idea */
  idea: string;
  /** who plays which role (character id → role) */
  cast: Record<string, Role>;
  /** screen side each character holds for the whole video ('L' looks/travels right from the left side, 'R' the mirror) */
  screenSide?: Record<string, 'L' | 'R'>;
  sections: LangSection[];
  /** the Block contrast plan: for each component, what calm (affinity) and intense (contrast) look like in THIS video */
  contrast?: {component: BlockComponent; affinity: string; contrast: string}[];
  /** the moment the grammar flips (scale-contrast, Inside Out style) */
  flipAt?: number;
  /** characters who get the REVERENCE GUARD whatever their role (no worm's-eye, dutch, punch, whip, dolly-zoom, handheld) —
      e.g. David in the Goliath video, saints, angels */
  reverent?: string[];
  /** override the grammar's lens set (mm) */
  lensSet?: number[];
  notes?: string[];
};

/** Story intensity at time t (step graph). */
export const intensityAt = (card: CameraLanguageCard, t: number) => {
  for (const s of card.sections) if (t >= s.from && t < s.to) return s.intensity;
  return card.sections.length ? card.sections[card.sections.length - 1].intensity : 5;
};

/** Block's principle as numbers: the more intense the section, the more CONTRAST the camera gives. */
export const intensityToCamera = (i: number) => {
  const k = Math.max(0, Math.min(10, i)) / 10;
  return {
    /** ideal shot length (s) — cuts get faster with intensity, never under 1.2 s on this channel */
    shotLen: 3.2 - 1.8 * k,
    /** how many SIZE steps a cut may jump (calm: one step; climax: wide ↔ close) */
    sizeStep: 1 + Math.round(2.5 * k),
    /** elevation spread around the role's default (deg) */
    elevSpread: 4 + 18 * k,
    /** how far the lens may sit from 50 mm (log2 units: 0.5 ≈ 35↔70 mm, 1.2 ≈ 24↔115 mm) */
    lensSpread: 0.35 + 0.85 * k,
    /** the most energetic move allowed (0 still … 3) */
    maxEnergy: (k < 0.3 ? 1 : k < 0.6 ? 2 : 3) as 0 | 1 | 2 | 3,
    /** handheld amount for SceneWrapper / shake3 (reverent beats cap at 0.3) */
    handheld: 0.2 + 0.6 * k,
  };
};

/* ======================================================= planning ======================================================= */
export type Beat = {
  id: string; t0: number; t1: number; kind: BeatKind;
  /** character id from card.cast, or 'place' / 'object' / 'text' */
  subject: string;
  /** time of the key word the move should land on */
  key?: number;
  /** the story reason (why this beat exists) — becomes the move's motivation */
  why?: string;
  /** 'eyejump' (an intended eye-trace jump), 'flip', 'callback', 'insert', 'pov', 'ots', 'icon', 'hook', 'payoff' … */
  tags?: string[];
  /** force a move (keeps the plan honest when the scene needs one) */
  move?: MoveName;
  /** hand-chosen values (the director's call) — the planner fills whatever is left out, the checker checks all of it */
  size?: ShotSize; mm?: number; elev?: number; yaw?: number; camHeightM?: number; eye?: {x: number; y: number};
};
export type PlannedShot = {
  beat: string; t0: number; t1: number; kind: BeatKind; subject: string; role: Role;
  size: ShotSize; mm: number; elev: number; yaw: number; camHeightM?: number;
  move: MoveName; why: string;
  /** where the eye should land (fractions of the frame) */
  eye: {x: number; y: number};
  intensity: number; holy: boolean; tags: string[];
};

/** Which shot sizes each beat kind prefers (index into the role's own wide→tight list: 0 = widest, 1 = tightest). */
const KIND_TIGHT: Record<BeatKind, number> = {
  hook: 0.75, proof: 0.9, establish: 0, introduce: 0.35, dialogue: 0.6, reaction: 0.9, action: 0.35, impact: 1, insert: 1, scripture: 1,
  rehook: 0.8, answer: 0.85, turn: 0.7, grief: 0.2, glory: 0.25, payoff: 0.8, journey: 0.15, threat: 0.4, prayer: 0.55,
};
/** Moves each beat kind wants, best first. */
const KIND_MOVES: Record<BeatKind, MoveName[]> = {
  hook: ['pushIn', 'tiltReveal', 'reveal', 'hold'],
  proof: ['pushIn', 'rack', 'hold', 'reveal'],
  establish: ['jib', 'reveal', 'truck', 'craneDown', 'pullOut', 'hold'],
  introduce: ['tiltReveal', 'follow', 'reveal', 'truck', 'pushIn'],
  dialogue: ['hold', 'rack', 'pushIn', 'drift'],
  reaction: ['hold', 'pushIn', 'drift'],
  action: ['follow', 'handheld', 'truck', 'hold'],
  impact: ['hold', 'handheld', 'punchIn'],
  insert: ['pushIn', 'rack', 'hold'],
  scripture: ['pushIn', 'hold'],
  rehook: ['reveal', 'arc', 'pushIn', 'whip'],
  answer: ['pushIn', 'reveal', 'dollyZoom', 'rack'],
  turn: ['arc', 'pullOut', 'craneUp', 'hold'],
  grief: ['hold', 'pullOut', 'craneUp'],
  glory: ['craneUp', 'jib', 'pushIn', 'hold'],
  payoff: ['pushIn', 'hold', 'craneUp'],
  journey: ['truck', 'follow', 'wipe', 'jib'],
  threat: ['tiltReveal', 'hold', 'follow', 'pushIn'],
  prayer: ['hold', 'pushIn', 'drift'],
};
const DEFAULT_KIND_ROLE: Partial<Record<BeatKind, Role>> = {establish: 'place', insert: 'object', scripture: 'text', proof: 'object', journey: 'place'};
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const snapLens = (mm: number, set: number[]) => set.reduce((b, x) => (Math.abs(Math.log(x / mm)) < Math.abs(Math.log(b / mm)) ? x : b), set[0]);
/** stable small hash → 0..1 (no randomness: the same beat id always gives the same value) */
const h01 = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return ((h >>> 0) % 10007) / 10007; };

export const grammarOf = (card: CameraLanguageCard) => GRAMMARS[card.grammar as string] ?? GRAMMARS['witness'];
export const roleOf = (card: CameraLanguageCard, b: Beat): Role => card.cast[b.subject] ?? DEFAULT_KIND_ROLE[b.kind] ?? (b.subject === 'place' ? 'place' : b.subject === 'object' ? 'object' : b.subject === 'text' ? 'text' : 'hero');
export const ruleOf = (g: Grammar, role: Role): RoleRule => g.roles[role] ?? DEFAULT_ROLES[role];

/** Turn beats into shot suggestions. Deterministic; varies on purpose (no two same-subject shots within 30° and one size;
    no move used 3× in a row; push-ins capped at the grammar's share; reverence filtered; the scale flip applied after `flipAt`). */
export const planShots = (card: CameraLanguageCard, beats: Beat[]): PlannedShot[] => {
  const g = grammarOf(card);
  const out: PlannedShot[] = [];
  const moveCount: Partial<Record<MoveName, number>> = {};
  beats.forEach((b, i) => {
    const tags = b.tags ?? [];
    let role = roleOf(card, b);
    const flipped = card.flipAt !== undefined && b.t0 >= card.flipAt;
    const holy = role === 'holy' || !!card.reverent?.includes(b.subject);
    const I = intensityAt(card, (b.t0 + b.t1) / 2);
    const C = intensityToCamera(I);
    let rule = ruleOf(g, role);
    // the flip (Inside Out's scale progression): after the turn the threat is seen from ABOVE and far, the hero from slightly below
    if (flipped && role === 'threat') rule = {...rule, sizes: ['EWS', 'WS', 'FS'], elev: [18, 45], camHeightM: undefined, note: 'FLIPPED: seen from above, far, small'};
    if (flipped && role === 'hero') rule = {...rule, elev: [-14, -4], note: 'FLIPPED: slightly low, steady — he stands'};
    // --- size
    const n = rule.sizes.length;
    let si = Math.round(KIND_TIGHT[b.kind] * (n - 1));
    const prev = out[i - 1];
    if (prev && prev.subject === b.subject) {
      const pi = SIZE_ORDER.indexOf(prev.size);
      let ci = SIZE_ORDER.indexOf(rule.sizes[si]);
      // 30° rule partner: a cut on the same subject needs ≥ 1 size step (we also swing the yaw below)
      if (Math.abs(ci - pi) < 1) { si = Math.max(0, Math.min(n - 1, si + (si < n - 1 ? 1 : -1))); ci = SIZE_ORDER.indexOf(rule.sizes[si]); }
      // calm sections never jump more than C.sizeStep sizes on the same subject
      if (Math.abs(ci - pi) > C.sizeStep) { const want = pi + Math.sign(ci - pi) * C.sizeStep; const near = rule.sizes.reduce((bst, s, k) => (Math.abs(SIZE_ORDER.indexOf(s) - want) < Math.abs(SIZE_ORDER.indexOf(rule.sizes[bst]) - want) ? k : bst), 0); si = near; }
    }
    const size = b.size ?? rule.sizes[Math.max(0, Math.min(n - 1, si))];
    // --- lens: tighter sizes take longer lenses inside the rule's range, widened/narrowed by intensity
    const tight = SIZE_ORDER.indexOf(size) / (SIZE_ORDER.length - 1);
    const mid = Math.sqrt(rule.mm[0] * rule.mm[1]);
    const spread = Math.min(Math.log2(rule.mm[1] / rule.mm[0]) / 2, C.lensSpread);
    const mmRaw = mid * Math.pow(2, (tight - 0.5) * 2 * spread);
    const mm = b.mm ?? snapLens(Math.max(rule.mm[0], Math.min(rule.mm[1], mmRaw)), card.lensSet ?? g.lensSet);
    // --- elevation: the role's meaning, pushed toward its extreme as intensity rises
    const [e0, e1] = rule.elev;
    const extreme = Math.abs(e0) > Math.abs(e1) ? e0 : e1, calm = extreme === e0 ? e1 : e0;
    const ek = Math.min(1, (C.elevSpread - 4) / 18 * 0.85 + 0.15);
    let elev = Math.round(lerp(calm, extreme, ek) + (h01(b.id) - 0.5) * 3);
    if (role === 'holy') elev = Math.max(-18, Math.min(-4, elev));
    if (holy) elev = Math.max(-18, elev);
    if (b.elev !== undefined) elev = b.elev;
    // --- yaw: the subject's screen side, alternating 3/4 sides only through the line rules (same subject → swing ≥ 30°)
    const side = card.screenSide?.[b.subject];
    let yaw = side === 'L' ? 28 : side === 'R' ? -28 : (h01(b.id + 'y') < 0.5 ? 24 : -24);
    if (tags.includes('icon') || b.kind === 'scripture') yaw = 0;
    if (prev && prev.subject === b.subject && Math.abs(prev.yaw - yaw) < 30 && SIZE_ORDER.indexOf(prev.size) === SIZE_ORDER.indexOf(size)) yaw = yaw + (yaw >= 0 ? -32 : 32);
    if (b.yaw !== undefined) yaw = b.yaw;
    // --- move: candidates for the beat ∩ the role, filtered by reverence, energy, repetition and the push-in share
    let move: MoveName;
    if (b.move) move = b.move;
    else {
      const allowed = new Set(rule.moves);
      const never = new Set(rule.never ?? []);
      let cand = KIND_MOVES[b.kind].filter((m) => allowed.has(m) || m === 'hold');
      if (!cand.length) cand = rule.moves.slice();
      cand = cand.filter((m) => !never.has(m) && (!holy || MOVE_MEANING[m].holyOk) && MOVE_MEANING[m].energy <= C.maxEnergy);
      const last2 = out.slice(-2).map((s) => s.move);
      const share = (m: MoveName) => ((moveCount[m] ?? 0) + 1) / Math.max(1, beats.length);
      const ok = cand.filter((m) => !(last2.length === 2 && last2[0] === m && last2[1] === m) && share(m) <= g.restraint.maxShareOneMove + 1e-9
        && !(m === 'dollyZoom' && (moveCount.dollyZoom ?? 0) >= g.restraint.maxDollyZoom)
        && !(MOVE_MEANING[m].energy === 3 && out.slice(-g.restraint.maxFastInRow).length === g.restraint.maxFastInRow && out.slice(-g.restraint.maxFastInRow).every((s) => MOVE_MEANING[s.move].energy >= 2)));
      // a different move from the previous shot when another choice exists (affinity of movement only on purpose)
      const fresh = ok.filter((m) => m !== prev?.move);
      move = (fresh[0] ?? ok[0] ?? 'hold');
    }
    moveCount[move] = (moveCount[move] ?? 0) + 1;
    // --- where the eye lands: the subject's third (lead room toward the other side), eyes on the size's eye line
    const ex0 = tags.includes('icon') || size === 'INSERT' || b.kind === 'scripture' ? 0.5 : side === 'L' ? 0.4 : side === 'R' ? 0.6 : 0.5;
    const ey0 = size === 'INSERT' ? 0.42 : SIZE[size].eyeY;
    const ex = b.eye?.x ?? ex0, ey = b.eye?.y ?? ey0;
    const why = `${MOVE_MEANING[move].why}${b.why ? ' — ' + b.why : ''}${b.key !== undefined && move !== 'hold' && move !== 'drift' ? ` (lands on ${b.key.toFixed(2)} s)` : ''}`;
    const camH = b.camHeightM !== undefined ? b.camHeightM : rule.camHeightM ? Math.round(lerp(rule.camHeightM[0], rule.camHeightM[1], 0.5) * 100) / 100 : undefined;
    out.push({beat: b.id, t0: b.t0, t1: b.t1, kind: b.kind, subject: b.subject, role, size, mm, elev, yaw, camHeightM: camH, move, why, eye: {x: ex, y: ey}, intensity: I, holy, tags});
  });
  return out;
};

/** The planned shot as a Moves.Frame around a subject point (eyes) — feed it to frameCam / pushIn / arc … */
export const shotFrameOf = (s: PlannedShot, h: V3): Frame => ({h, H: SIZE[s.size].H, faceY: s.eye.y * FRAME_H, screenX: s.eye.x * FRAME_W, yaw: s.yaw, elev: s.elev, mm: s.mm});

/* ======================================================= checking ======================================================= */
export type LangFinding = {level: 'FAIL' | 'WARN' | 'INFO'; code: string; shot: string; msg: string; fix: string};

/** What happens INSIDE the frame per beat kind (Block counts object movement too, not only camera movement): 0 calm … 1 violent. */
export const EVENT_ENERGY: Record<BeatKind, number> = {
  hook: 0.6, proof: 0.25, establish: 0.2, introduce: 0.35, dialogue: 0.25, reaction: 0.2, action: 0.75, impact: 1, insert: 0.2, scripture: 0.1,
  rehook: 0.55, answer: 0.6, turn: 0.4, grief: 0.15, glory: 0.5, payoff: 0.45, journey: 0.35, threat: 0.55, prayer: 0.1,
};
/** "Camera contrast" of a shot (Block: contrast = intensity), 0…10: the cut's jump from the previous shot (size, angle, lens),
    how extreme this shot is (angle, lens), the camera's own move energy, what moves inside the frame, and the pace. */
export const cameraContrast = (s: PlannedShot, prev?: PlannedShot) => {
  const sizeJump = prev ? Math.abs(SIZE_ORDER.indexOf(s.size) - SIZE_ORDER.indexOf(prev.size)) : 1;
  const dElev = prev ? Math.min(1, Math.abs(s.elev - prev.elev) / 35) : 0.3;
  const dLens = prev ? Math.min(1, Math.abs(Math.log2(s.mm / prev.mm))) : 0.3;
  const ang = Math.min(1, Math.abs(s.elev) / 30);
  const lens = Math.min(1, Math.abs(Math.log2(s.mm / 50)));
  const energy = MOVE_MEANING[s.move].energy / 3;
  const len = Math.max(0.6, s.t1 - s.t0);
  const pace = Math.min(1, Math.max(0, (3.2 - len) / 1.8));
  return 10 * (0.16 * Math.min(1, sizeJump / 3) + 0.12 * dElev + 0.07 * dLens + 0.1 * ang + 0.07 * lens + 0.16 * energy + 0.2 * EVENT_ENERGY[s.kind] + 0.12 * pace);
};
const spearman = (a: number[], b: number[]) => {
  const rank = (x: number[]) => { const idx = x.map((v, i) => [v, i] as [number, number]).sort((p, q) => p[0] - q[0]); const r = new Array(x.length); idx.forEach(([, i], k) => { r[i] = k; }); return r as number[]; };
  if (a.length < 3) return 1;
  const ra = rank(a), rb = rank(b), n = a.length;
  const ma = ra.reduce((s, v) => s + v, 0) / n, mb = rb.reduce((s, v) => s + v, 0) / n;
  let num = 0, da = 0, db = 0;
  for (let i = 0; i < n; i++) { num += (ra[i] - ma) * (rb[i] - mb); da += (ra[i] - ma) ** 2; db += (rb[i] - mb) ** 2; }
  return da && db ? num / Math.sqrt(da * db) : 0;
};

/** Check a camera plan (planned with planShots, or read back from a real shots.json with fromShotEntries). */
export const checkCameraPlan = (card: CameraLanguageCard, shots: PlannedShot[]) => {
  const g = grammarOf(card);
  const F: LangFinding[] = [];
  const add = (level: LangFinding['level'], code: string, shot: string, msg: string, fix: string) => F.push({level, code, shot, msg, fix});
  const n = shots.length;
  // 1. one move for everything (Goliath v2: 13/19 push-ins)
  const count: Partial<Record<MoveName, number>> = {};
  shots.forEach((s) => { count[s.move] = (count[s.move] ?? 0) + 1; });
  for (const [m, c] of Object.entries(count) as [MoveName, number][]) if (m !== 'hold' && m !== 'drift' && c / n > g.restraint.maxShareOneMove)
    add('WARN', 'MOVE_MONOTONY', '*', `"${m}" is ${c} of ${n} shots (${Math.round((100 * c) / n)} %; this grammar allows ${Math.round(g.restraint.maxShareOneMove * 100)} %) — the move stops meaning anything`, 'keep it for the beats that need it; give others a hold, a rack, a reveal, a truck with foreground, an arc, a crane');
  // 2. stillness ("ma")
  const holds = shots.filter((s) => s.move === 'hold' || s.move === 'drift').length;
  if (holds < g.restraint.minHolds) add('WARN', 'NO_STILLNESS', '*', `only ${holds} still shot(s) — this grammar wants ≥ ${g.restraint.minHolds}`, 'hold the camera on the beats that must land (Deakins: "if the camera moves it\'s got to be for a reason"; Miyazaki\'s "ma")');
  shots.forEach((s, i) => {
    const prev = shots[i - 1];
    // 3. reverence
    if (s.holy && !MOVE_MEANING[s.move].holyOk) add('FAIL', 'REVERENCE', s.beat, `"${s.move}" on a holy figure`, 'slow push, hold or crane up (HOLY presets)');
    if (s.holy && (s.elev < -24 || s.tags.includes('dutch'))) add('FAIL', 'REVERENCE', s.beat, `worm's-eye/dutch on a holy figure (elev ${s.elev}°)`, 'HOLY.glory is −18° at most');
    // 4. a move without a reason
    if (s.move !== 'hold' && s.move !== 'drift' && !s.why) add('WARN', 'NO_REASON', s.beat, `"${s.move}" has no reason written`, 'write the story reason, or hold');
    // 5. fast moves in a row
    if (i >= g.restraint.maxFastInRow && MOVE_MEANING[s.move].energy >= 2 && shots.slice(i - g.restraint.maxFastInRow, i).every((p) => MOVE_MEANING[p.move].energy >= 2))
      add('WARN', 'FAST_RUN', s.beat, `${g.restraint.maxFastInRow + 1} energetic moves in a row`, 'put a calm shot between them');
    // 6. size affinity runs
    if (i >= 2 && shots[i - 1].size === s.size && shots[i - 2].size === s.size) add('WARN', 'SIZE_RUN', s.beat, `3 ${s.size}s in a row`, 'change the size (wide → medium → close → insert)');
    // 7. eye trace across the cut (planned targets)
    if (prev && !s.tags.includes('eyejump')) {
      const dx = (s.eye.x - prev.eye.x), dy = (s.eye.y - prev.eye.y) * (FRAME_H / FRAME_W);
      const d = Math.hypot(dx, dy);
      if (d > 0.35) add('WARN', 'EYE_JUMP', s.beat, `the eye must jump ${(d * 100).toFixed(0)} % of the frame width across the cut`, 'put the next subject near where the last one was (eye-trace), or tag eyejump if the jolt is wanted');
    }
    // 8. scale-contrast grammar: the big one must not be filmed at his own eye level before the flip
    if (card.grammar === 'scale-contrast' && s.role === 'threat' && (card.flipAt === undefined || s.t0 < card.flipAt) && s.size !== 'INSERT' && s.elev > -8)
      add('WARN', 'SCALE', s.beat, `the threat is filmed at elev ${s.elev}° — at his own eye level he reads normal-sized`, 'camera at the hero\'s eye height (1.3–1.7 m) looking up (≤ −12°), a normal man beside him for reference, head cut by the frame top');
    // 9. frontal school photo
    if (Math.abs(s.yaw) < 10 && !s.tags.some((t) => ['icon', 'address', 'insert', 'pov', 'hook', 'payoff'].includes(t)) && s.size !== 'INSERT' && s.kind !== 'scripture' && s.role !== 'text' && s.role !== 'object')
      add('INFO', 'FRONTAL', s.beat, `frontal (yaw ${s.yaw}°)`, 'turn 20–45° off the face unless it is direct address or an icon frame');
  });
  // 10. does the camera's energy follow the story?
  const sec = card.sections.map((S) => {
    const inS = shots.map((s, i) => ({s, c: cameraContrast(s, shots[i - 1])})).filter(({s}) => (s.t0 + s.t1) / 2 >= S.from && (s.t0 + s.t1) / 2 < S.to);
    return {S, c: inS.length ? inS.reduce((a, x) => a + x.c, 0) / inS.length : NaN};
  }).filter((x) => !Number.isNaN(x.c));
  const rho = spearman(sec.map((x) => x.S.intensity), sec.map((x) => x.c));
  if (sec.length >= 3 && rho < 0.3) add('WARN', 'INTENSITY', '*', `camera contrast does not follow the story intensity (Spearman ρ = ${rho.toFixed(2)})`, 'raise contrast (size jumps, angles, lens extremes, move energy, pace) in the high sections and calm it in the low ones (Block)');
  // 11. signature devices of the grammar (reminder)
  for (const sig of g.signature) F.push({level: 'INFO', code: 'SIGNATURE', shot: '*', msg: `grammar device: ${sig}`, fix: 'make sure the plan has it'});
  return {findings: F, rho, sections: sec.map((x) => ({label: x.S.label, intensity: x.S.intensity, camera: Math.round(x.c * 10) / 10})), moveCount: count};
};

/** Read an existing shot list (docs/<video>/shots.json, Continuity.ShotEntry[]) back as PlannedShots so the language checks run
    on what was really planned. `roles` maps actor ids to roles; the move string is normalised to a MoveName. */
export const fromShotEntries = (entries: ShotEntry[], card: CameraLanguageCard): PlannedShot[] => entries.map((e) => {
  const subjId = e.subject ?? e.actors[0]?.id ?? 'object';
  const subj = e.actors.find((a) => a.id === subjId);
  const focus = subj ? subj.head : e.cam.target;
  const H = shotHeightAt(e.cam, focus);
  const ye = yawElevOf(e.cam, focus);
  const tags = e.tags ?? [];
  const size: ShotSize = tags.includes('insert') ? 'INSERT' : sizeFromH(H);
  const mv = (e.move ?? 'hold').toLowerCase();
  const move: MoveName = /dolly ?zoom/.test(mv) ? 'dollyZoom' : /whip/.test(mv) ? 'whip' : /punch/.test(mv) ? 'punchIn' : /push/.test(mv) ? 'pushIn'
    : /pull/.test(mv) ? 'pullOut' : /arc|orbit/.test(mv) ? 'arc' : /jib/.test(mv) ? 'jib' : /crane ?up/.test(mv) ? 'craneUp' : /crane/.test(mv) ? 'craneDown'
    : /track|truck/.test(mv) ? 'truck' : /follow/.test(mv) ? 'follow' : /tilt/.test(mv) ? 'tiltReveal' : /rack/.test(mv) ? 'rack' : /reveal/.test(mv) ? 'reveal'
    : /wipe/.test(mv) ? 'wipe' : /hand/.test(mv) ? 'handheld' : 'hold';
  const role: Role = card.cast[subjId] ?? (tags.includes('insert') ? 'object' : 'hero');
  // where the subject sits on screen (eye-trace target)
  const pp = projectPoint(e.cam, focus);
  const p = {x: pp.xf, y: pp.yf};
  const why = e.move ? `${e.move}` : '';
  return {beat: e.id, t0: e.t0, t1: e.t1, kind: (tags.includes('insert') ? 'insert' : 'dialogue') as BeatKind, subject: subjId, role, size,
    mm: Math.round(mmFromFov(e.cam.fov)), elev: Math.round(ye.elev), yaw: Math.round(ye.yaw), move, why, eye: p, intensity: intensityAt(card, (e.t0 + e.t1) / 2),
    holy: !!subj?.holy || role === 'holy', tags};
});

/** ASCII intensity graph: story (#) against the camera's contrast (*) per second bucket — paste it under the shot table. */
export const intensityGraph = (card: CameraLanguageCard, shots: PlannedShot[], dur?: number, cols = 50) => {
  const D = dur ?? Math.max(...shots.map((s) => s.t1), ...card.sections.map((s) => s.to));
  const story: number[] = [], cam: number[] = [];
  for (let c = 0; c < cols; c++) {
    const t = ((c + 0.5) / cols) * D;
    story.push(intensityAt(card, t));
    const i = shots.findIndex((s) => t >= s.t0 && t < s.t1);
    cam.push(i >= 0 ? cameraContrast(shots[i], shots[i - 1]) : 0);
  }
  const rows: string[] = [];
  for (let lvl = 10; lvl >= 1; lvl--) {
    let line = `${String(lvl).padStart(2)} |`;
    for (let c = 0; c < cols; c++) { const s = story[c] >= lvl, k = cam[c] >= lvl - 0.5; line += s && k ? '@' : s ? '#' : k ? '*' : ' '; }
    rows.push(line);
  }
  rows.push('   +' + '-'.repeat(cols));
  rows.push(`    0 s${' '.repeat(Math.max(1, cols - 10))}${D.toFixed(0)} s     # story  * camera  @ both`);
  return rows.join('\n');
};
