/* =====================================================================================================================
   BlinkModel — blinks that behave like a real person's (2026-12-18, face upgrade track T2). OPT-IN: nothing in the repo uses
   it until a scene does; old videos render exactly as before.

   WHAT A REAL BLINK DOES (sources + numbers: docs/research/2026-12-18_UPGRADE/02_FACE.md §2.2)
   • RATE depends on what the mind is doing, not on the eyes: ≈ 17 / min at rest, ≈ 26 / min while TALKING, ≈ 4.5 / min while
     READING (Bentivoglio et al. 1997, 150 adults). Anxiety raises it; awe, terror and locked focus nearly stop it.
   • INTERVALS are irregular and right-skewed (many short gaps, a few long ones) — never a metronome. We draw them from a
     seeded log-normal with a 0.5 s refractory minimum.
   • SHAPE: the lid CLOSES fast and OPENS slowly — closing ≈ 40–47 % faster than opening (PubMed 18565090); ≈ 100 ms shut,
     ≈ 200 ms open (Springer s00417-007-0611-8). At 30 fps: close 2–3 f (accelerating), 0–1 f shut, open 4–6 f (fast then slow).
   • HALF BLINKS: some blinks don't close all the way (we use ~15 %, 45–70 % closure). DOUBLE blinks are rare (~8 %).
   • TRIGGERED blinks: at the end of one's own sentence (blinks cluster at breakpoints — Nakano et al. 2009), on big gaze shifts
     (lid muscle fires with 97 % of gaze shifts > 33° — Evinger et al. 1994; head turns > 17° too), on every quick head turn
     > 20° (channel rule, biomechanical-acting), and LISTENERS blink 0.25–0.5 s after the SPEAKER's blink at a pause
     (Nakano & Kitazawa 2010).
   • SUPPRESSED blinks: nobody blinks on the word they are hanging on — `holdOpen` windows push scheduled blinks out of the
     key word / the stare / the miracle.
   • SLOW / LONG blinks: grief, tiredness, contempt and prayerful peace blink slowly (close 4 f, hold 2–6 f, open 8 f).

   USE (with CharacterRig — switch its own blinks off and feed ours through `life.blink`):
     const B = makeBlinkTrack({seed: 'peter', modes: [[-1, 'listening'], [T.speak, 'speaking'], [T.miracle, 'awe']],
       phraseEnds: ownSentenceEnds, holdOpen: [[T.word('risen') - 0.2, T.word('risen') + 0.6]], until: 60});
     <CharacterRig … blinks={false} life={{blink: B.at(t).closure}} />
   ===================================================================================================================== */
import {clamp, easeInQuad, easeOutCubic, randLogNormal, rand01, smoothstep} from './faceMath';

export type BlinkMode =
  | 'rest' | 'speaking' | 'listening' | 'reading' | 'focus' | 'anxious' | 'awe' | 'terror'
  | 'grief' | 'tired' | 'prayer' | 'contempt' | 'peace';

/** per-mode behaviour: blinks per minute, interval variability, blink kind, half-blink and double-blink chances */
export const BLINK_PROFILE: Record<BlinkMode, {perMin: number; cv: number; kind: 'normal' | 'slow' | 'long'; half: number; dbl: number; note: string}> = {
  rest:      {perMin: 17,  cv: 0.6,  kind: 'normal', half: 0.15, dbl: 0.08, note: 'Bentivoglio 1997: 17/min at rest'},
  speaking:  {perMin: 26,  cv: 0.55, kind: 'normal', half: 0.18, dbl: 0.10, note: 'Bentivoglio 1997: 26/min in conversation'},
  listening: {perMin: 18,  cv: 0.6,  kind: 'normal', half: 0.15, dbl: 0.06, note: 'between rest and talk; plus entrainment at the speaker\'s pauses'},
  reading:   {perMin: 4.5, cv: 0.7,  kind: 'normal', half: 0.10, dbl: 0.03, note: 'Bentivoglio 1997: 4.5/min reading'},
  focus:     {perMin: 7,   cv: 0.7,  kind: 'normal', half: 0.12, dbl: 0.03, note: 'concentration 3–8/min (animation-physics 02 Part B)'},
  anxious:   {perMin: 36,  cv: 0.5,  kind: 'normal', half: 0.20, dbl: 0.18, note: 'anxiety raises blink rate (PMC12694841); 30–50/min'},
  awe:       {perMin: 3,   cv: 0.6,  kind: 'slow',   half: 0.10, dbl: 0.0,  note: 'fixation on the wonder: 0–4/min'},
  terror:    {perMin: 0,   cv: 0.5,  kind: 'normal', half: 0,    dbl: 0,    note: 'frozen stare — none (channel face-acting rule 9)'},
  grief:     {perMin: 12,  cv: 0.6,  kind: 'slow',   half: 0.10, dbl: 0.05, note: 'slow heavy blinks'},
  tired:     {perMin: 22,  cv: 0.55, kind: 'long',   half: 0.10, dbl: 0.05, note: 'long blinks (8–15 f) = tiredness'},
  prayer:    {perMin: 8,   cv: 0.6,  kind: 'slow',   half: 0.05, dbl: 0.0,  note: 'slow, soft; lids already heavy'},
  contempt:  {perMin: 12,  cv: 0.6,  kind: 'long',   half: 0.05, dbl: 0.0,  note: 'a slow, deliberate lid'},
  peace:     {perMin: 10,  cv: 0.6,  kind: 'slow',   half: 0.10, dbl: 0.0,  note: 'serene: fewer, slower blinks'},
};

