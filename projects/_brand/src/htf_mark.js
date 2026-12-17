// Hard to Fathom mark: a sounding line with fathom knots dropping into a lead sounding weight.
// size = total height; returns SVG centred on (0,0)
function fathomMark(h, line, weight, hi){
  const top=-h/2, wTop=h*0.12, wBot=h/2;          // weight from wTop to wBot
  const lw=h*0.028, ww=h*0.30;                    // line width, weight max width
  let s=`<line x1="0" y1="${top}" x2="0" y2="${wTop+h*0.02}" stroke="${line}" stroke-width="${lw}" stroke-linecap="round"/>`;
  // fathom marks: short knots every 1/7 of the line
  for(let i=1;i<=4;i++){const y=top+(wTop-top)*i/5; const k=h*(i%2?0.07:0.045);
    s+=`<line x1="${-k}" y1="${y}" x2="${k}" y2="${y}" stroke="${line}" stroke-width="${lw*0.9}" stroke-linecap="round"/>`;}
  // eye ring at the top of the weight
  s+=`<circle cx="0" cy="${wTop+h*0.035}" r="${h*0.035}" fill="none" stroke="${weight}" stroke-width="${lw*1.1}"/>`;
  // lead sounding weight: tapered body, flat-ish base with the tallow cup
  const y0=wTop+h*0.07, w0=ww*0.22;
  s+=`<path d="M${-w0} ${y0} L${w0} ${y0} L${ww/2} ${wBot-h*0.05} Q${ww/2} ${wBot} ${ww/2-h*0.05} ${wBot} L${-ww/2+h*0.05} ${wBot} Q${-ww/2} ${wBot} ${-ww/2} ${wBot-h*0.05} Z" fill="${weight}"/>`;
  s+=`<path d="M${w0*0.55} ${y0+h*0.02} L${ww/2-h*0.035} ${wBot-h*0.06}" stroke="${hi}" stroke-width="${lw*0.8}" stroke-linecap="round" opacity="0.8"/>`;
  return s;
}
