export function OboeDrawing() {
  return (
    <svg className="oboe" viewBox="0 0 1600 260" role="img" aria-label="An oboe lying on its side, reed to the left">
      <defs>
        <linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#5b3a3a"/><stop offset=".28" stopColor="#2d181b"/><stop offset="1" stopColor="#12090b"/></linearGradient>
        <linearGradient id="silver" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff"/><stop offset=".5" stopColor="#c9cdd6"/><stop offset="1" stopColor="#7d8290"/></linearGradient>
        <linearGradient id="cane" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#fff3cf"/><stop offset="1" stopColor="#d99a3c"/></linearGradient>
        <g id="key"><ellipse cx="0" cy="5" rx="25" ry="17" fill="#0b0506" opacity=".55"/><ellipse rx="25" ry="17" fill="url(#silver)"/><ellipse cy="-1" rx="17" ry="10.500" fill="#e9ebf0" stroke="#9297a5"/></g>
      </defs>
      <path d="M60 196 L1420 226 Q1520 236 1580 262 L300 262 Z" fill="#7a5200" opacity=".22"/>
      {/* reed */}
      <path d="M18 116 Q14 130 18 144 L112 139 L112 121 Z" fill="url(#cane)"/>
      <path d="M18 116 Q14 130 18 144 L46 142 Q38 130 46 118 Z" fill="#fffaf0"/>
      <path d="M110 119 L176 116 L176 144 L110 141 Z" fill="#1f3fd6"/>
      <path d="M120 119v22M130 118.500v23M140 118v24M150 117.500v25M160 117v26" stroke="#8fa2ff" strokeWidth="2"/>
      <path d="M176 114h46v32h-46z" fill="#c8894a"/>
      {/* body */}
      <path d="M216 100 Q236 92 262 104 L700 97 L700 163 L262 156 Q236 168 216 160 Z" fill="url(#wood)"/>
      <path d="M724 95 L1190 86 L1190 174 L724 165 Z" fill="url(#wood)"/>
      <path d="M1212 84 L1370 78 Q1480 70 1562 34 Q1580 130 1562 226 Q1480 190 1370 182 L1212 176 Z" fill="url(#wood)"/>
      <path d="M262 112 L700 107M724 106 L1190 99M1212 97 L1370 92 Q1470 86 1548 58" stroke="#a98484" strokeWidth="3" fill="none" opacity=".55"/>
      <g fill="url(#silver)">
        <rect x="696" y="92" width="32" height="76" rx="4"/><rect x="1186" y="80" width="30" height="100" rx="4"/>
        <rect x="256" y="101" width="9" height="58" rx="3"/><path d="M1556 32 Q1582 130 1556 228 L1568 230 Q1596 130 1568 30 Z"/>
        {/* rods and posts */}
        <rect x="300" y="88" width="392" height="6" rx="3"/><rect x="742" y="80" width="430" height="6" rx="3"/><rect x="1226" y="70" width="140" height="6" rx="3"/>
        <rect x="380" y="166" width="300" height="5" rx="2.500"/><rect x="760" y="176" width="400" height="5" rx="2.500"/>
        <circle cx="300" cy="91" r="8"/><circle cx="498" cy="91" r="8"/><circle cx="690" cy="91" r="8"/><circle cx="744" cy="83" r="8"/><circle cx="960" cy="83" r="8"/><circle cx="1170" cy="83" r="8"/><circle cx="1228" cy="73" r="8"/><circle cx="1364" cy="73" r="8"/>
        <path d="M330 88 Q350 60 420 66 L424 76 Q366 74 346 92 Z"/><path d="M1010 180 Q1060 214 1140 204 L1138 192 Q1070 198 1030 174 Z"/><path d="M800 180 Q830 206 890 200 L888 190 Q842 192 818 176 Z"/>
      </g>
      <use href="#key" transform="translate(330 128) scale(.62)"/><use href="#key" transform="translate(396 128) scale(.72)"/><use href="#key" transform="translate(464 128) scale(.9)"/><use href="#key" transform="translate(538 129) scale(.9)"/><use href="#key" transform="translate(590 129) scale(.55)"/><use href="#key" transform="translate(648 129) scale(.95)"/>
      <use href="#key" transform="translate(782 129)"/><use href="#key" transform="translate(856 129)"/><use href="#key" transform="translate(912 129) scale(.6)"/><use href="#key" transform="translate(972 129) scale(1.050)"/><use href="#key" transform="translate(1062 129) scale(1.150)"/><use href="#key" transform="translate(1138 129) scale(1.100)"/>
      <use href="#key" transform="translate(1296 128) scale(1.350)"/>
    </svg>
  );
}