/** frames for each blink kind at 30 fps: [close, shut-hold, open] — close is always shorter than open */
const SHAPE: Record<'normal' | 'slow' | 'long', [number, number, number]> = {normal: [2, 0, 5], slow: [4, 2, 8], long: [3, 6, 7]};

export type BlinkEvent = {t: number; close: number; hold: number; open: number; amp: number; why: string};

export type BlinkPlan = {
  seed: string | number;
  fps?: number;
  /** time-keyed modes [[seconds, mode], …]; the first applies from the start */
  modes?: [number, BlinkMode][];
  /** this character's own sentence ends (seconds) → a blink 0–0.15 s later with probability `phraseEndP` (0.55) */
  phraseEnds?: number[];
  phraseEndP?: number;
  /** the SPEAKER's pauses (seconds) when this character LISTENS → entrained blink 0.25–0.5 s later, probability 0.4 */
  pauses?: number[];
  /** gaze shifts from GazeEngine (seconds, amplitude in degrees, head moved?) → gaze-evoked blinks by amplitude */
  gazeShifts?: {t: number; deg: number; head?: boolean}[];
  /** quick head turns > 20° (seconds of the turn's start) → a certain blink at the turn's frame 2 */
  turns?: number[];
  /** windows [t0, t1] where the eyes stay OPEN (the key word, the stare at the miracle) — scheduled blinks move after t1 */
  holdOpen?: [number, number][];
  /** extra hand-placed blinks: seconds, or [seconds, 'half' | 'double' | 'slow'] */
  extra?: (number | [number, 'half' | 'double' | 'slow'])[];
  /** multiply every rate (0.7 for a dignified holy figure, 1.2 for a nervous one) */
  rateScale?: number;
  /** longest spontaneous gap in seconds (default 6: the channel's idle-life rule — a face that never blinks reads as a
   *  frozen rig). Not applied in awe / terror / reading / focus, where the long stare IS the acting. */
  maxGap?: number;
  /** how long to plan for (seconds, default 180) */
  until?: number;
  /** Ultra T11 (opt-in): no flutter - after any blink, the next one that is not hand-placed waits at least this long
   *  (seconds). Conversation.ts uses 0.9: several causes (a pause, a look away, a turn starting) often fall together. */
  calm?: number;
  /** opt-in (life engine 2026-12-25, a holy person): every blink closes fully and opens softly, 7 or 8 frames in all; no half and no
   *  double blinks. Half shut over an open mouth reads as a sneer in a still. */
  whole?: boolean;
  /** opt-in (life engine 2026-12-25, an ordinary person): a blink is quick and whole, 1 frame down, 2 shut, 3 or 4 up. No half blinks, and
   *  a calm person blinks as quickly as anyone: slow and half lids were read as sleepy. Tired, grieving and praying lids stay slow. */
  crisp?: boolean;
  /** opt-in: stretches (own words, the mouth open) in which no blink may lie, also not a hand-placed one: it waits for the end */
  notDuring?: [number, number][];
};

