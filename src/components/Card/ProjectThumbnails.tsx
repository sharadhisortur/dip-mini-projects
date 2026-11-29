/** SVG thumbnail for Project 01 — Laplacian sharpening */
export function LaplacianThumbnail() {
  return (
    <svg viewBox="0 0 320 176" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg01" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0a1628" />
          <stop offset="100%" stopColor="#07111e" />
        </linearGradient>
        <filter id="glow01">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="320" height="176" fill="url(#bg01)" />

      {/* Grid */}
      {[0,1,2,3,4,5,6,7].map(i => (
        <line key={`v${i}`} x1={i*40} y1="0" x2={i*40} y2="176" stroke="#3b82f608" strokeWidth="1" />
      ))}
      {[0,1,2,3,4].map(i => (
        <line key={`h${i}`} x1="0" y1={i*44} x2="320" y2={i*44} stroke="#3b82f608" strokeWidth="1" />
      ))}

      {/* Blurry wave (original) */}
      <path d="M0,120 Q40,70 80,100 Q120,130 160,88 Q200,46 240,78 Q280,110 320,80"
        fill="none" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 2" opacity="0.5" />

      {/* Sharp wave (filtered) */}
      <path d="M0,120 Q40,55 80,105 Q120,138 160,82 Q200,30 240,73 Q280,116 320,74"
        fill="none" stroke="#38bdf8" strokeWidth="2" filter="url(#glow01)" />

      {/* Laplacian kernel visual */}
      <g transform="translate(230,20)">
        {[
          [0,'#334155'],[1,'#3b82f6'],[0,'#334155'],
          [1,'#3b82f6'],[-4,'#06b6d4'],[1,'#3b82f6'],
          [0,'#334155'],[1,'#3b82f6'],[0,'#334155'],
        ].map((cell, i) => (
          <g key={i} transform={`translate(${(i%3)*24},${Math.floor(i/3)*24})`}>
            <rect width="22" height="22" rx="2" fill="#1c2333" stroke="#334155" strokeWidth="0.5" />
            <text x="11" y="15" textAnchor="middle" fill={cell[1] as string} fontSize="9" fontFamily="monospace" fontWeight="600">{cell[0]}</text>
          </g>
        ))}
        <text x="36" y="84" textAnchor="middle" fill="#64748b" fontSize="7" fontFamily="monospace">∇² Kernel</text>
      </g>

      {/* Histogram bars (left panel) */}
      {[0.3,0.5,0.7,0.9,0.75,0.6,0.4,0.55,0.8,0.65,0.45].map((h, i) => (
        <rect key={i} x={12+i*14} y={176-20-h*60} width="10" height={h*60} rx="1"
          fill={i===4||i===8 ? '#3b82f6' : '#1e3a5f'} opacity="0.9" />
      ))}
      <text x="12" y="170" fill="#475569" fontSize="7" fontFamily="monospace">histogram</text>

      {/* MSE / PSNR labels */}
      <text x="10" y="20" fill="#3b82f640" fontSize="8" fontFamily="monospace">MSE</text>
      <text x="40" y="20" fill="#3b82f640" fontSize="8" fontFamily="monospace">PSNR</text>
      <text x="78" y="20" fill="#3b82f640" fontSize="8" fontFamily="monospace">SSIM</text>
    </svg>
  );
}

