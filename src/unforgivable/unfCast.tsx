import {Look, withCleanBeard} from '../characters/Person';
import {FISHERMAN, GALILEAN_WOMAN} from '../lore/loreCast';
import {DEBTOR, SERVANT} from '../forgive/ForgiveScenes';
import {BELIEVER, CHRIST, LEAD, MAN, PAUL, PETER, PHAR, SAUL} from './UnforgivableScenes';

/* every character of the unforgivable video (v2), for the look sheet (composition UnfLookSheet / UnfHairTest) */
const R = (l: Look): Look => ({...l, hairReal: true} as Look);
export const CAST: Record<string, Look> = {
  LEAD, PHAR, CHRIST, MAN, PETER, SAUL, PAUL, BELIEVER,
  HELPER_A: R(withCleanBeard(FISHERMAN)), HELPER_B: R(withCleanBeard(SERVANT)), DEBTOR: R(withCleanBeard(DEBTOR)), WOMAN: GALILEAN_WOMAN,
};