const modeAt = (modes: [number, BlinkMode][] | undefined, t: number): BlinkMode => {
  let m: BlinkMode = 'rest';
  for (const [s, k] of modes ?? []) if (s <= t) m = k;
  return m;
};
/** probability that a gaze shift of `deg` degrees carries a blink (Evinger 1994: 97 % above 33°; head turns raise it) */
export const gazeBlinkProbability = (deg: number, head = false) => {
  const lo = head ? 8 : 12, hi = head ? 25 : 33;
  if (deg <= lo) return 0.04;
  if (deg >= hi) return 0.97;
  return 0.04 + 0.93 * smoothstep((deg - lo) / (hi - lo));
};

/** Build every blink of the plan (pure; the same plan always gives the same list). */
export function blinkEvents(plan: BlinkPlan): BlinkEvent[] {
  const fps = plan.fps ?? 30, seed = String(plan.seed), until = plan.until ?? 180, scale = plan.rateScale ?? 1;
  const ev: BlinkEvent[] = [];
  const mk = (t: number, kind: 'normal' | 'slow' | 'long', amp: number, why: string, key: string): BlinkEvent => {
    const [c, h, o] = SHAPE[kind];
    if (plan.whole) return {t, close: 2, hold: 1, open: 4 + Math.floor(rand01(seed, key, 'op') * 2), amp: 1, why};
    if (plan.crisp && kind === 'normal') return {t, close: 1, hold: 2, open: 3 + Math.floor(rand01(seed, key, 'op') * 2), amp: 1, why};
    const jit = rand01(seed, key, 'shape');            // close 2 or 3, open 4–6 for a normal blink
    return kind === 'normal'
      ? {t, close: jit < 0.6 ? 2 : 3, hold: jit > 0.85 ? 1 : 0, open: 4 + Math.floor(rand01(seed, key, 'op') * 3), amp, why}
      : {t, close: c, hold: h + Math.floor(rand01(seed, key, 'hd') * 2), open: o, amp, why};
  };

  // 1. scheduled (spontaneous) blinks — log-normal intervals at the current mode's rate
  let t = -rand01(seed, 'phase') * 2, i = 0, fresh = false;
  while (t < until && i < 5000) {
    const m = modeAt(plan.modes, Math.max(0, t)), P = BLINK_PROFILE[m];
    const rate = P.perMin * scale;
    if (rate <= 0.01) { t += 0.25; i++; continue; }             // terror: no blinks — check again a little later
    // capped at 2× the mean: real intervals are heavy-tailed, but a 3-sigma 6 s stare in an anxious beat reads as a frozen rig
    const stare = m === 'awe' || m === 'terror' || m === 'reading' || m === 'focus';
    let gap = Math.min(2 * 60 / rate, stare ? 99 : plan.maxGap ?? 6, Math.max(0.5, randLogNormal(60 / rate, P.cv, seed, 'gap', i)));
    // just after a mode change we are somewhere INSIDE an interval of the new rhythm (forward-recurrence time), not at its start
    if (fresh) { gap = Math.max(0.3, gap * (0.15 + 0.85 * rand01(seed, 'res', i))); fresh = false; }
    // a long gap drawn in a slow mode (awe 3/min) must not jump over a faster mode that starts meanwhile: stop at the
    // mode change and draw again from the new mode's rate (blinking is a renewal process per state, not per video)
    const change = (plan.modes ?? []).map(([s]) => s).find((s) => s > Math.max(0, t) && s < t + gap && modeAt(plan.modes, s) !== m);
    if (change !== undefined) { t = change; i++; fresh = true; continue; }
    t += gap; i++;
    if (t < 0 || t >= until) continue;
    const half = !plan.crisp && rand01(seed, 'half', i) < P.half;
    const amp = half ? 0.45 + 0.25 * rand01(seed, 'ha', i) : 1;
    ev.push(mk(t, plan.crisp && (m === 'peace' || m === 'awe') ? 'normal' : P.kind, amp, half ? `spontaneous half (${m})` : `spontaneous (${m})`, `s${i}`));
    if (!plan.whole && rand01(seed, 'dbl', i) < P.dbl) ev.push(mk(t + (6 + Math.floor(rand01(seed, 'dg', i) * 3)) / fps, 'normal', 0.85, 'double', `d${i}`));
  }
  const scheduled = new Set(ev);

  // 2. triggered blinks (they keep their time — they are caused by something)
  (plan.phraseEnds ?? []).forEach((s, k) => {
    if (rand01(seed, 'pe', k) < (plan.phraseEndP ?? 0.55)) ev.push(mk(s + rand01(seed, 'pt', k) * 0.15, BLINK_PROFILE[modeAt(plan.modes, s)].kind === 'normal' ? 'normal' : BLINK_PROFILE[modeAt(plan.modes, s)].kind, 1, 'end of own sentence', `pe${k}`));
  });
  (plan.pauses ?? []).forEach((s, k) => {
    if (rand01(seed, 'pa', k) < 0.4) ev.push(mk(s + 0.25 + rand01(seed, 'pd', k) * 0.25, 'normal', 1, 'entrained to the speaker\'s pause', `pa${k}`));
  });
  (plan.gazeShifts ?? []).forEach((g, k) => {
    if (rand01(seed, 'gz', k) < gazeBlinkProbability(g.deg, g.head)) ev.push(mk(g.t, 'normal', g.deg > 20 ? 1 : 0.8, `gaze shift ${g.deg.toFixed(0)}°`, `gz${k}`));
  });
  (plan.turns ?? []).forEach((s, k) => ev.push(mk(s + 1 / fps, 'normal', 1, 'head turn > 20°', `tn${k}`)));
  (plan.extra ?? []).forEach((e, k) => {
    const [s, kind] = typeof e === 'number' ? [e, undefined] : e;
    if (kind === 'double') { ev.push(mk(s, 'normal', 1, 'manual double', `x${k}a`)); ev.push(mk(s + 7 / fps, 'normal', 0.9, 'manual double', `x${k}b`)); }
    else ev.push(mk(s, kind === 'slow' ? 'slow' : 'normal', kind === 'half' ? 0.55 : 1, `manual ${kind ?? ''}`.trim(), `x${k}`));
  });

  // 3. hold-open windows: move SCHEDULED blinks out (after the window); triggered ones inside are dropped too — the
  //    character is hanging on that word (a manual `extra` blink is kept: the director asked for it)
  const win = plan.holdOpen ?? [];
  const out: BlinkEvent[] = [];
  for (const e of ev) {
    const w = win.find(([a, b]) => e.t >= a && e.t <= b);
    if (!w) { out.push(e); continue; }
    if (e.why.startsWith('manual')) { out.push(e); continue; }
    if (scheduled.has(e)) out.push({...e, t: w[1] + 0.08 + rand01(seed, 'mv', e.t) * 0.2, why: e.why + ' (moved after a hold-open)'});
  }
  // also no blinks inside a terror stretch, except manual ones
  const kept = out.filter((e) => e.why.startsWith('manual') || modeAt(plan.modes, e.t) !== 'terror');
  // 3b. not over one's own open mouth: the blink waits for the gap after the words
  if (plan.notDuring) kept.forEach((e, k) => {
    const len = (e.close + e.hold + e.open) / fps;
    for (let n = 0; n < 9; n++) { const w = plan.notDuring!.find(([a, b]) => e.t + len > a && e.t < b); if (!w) return; e.t = w[1] + 0.03 + 0.12 * rand01(seed, 'nd', k); }
  });
  // 4. refractory: two blinks closer than 0.3 s merge (keep the earlier) — except a deliberate double (6–9 f apart)
  kept.sort((a, b) => a.t - b.t);
  const res: BlinkEvent[] = [];
  for (const e of kept) {
    const prev = res[res.length - 1];
    if (prev && e.t - prev.t < 0.3 && !(e.why.includes('double'))) continue;
    if (prev && plan.calm !== undefined && e.t - prev.t < plan.calm && !e.why.startsWith('manual') && !e.why.includes('double')) continue;
    res.push(e);
  }
  return res;
}

