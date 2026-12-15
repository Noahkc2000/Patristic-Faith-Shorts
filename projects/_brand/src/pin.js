function pin(s, col, hi){
  const k=s/300;
  return `<g transform="scale(${k})">
   <defs><linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="${hi}"/><stop offset="0.4" stop-color="${col}"/><stop offset="1" stop-color="${col}"/></linearGradient></defs>
   <!-- ring through the head -->
   <circle cx="0" cy="-92" r="52" fill="none" stroke="${col}" stroke-width="16"/>
   <!-- shaft with a tapered tip -->
   <path d="M -15 -40 L 15 -40 L 15 120 L 0 150 L -15 120 Z" fill="url(#sh)"/>
   <!-- head with the hole the ring passes through -->
   <circle cx="0" cy="-42" r="27" fill="${col}"/>
   <circle cx="-8" cy="-50" r="10" fill="${hi}" opacity="0.45"/>
   <circle cx="0" cy="-42" r="9" fill="#16181C"/>
  </g>`;
}
