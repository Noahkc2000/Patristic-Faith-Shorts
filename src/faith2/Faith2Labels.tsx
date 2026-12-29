/* "faith", version 2: THE WORDS OVER THE KEPT SHOTS (the new shots carry their own). One function, LABELS(shot, second).
   The rule of the whole video: at most two things to read at once, each in the voice's own words, each there before or on its spoken word.
   Tag = who or what (small); Big = the one thing to read (large); Card = somebody's own words. Plan: docs/faith2/clarity_plan.json. */
import React from 'react';
import {S, at, endOf, endOfShot, type ShotId} from './faith2Times';
import {Big, Card, Tag} from './Faith2Words';

export const LABELS = (id: ShotId, t: number): React.ReactNode => {
  switch (id) {
    case 'B03': return <>
      <Card head="JUSTIFIED MEANS" lines={['RIGHT WITH GOD']} y={1110} x={74} w={786} size={72} t={t} at={at('Justified', 9) - 0.05} until={at('works', 11.5) - 0.08} g="n1" />
      <Card head="WORKS MEANS" lines={['THE GOOD WE DO']} y={1110} x={74} w={786} size={72} t={t} at={at('works', 11.5) - 0.08} g="n2" />
    </>;
    case 'B04a': return <>
      <Tag lines={['MANY CHRISTIANS', 'ARE TOLD:']} y={266} x={540} w={450} size={40} t={t} at={S.B04a + 0.12} g="told" plate />
      <Big lines={['\u201CJUST', 'BELIEVE\u201D']} y={372} x={586} w={400} size={62} t={t} at={S.B04a + 0.5} g="told" />
    </>;
    case 'B06a': return <Tag lines={['LUTHER IN 1522', '(HE WORE A BEARD THEN)']} y={270} size={46} t={t} at={S.B06a + 0.1} g="who" />;
    /* his bearded face is seen from here: the note about the beard stays over the cut until NEVER ENOUGH takes its place */
    case 'B06b': return <><Tag lines={['LUTHER IN 1522', '(HE WORE A BEARD THEN)']} y={270} size={46} t={t} until={at('enough', 28.3) - 0.06} g="who" /><Big lines={['NEVER ENOUGH']} y={300} size={96} t={t} at={at('enough', 28.3) - 0.06} hot={['NEVER']} g="never" /></>;
    case 'B12': return <>
      <Tag lines={['PAUL, ANOTHER LETTER:', 'EPHESIANS 2:8\u20139']} y={266} t={t} at={at('saves', 52) - 0.2} g="ref" plate />
      <Big lines={['A GIFT. NOBODY EARNS IT.']} y={398} size={58} t={t} at={at('Nobody', 53.5) - 0.05} hot={['GIFT']} g="gift" />
    </>;
    case 'B13': return <>
      <Tag lines={['THE NEXT LINE:', 'EPHESIANS 2:10']} y={266} t={t} at={S.B13 + 0.1} g="ref" plate />
      <Big lines={['FOR GOOD WORKS']} y={430} size={84} t={t} at={at('for', 58) - 0.06} hot={['GOOD', 'WORKS']} g="works" />
    </>;
    case 'B15': return <Big lines={['JAMES AGREES']} y={290} size={92} t={t} at={at('agrees', 64.3) - 0.1} until={at('He', 65.2) - 0.08} g="agrees" />;
    case 'B19': return <Big lines={['EVEN THE DEMONS', 'BELIEVE GOD IS REAL']} y={360} size={68} t={t} at={at('demons', 75.8) - 0.1} hot={['BELIEVE']} g="demons" />;
    case 'B20b': return <>
      <Big lines={['JOHN CHRYSOSTOM']} y={286} size={74} t={t} at={S.B20b + 0.06} g="name" />
      <Tag lines={['A FAMOUS PREACHER \u00B7 ABOUT 390']} y={376} size={42} t={t} at={S.B20b + 0.18} g="name" />
    </>;
    case 'B20c': return <Card head="JOHN CHRYSOSTOM:" lines={['FAITH ALONE IS NOT', '\u201CSUFFICIENT TO SALVATION\u201D']} y={246} x={120} w={840} size={49} headSize={38} pad="8px 20px 10px" hot={['NOT']} t={t} g="quote" />;
    case 'B21': return <>
      <Tag lines={['IN PLAIN WORDS:']} y={256} size={40} t={t} g="plain" />
      <Big lines={['NOT ENOUGH', 'TO SAVE YOU']} y={300} size={58} t={t} at={at('not', 86.5) - 0.08} hot={['NOT', 'ENOUGH']} g="plain" />
    </>;
    case 'B22a': return <Big lines={['AND LUTHER?']} y={290} size={92} t={t} at={S.B22a + 0.02} g="luther" />;
    case 'B22b': return <Big lines={['EVEN LUTHER SAID:', 'FAITH ALWAYS', 'DOES GOOD']} y={270} size={72} t={t} at={at('never', 90) - 0.1} hot={['ALWAYS', 'DOES', 'GOOD']} g="meant" />;
    case 'B23': return <Card head="LUTHER, PREFACE TO ROMANS" lines={['\u201CIt is impossible', 'that faith ever stop', 'doing good.\u201D']} y={290} size={64} hot={['impossible', 'doing', 'good.\u201D']} t={t} at={at('It', 93) - 0.1} g="luther" />;
    case 'B24a': return <Big lines={['THE DAY JESUS', 'JUDGES THE WORLD']} y={290} size={78} t={t} at={at('day', 98) - 0.12} g="day" />;
    case 'B24c': return <>
      <Tag lines={['WHAT JESUS', 'LOOKS FOR:']} y={262} x={520} w={440} size={50} t={t} at={S.B24c + 0.05} g="ref" />
      <Card head={'JESUS \u00B7 MATTHEW 25:35'} lines={['\u201CI was hungry and', 'you gave me food.\u201D']} y={1180} x={150} w={780} size={56} hot={['gave', 'food.\u201D']} t={t} at={at('I', 101.3) - 0.08} g="jesus" />
    </>;
    case 'B24e': return <Card lines={['JESUS: \u201C\u2026you did it to me.\u201D']} foot="MATTHEW 25:40" y={256} x={130} w={820} size={50} footSize={38} pad="12px 22px 13px" hot={['JESUS:']} t={t} at={at('feeds', 106) - 0.3} g="jesus" />;
    case 'B27b': return <><Tag lines={['BUT IF THE DOOR STAYS SHUT:']} y={262} size={42} t={t} at={S.B27b} g="again" /><Big lines={['FAITH ALONE']} y={326} size={90} t={t} at={S.B27b} color="#DCE4F2" dim={0.3 * Math.min(1, Math.max(0, (t - at('shut', 110) ) / 1.2))} g="faith" /></>;
    default: return null;
  }
};
export const _unused = endOfShot;