/** closure 0 (open) … 1 (shut) of ONE blink event at time t — accelerating close, slower decelerating open */
export function blinkShape(e: BlinkEvent, t: number, fps = 30): number {
  const f = (t - e.t) * fps;
  if (f < 0) return 0;
  if (f < e.close) return e.amp * easeInQuad((f + 1) / (e.close + 1)) ;
  if (f < e.close + e.hold) return e.amp;
  const fo = f - e.close - e.hold;
  if (fo < e.open) return e.amp * (1 - easeOutCubic(fo / e.open));
  return 0;
}

export type BlinkFrame = {
  /** upper-lid closure 0..1 → CharacterRig/ActingPerson `life={{blink}}` */
  closure: number;
  /** the lower lid rises a hair during a blink (0..1 of a small amount) — for custom drawings */
  lowerLift: number;
  /** what caused the blink (for QA overlays), or '' */
  why: string;
};

/** A ready-to-use track: `at(t)` per frame + the event list for QA. */
export function makeBlinkTrack(plan: BlinkPlan) {
  const fps = plan.fps ?? 30;
  const events = blinkEvents(plan);
  const at = (t: number): BlinkFrame => {
    let v = 0, why = '';
    // events are sorted; only those within the last ~0.6 s can be active
    for (let i = events.length - 1; i >= 0; i--) {
      const e = events[i];
      if (e.t > t) continue;
      if (t - e.t > 0.7) break;
      const s = blinkShape(e, t, fps);
      if (s > v) { v = s; why = e.why; }
    }
    return {closure: clamp(v), lowerLift: clamp(v) * 0.15, why};
  };
  /** measured blinks per minute between t0 and t1 (QA) */
  const ratePerMin = (t0: number, t1: number) => events.filter((e) => e.t >= t0 && e.t < t1 && e.amp > 0.6).length / ((t1 - t0) / 60);
  return {at, events, ratePerMin};
}

