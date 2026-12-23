/* "Why Santa comes at night": the sounds that are read from the picture's own data (src/engine/sound/Foley.ts).
   The two planned walks (Nicholas going down the lane in shot 10, the first bride stepping out in shot 12) give their
   own footfalls: the moment each planned foot lands. `foleyActions` applies the channel's rules (nothing under the hook
   sentence, never the same sound twice in 0.12 s, at most four a second). The other action sounds of this video (the bag
   landing, the coins, the door, the bare feet of the drawn insert) are timed in tools/sfx_nicholas.py from the shots' own
   constants. Export for the mix:  npx tsx tools/nicholas_foley.ts  ->  src/data/nicholas_foley.json */
import {foleyActions, stepsFromRoute, type FoleyAction} from '../engine/sound/Foley';
import {R10, R12} from './NicholasShotsA';
import {CUT} from './nicholasTimes';

const HOOK_END = 1.95;
const steps = (ts: number[], id: string): FoleyAction[] => ts.map((t) => ({t, slot: 'step.stone', id, gain: 0} as unknown as FoleyAction));
export const nicholasWalks = {
  lane: stepsFromRoute(R10, {from: CUT.s10, to: CUT.s11 - 0.05}),
  bride: stepsFromRoute(R12, {from: CUT.s12, to: CUT.s13 - 0.05}),
};
export const nicholasFoley = foleyActions([steps(nicholasWalks.lane, 'lane'), steps(nicholasWalks.bride, 'bride')], {hookEnd: HOOK_END});
