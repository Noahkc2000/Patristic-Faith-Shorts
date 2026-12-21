/* THE CAST of "How much wine did Jesus make?" (cana). Casting cards: docs/cana/cards.md.
   Named figures follow their design sheets (comp DesignBible): Jesus about 30 (Luke 3:23), His mother (John 2:1-5; never
   bare-headed). Everyone else is cast with the casting helper (period dress by class and role, a face no one else has).
   Era: Herodian Galilee, about AD 28 (src/lore/05-09). Everyone is drawn through the one switch (lampLook -> LampRig). */
import {type Look} from '../characters/Person';
import {castPerson, castRig, castCrowd} from '../characters/Casting';
import {lampLook} from '../engine/Lampstand';
import {ANDREW as ANDREW_BASE, CHRIST as CHRIST_BASE, JOHN_APOSTLE, PETER_GOSPEL, THEOTOKOS as MARY_BASE} from '../lore/loreCast';

export const JESUS: Look = lampLook(CHRIST_BASE);
export const MARY: Look = lampLook(MARY_BASE);
/** His disciples were invited too (John 2:2) and "believed in him" after the sign (2:11). By John 1:35-51 they are Andrew,
    Simon Peter, Philip, Nathanael and an unnamed one (by tradition John). Shown here: Peter (Gospel age, dark hair), Andrew,
    young John, from their design sheets. */
export const PETER: Look = lampLook(PETER_GOSPEL);
export const ANDREW: Look = lampLook(ANDREW_BASE);
export const JOHN: Look = lampLook({...JOHN_APOSTLE, robe: '#6A7A4A', robeShade: '#525E38', sleeveColor: '#6A7A4A'} as Look);

/** the household servants who filled and drew (John 2:5-9): working men in plain wool, sleeves short, belts tied */
const SERVANT_A = castPerson({era: 'herodianJudea', sex: 'm', age: 24, cls: 'poor', role: 'servant', seed: 201});
const SERVANT_B = castPerson({era: 'herodianJudea', sex: 'm', age: 41, cls: 'poor', role: 'servant', seed: 214});
/** the man running the feast (architriklinos, John 2:8-9): a respected guest in charge of the tables, older, better cloth */
const STEWARD = castPerson({era: 'herodianJudea', sex: 'm', age: 55, cls: 'wealthy', role: 'any', seed: 227});
/** the bridegroom: a young village man in his best clothes */
const GROOM = castPerson({era: 'herodianJudea', sex: 'm', age: 22, cls: 'common', role: 'any', seed: 236});

export const SA = castRig(SERVANT_A), SB = castRig(SERVANT_B), STW = castRig(STEWARD), GRM = castRig(GROOM);
/* the man running the feast: the cast pack gave him a bald crown with a ring of hair, which the real-hair drawing turns
   into upright blades at close range (it read as an ornament on his head). A short grey cut and a medium beard instead. */
STW.look = {...STW.look, hairStyle: 'short', beard: 'medium'} as Look;
for (const r of [SA, SB, STW, GRM]) r.look = lampLook(r.look);

/** the wedding guests: men and women of a Galilean village, families together */
export const GUESTS = castCrowd(6, {era: 'herodianJudea', women: 0.5, children: 0, classes: {poor: 0.1, common: 0.7, wealthy: 0.2, elite: 0}, roles: ['any', 'farmer', 'craftsman', 'fisherman']}, 251,
  {avoid: [SERVANT_A, SERVANT_B, STEWARD, GROOM]}).map((p) => { const r = castRig(p); r.look = lampLook(r.look); return r; });

export const CARDS = [SERVANT_A, SERVANT_B, STEWARD, GROOM].map((p) => p.card);
