/* THE LIST OF REAL-SHOT STILLS for the owner's decision page (top-tier people upgrade, 2026-12-24).
   Plain data, no imports: the composition PeopleDecisionShots draws entry N on frame N, and the sheet maker
   (docs/decisions/make_decision_sheets.py) reads the same order from its own copy of the keys.

   key   = the still's name (letter = the shot, word = what was switched on for that still)
   video = which FINISHED video the frame comes from (read only: nothing in those videos is edited)
   t     = the second of that video
   v     = the variant: 'before' is the video exactly as published; every other name is one switch, turned on from OUTSIDE
           through LampstandPreviewContext (src/engine/Lampstand.tsx), so the picture shows what the SAME shot would look like. */
export type DecisionShot = {key: string; video: 'furnace' | 'nicholas' | 'cana' | 'loco'; t: number; v: string};
const S = (key: string, video: DecisionShot['video'], t: number, v: string): DecisionShot => ({key, video, t, v});

export const DECISION_SHOTS: DecisionShot[] = [
  // A  The furnace, 10.5 s: the three friends, whole figures in a row (the "school photo" shot)
  S('A_before', 'furnace', 10.5, 'before'), S('A_stance', 'furnace', 10.5, 'stance'),
  S('A_grown', 'furnace', 10.5, 'grown'), S('A_adult', 'furnace', 10.5, 'adult'), S('A_tall', 'furnace', 10.5, 'tall'),
  S('A_wind', 'furnace', 10.5, 'wind'), S('A_cloth', 'furnace', 10.5, 'cloth'),
  S('A_rest', 'furnace', 10.5, 'rest'), S('A_shoes', 'furnace', 10.5, 'shoes'), S('A_all4', 'furnace', 10.5, 'all4'), S('A_pro', 'furnace', 10.5, 'pro'),
  // B  The furnace, 19.0 s: one man, chest up
  S('B_before', 'furnace', 19.0, 'before'), S('B_pro', 'furnace', 19.0, 'pro'), S('B_all4', 'furnace', 19.0, 'all4'),
  // C  The furnace, 28.5 s: the king turns to two officials
  S('C_before', 'furnace', 28.5, 'before'), S('C_yawA', 'furnace', 28.5, 'yawA'), S('C_yawB', 'furnace', 28.5, 'yawB'),
  S('C_gaze', 'furnace', 28.5, 'gaze'), S('C_limbs', 'furnace', 28.5, 'limbs'), S('C_all4', 'furnace', 28.5, 'all4'), S('C_stance', 'furnace', 28.5, 'stance'),
  // D  The furnace, 17.3 s: a bent arm, pointing up
  S('D_before', 'furnace', 17.3, 'before'), S('D_limbs', 'furnace', 17.3, 'limbs'), S('D_all4', 'furnace', 17.3, 'all4'),
  // E  The furnace, 22.6 s: two soldiers from behind, bare legs
  S('E_before', 'furnace', 22.6, 'before'), S('E_shoes', 'furnace', 22.6, 'shoes'), S('E_all4', 'furnace', 22.6, 'all4'),
  // F  Nicholas, 19.45 s: the bride at the door, her father, her two sisters (four people who look at each other)
  S('F_before', 'nicholas', 19.45, 'before'), S('F_gaze', 'nicholas', 19.45, 'gaze'), S('F_cast', 'nicholas', 19.45, 'cast'),
  S('F_all4', 'nicholas', 19.45, 'all4'), S('F_yawA', 'nicholas', 19.45, 'yawA'), S('F_yawB', 'nicholas', 19.45, 'yawB'),
  // G  Cana, 28.0 s: the steward laughs (an older man, mouth open)
  S('G_before', 'cana', 28.0, 'before'), S('G_age', 'cana', 28.0, 'age'),
  // H  The furnace, 42.6 s: the old official, close
  S('H_before', 'furnace', 42.6, 'before'), S('H_age', 'furnace', 42.6, 'age'),
  // J  Nicholas, 33.5 s and M 38.5 s: Nicholas and the father
  S('J_before', 'nicholas', 33.5, 'before'), S('J_gaze', 'nicholas', 33.5, 'gaze'), S('J_all4', 'nicholas', 33.5, 'all4'),
  S('M_before', 'nicholas', 38.5, 'before'), S('M_all4', 'nicholas', 38.5, 'all4'),
  // K  Cana, 13.4 s: a servant with one hand on a stone jar (a bent bare arm, bare legs, sandals)
  S('K_before', 'cana', 13.4, 'before'), S('K_limbs', 'cana', 13.4, 'limbs'),
  // N  Cana, 41.0 s: Jesus and two disciples (the reverence check: a holy figure with every new switch on)
  S('N_before', 'cana', 41.0, 'before'), S('N_all4', 'cana', 41.0, 'all4'),
  // L  the step-length test page (no finished shot has a person walking ACROSS the picture, which is where the step shows)
  S('L_step', 'loco', 3.0, 'before'),
  // added later, at the END so the frame numbers above do not move: ONE switch alone where the first list only had all four
  S('C_rest', 'furnace', 28.5, 'rest'), S('N_shoes', 'cana', 41.0, 'shoes'), S('K_shoes', 'cana', 13.4, 'shoes'),
  // 50 to 59, Pro Look again (2026-12-24, later): no heavier outline, and the crisp outline at two weights; then the crisp
  // one on a holy figure (the reverence check), in a night room and on a kneeling man
  S('A_proC0', 'furnace', 10.5, 'proC0'), S('A_proC25', 'furnace', 10.5, 'proC25'), S('A_proC4', 'furnace', 10.5, 'proC4'),
  S('B_proC0', 'furnace', 19.0, 'proC0'), S('B_proC25', 'furnace', 19.0, 'proC25'), S('B_proC4', 'furnace', 19.0, 'proC4'),
  S('N_proC25', 'cana', 41.0, 'proC25'), S('F_proC25', 'nicholas', 19.45, 'proC25'), S('M_proC25', 'nicholas', 38.5, 'proC25'), S('G_proC25', 'cana', 28.0, 'proC25'),
  // 60 to 69: the line alone, the line with the light shading, the crisp line at weight 6; then the light one on the other four shots
  S('A_proI4', 'furnace', 10.5, 'proI4'), S('A_proL4', 'furnace', 10.5, 'proL4'), S('A_proC6', 'furnace', 10.5, 'proC6'),
  S('B_proI4', 'furnace', 19.0, 'proI4'), S('B_proL4', 'furnace', 19.0, 'proL4'), S('B_proC6', 'furnace', 19.0, 'proC6'),
  S('N_proL4', 'cana', 41.0, 'proL4'), S('F_proL4', 'nicholas', 19.45, 'proL4'), S('M_proL4', 'nicholas', 38.5, 'proL4'), S('G_proL4', 'cana', 28.0, 'proL4'),
  // 70 to 73, turned bodies again (2026-12-24, after an independent check found the far arm sliced by a straight line):
  // the second pass `yawStyle="clean"` at 32 degrees and at 22 degrees, on the same two shots
  S('C_yawC', 'furnace', 28.5, 'yawC'), S('F_yawC', 'nicholas', 19.45, 'yawC'), S('C_yawD', 'furnace', 28.5, 'yawD'), S('F_yawD', 'nicholas', 19.45, 'yawD'),
  // 74: the full cast with the lashes left off (`<LampstandStyle lashes={false}>`), for the owner's "yes to 6, no lashes"
  S('F_castNoLash', 'nicholas', 19.45, 'castNoLash'),
];