/** SVG thumbnail for Project 02 — Morphological hole filling */
export function MorphThumbnail() {
  return (
    <svg viewBox="0 0 320 176" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg02" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0d1117" />
          <stop offset="100%" stopColor="#07111e" />
        </linearGradient>
        <filter id="glow02">
          <feGaussianBlur stdDeviation="3" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="320" height="176" fill="url(#bg02)" />

      {/* Grid */}
      {[0,1,2,3,4,5,6,7].map(i => (
        <line key={`v${i}`} x1={i*40} y1="0" x2={i*40} y2="176" stroke="#8b5cf608" strokeWidth="1" />
      ))}
      {[0,1,2,3,4].map(i => (
        <line key={`h${i}`} x1="0" y1={i*44} x2="320" y2={i*44} stroke="#8b5cf608" strokeWidth="1" />
      ))}

      {/* Object outline — left side "with holes" */}
      <ellipse cx="95" cy="90" rx="60" ry="55" fill="#1e1b4b" stroke="#8b5cf6" strokeWidth="1.5" opacity="0.9" />
      {/* Holes */}
      <ellipse cx="85" cy="78" rx="12" ry="10" fill="#07111e" />
      <ellipse cx="108" cy="102" rx="9" ry="8" fill="#07111e" />
      <ellipse cx="78" cy="105" rx="7" ry="6" fill="#07111e" />
      <text x="95" y="158" textAnchor="middle" fill="#6d28d9" fontSize="7" fontFamily="monospace">segmented (holes)</text>

      {/* Arrow */}
      <line x1="165" y1="88" x2="195" y2="88" stroke="#475569" strokeWidth="1.5" />
      <polygon points="195,84 203,88 195,92" fill="#475569" />
      <text x="184" y="82" textAnchor="middle" fill="#475569" fontSize="7" fontFamily="monospace">fill</text>

      {/* Filled object — right side */}
      <ellipse cx="240" cy="88" rx="60" ry="55" fill="#1e1b4b" stroke="#a78bfa" strokeWidth="2" filter="url(#glow02)" opacity="0.95" />
      <text x="240" y="158" textAnchor="middle" fill="#8b5cf6" fontSize="7" fontFamily="monospace">filled object</text>

      {/* SE indicator */}
      <g transform="translate(10,10)">
        <rect width="52" height="52" rx="4" fill="#1c1f2e" stroke="#334155" strokeWidth="0.5" />
        {[0,1,2].map(r => [0,1,2].map(c => (
          <rect key={`${r}${c}`} x={4+c*16} y={4+r*16} width="13" height="13" rx="2"
            fill={r===1||c===1 ? '#8b5cf630' : '#1c2333'}
            stroke={r===1||c===1 ? '#8b5cf660' : '#334155'}
            strokeWidth="0.5" />
        )))}
        <text x="26" y="64" textAnchor="middle" fill="#6d28d9" fontSize="6.5" fontFamily="monospace">struct elem</text>
      </g>
    </svg>
  );
}

/** SVG thumbnail for Project 03 — Geometrical descriptor classification */
export function GeomThumbnail() {
  return (
    <svg viewBox="0 0 320 176" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg03" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#071219" />
          <stop offset="100%" stopColor="#050d14" />
        </linearGradient>
        <filter id="glow03">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="320" height="176" fill="url(#bg03)" />

      {/* Grid */}
      {[0,1,2,3,4,5,6,7].map(i => (
        <line key={`v${i}`} x1={i*40} y1="0" x2={i*40} y2="176" stroke="#06b6d408" strokeWidth="1" />
      ))}
      {[0,1,2,3,4].map(i => (
        <line key={`h${i}`} x1="0" y1={i*44} x2="320" y2={i*44} stroke="#06b6d408" strokeWidth="1" />
      ))}

      {/* Circle */}
      <circle cx="52" cy="68" r="30" fill="#083344" stroke="#06b6d4" strokeWidth="1.5" filter="url(#glow03)" />
      <text x="52" y="112" textAnchor="middle" fill="#06b6d4" fontSize="7" fontFamily="monospace">circle</text>

      {/* Rectangle */}
      <rect x="110" y="40" width="60" height="52" rx="2" fill="#082032" stroke="#3b82f6" strokeWidth="1.5" />
      <text x="140" y="112" textAnchor="middle" fill="#3b82f6" fontSize="7" fontFamily="monospace">rectangle</text>

      {/* Triangle */}
      <polygon points="230,38 262,100 198,100" fill="#180d2c" stroke="#a78bfa" strokeWidth="1.5" />
      <text x="230" y="116" textAnchor="middle" fill="#a78bfa" fontSize="7" fontFamily="monospace">triangle</text>

      {/* Feature table */}
      <g transform="translate(10,130)">
        {[
          ['Feature','Circ.','Rect.','Comp.'],
          ['Circle','1.00','0.79','12.57'],
          ['Rect.','0.79','1.00','16.00'],
        ].map((row, ri) => row.map((cell, ci) => (
          <text key={`${ri}${ci}`}
            x={ci*72} y={ri*13}
            fill={ri===0 ? '#475569' : ci===0 ? '#94a3b8' : '#64748b'}
            fontSize="6.5" fontFamily="monospace" fontWeight={ri===0?'600':'400'}
          >{cell}</text>
        )))}
      </g>

      {/* Measurement lines on circle */}
      <line x1="22" y1="68" x2="82" y2="68" stroke="#06b6d450" strokeWidth="0.8" strokeDasharray="2 2" />
      <text x="52" y="62" textAnchor="middle" fill="#06b6d470" fontSize="6" fontFamily="monospace">d</text>
    </svg>
  );
}