/** Map a FacePerformance preset / controller emotion name to the blink mode that fits it (so the blink rate follows the
 *  acting without a second cue list). Unknown names → 'rest'. */
export function blinkModeFor(name: string): BlinkMode {
  const n = name.replace(/^flash:/, '');
  if (['terror', 'stunnedSilence'].includes(n)) return 'terror';
  if (['quietAwe', 'worship', 'dawningRealization', 'wideEyedWonder', 'awe', 'wonder'].includes(n)) return 'awe';
  if (['openGrief', 'quietSorrow', 'suppressedGrief', 'sorrowfulGaze', 'betrayed', 'grief', 'sad', 'sorrow', 'anguish'].includes(n)) return 'grief';
  if (['weary', 'exhaustion'].includes(n)) return 'tired';
  if (['anxiousWorry', 'guilty', 'dread', 'fear', 'dismay', 'shyEmbarrassed'].includes(n)) return 'anxious';
  if (['thinking', 'pondering', 'recalling', 'puzzled', 'resolute', 'steeled', 'coldAnger', 'tempted', 'resistingTemptation'].includes(n)) return 'focus';
  if (['repentantPrayer', 'humility', 'prayerful'].includes(n)) return 'prayer';
  if (['contempt', 'smugPride', 'hardHearted'].includes(n)) return 'contempt';
  if (['serenePeace', 'tender', 'holyAuthority', 'peaceful', 'calm', 'forgiving'].includes(n)) return 'peace';
  if (['listening', 'curious', 'compassion'].includes(n)) return 'listening';
  return 'rest';
}
/** Build `modes` from a FacePerformance cue list ([seconds, name, k?][]): beats are skipped, states mapped. Speaking
 *  stretches (own words) override with 'speaking' unless the state is awe/terror/grief. */
export function modesFromCues(cues: [number, string, number?][], speaking: [number, number][] = []): [number, BlinkMode][] {
  const BEATS = new Set(['blink', 'doubleBlink', 'swallow', 'gulp', 'sigh', 'nod', 'nods', 'shake', 'browFlash', 'thinkBeat', 'doubleTake', 'lipPress', 'wince', 'startle']);
  const st = [...cues].filter((c) => !BEATS.has(c[1]) && !c[1].startsWith('flash:')).sort((a, b) => a[0] - b[0]).map((c) => [c[0], blinkModeFor(c[1])] as [number, BlinkMode]);
  if (!speaking.length) return st;
  const times = [...new Set([...st.map((s) => s[0]), ...speaking.flat()])].sort((a, b) => a - b);
  return times.map((tt) => {
    const base = modeAt(st, tt);
    const talk = speaking.some(([a, b]) => tt >= a && tt < b);
    return [tt, talk && !['awe', 'terror', 'grief'].includes(base) ? 'speaking' : base] as [number, BlinkMode];
  });
}
