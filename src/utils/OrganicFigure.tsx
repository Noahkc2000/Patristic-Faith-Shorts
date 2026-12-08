/* <OrganicFigure> — wrap ANY SVG character or prop group to give it fluid body physics without editing its own code:
 *   • squash & stretch about the ground contact point (feet stay planted; volume kept) — off for holy figures
 *   • lean (degrees, pivot at the feet) — e.g. leanFromAccel(accelOf(x, t)) for momentum
 *   • optional micro-idle sway/breath for things that have none of their own
 *
 * <Person> / <ActingPerson> ALREADY breathe, blink and shift weight — wrap them with idle={false} (the default) so the idle
 * is never doubled; use idle for props, animals and simple figures that are otherwise frozen.
 *   <OrganicFigure t={t} x={c.x} groundY={c.y} lean={lean} squash={landingSquash(t - tLand)} seed="peter"> … </OrganicFigure>
 */
import React from 'react';
import {Squash, microIdle, squashAbout} from './organicPhysics';

export const OrganicFigure: React.FC<{
  t: number; x: number; groundY: number; children: React.ReactNode;
  squash?: Squash; lean?: number; idle?: boolean; idleAmp?: number; seed?: string | number; holy?: boolean;
}> = ({t, x, groundY, children, squash, lean = 0, idle = false, idleAmp = 1, seed = 0, holy = false}) => {
  const id = idle ? microIdle(t, seed, {amp: idleAmp}) : null;
  const rot = lean + (id ? id.swayDeg : 0);
  const sy = id ? id.chestScale : 1;
  const sqT = squash && !holy ? squashAbout(squash, x, groundY) : '';
  const tf = [
    `translate(${id ? id.weightX : 0} 0)`,
    `rotate(${rot.toFixed(3)} ${x} ${groundY})`,
    sqT,
    sy !== 1 ? `translate(${x} ${groundY}) scale(1 ${sy.toFixed(4)}) translate(${-x} ${-groundY})` : '',
  ].filter(Boolean).join(' ');
  return <g transform={tf}>{children}</g>;
};