/** SVG thumbnail for Project 04 — Leaf Segmentation and Area Estimation */
export function LeafThumbnail() {
  return (
    <svg viewBox="0 0 320 176" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="bg04" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#061a12" />
          <stop offset="100%" stopColor="#04100b" />
        </linearGradient>
        <filter id="glow04">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <rect width="320" height="176" fill="url(#bg04)" />

      {/* Grid */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="176" stroke="#10b98108" strokeWidth="1" />
      ))}
      {[0, 1, 2, 3, 4].map((i) => (
        <line key={`h${i}`} x1="0" y1={i * 44} x2="320" y2={i * 44} stroke="#10b98108" strokeWidth="1" />
      ))}

      {/* Left side: Original leaf with background noise */}
      <g transform="translate(75, 88) rotate(-15)">
        <path
          d="M0,-50 C30,-30 30,30 0,50 C-30,30 -30,-30 0,-50 Z"
          fill="#1e5234"
          stroke="#10b981"
          strokeWidth="1.2"
          opacity="0.85"
        />
        <line x1="0" y1="-44" x2="0" y2="44" stroke="#34d399" strokeWidth="1" opacity="0.6" />
      </g>
      <text x="75" y="156" textAnchor="middle" fill="#059669" fontSize="7" fontFamily="monospace">leaf in scene</text>

      {/* Arrow */}
      <line x1="140" y1="88" x2="175" y2="88" stroke="#475569" strokeWidth="1.5" />
      <polygon points="175,84 183,88 175,92" fill="#475569" />
      <text x="158" y="80" textAnchor="middle" fill="#10b981" fontSize="7" fontFamily="monospace">HSV mask</text>

      {/* Right side: Segmented leaf mask with glow & area scanline */}
      <g transform="translate(235, 88) rotate(-15)">
        <path
          d="M0,-50 C30,-30 30,30 0,50 C-30,30 -30,-30 0,-50 Z"
          fill="#064e3b"
          stroke="#34d399"
          strokeWidth="2"
          filter="url(#glow04)"
        />
        <line x1="0" y1="-44" x2="0" y2="44" stroke="#6ee7b7" strokeWidth="1.5" />
      </g>
      <text x="235" y="156" textAnchor="middle" fill="#34d399" fontSize="7" fontFamily="monospace">segmented mask (area)</text>

      {/* Pixel Area readout label */}
      <g transform="translate(15, 18)">
        <rect width="80" height="24" rx="4" fill="#09261a" stroke="#10b98140" strokeWidth="0.8" />
        <text x="40" y="15" textAnchor="middle" fill="#6ee7b7" fontSize="8" fontFamily="monospace">Area: 14,820 px</text>
      </g>
    </svg>
  );
}
