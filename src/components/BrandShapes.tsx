export function GreenPlusShape({ className = 'w-16 h-16' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M30 8H50V30H72V50H50V72H30V50H8V30H30V8Z"
        fill="#3AA553"
        stroke="#000000"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function AsteriskShape({ className = 'w-14 h-14' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <g stroke="#000000" strokeWidth="3.5" strokeLinecap="round">
        <line x1="40" y1="8" x2="40" y2="72" />
        <line x1="8" y1="40" x2="72" y2="40" />
        <line x1="17.4" y1="17.4" x2="62.6" y2="62.6" />
        <line x1="62.6" y1="17.4" x2="17.4" y2="62.6" />
      </g>
    </svg>
  )
}

export function HangOut2026Badge({ className = '' }: { className?: string }) {
  return (
    <span
      className={`relative inline-block w-[1.22em] h-[1.3em] align-middle font-bold leading-none tracking-tighter select-none ${className}`}
      aria-label="2026"
    >
      <span className="absolute left-[0.02em] top-0 z-10 text-[0.76em] leading-none text-[#4285F4]">
        2
      </span>
      <span className="absolute left-[0.44em] top-0 z-20 text-[0.76em] leading-none text-amber">
        0
      </span>
      <span className="absolute left-[0.14em] top-[0.52em] z-30 text-[0.76em] leading-none text-grass">
        2
      </span>
      <span className="absolute left-[0.5em] top-[0.4em] z-40 text-[0.98em] leading-none text-[#EA4335]">
        6
      </span>
    </span>
  )
}

export function PosterGeometricBorder() {
  return (
    <div className="w-full overflow-hidden leading-none select-none" aria-hidden="true">
      <svg
        viewBox="0 0 1200 96"
        preserveAspectRatio="none"
        className="w-full h-12 sm:h-16 md:h-20 block"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Red triangles */}
        <polygon points="0,82 44,24 88,82" fill="#F80A00" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
        <polygon points="88,82 132,24 176,82" fill="#F80A00" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />

        {/* Yellow crenellated castle block */}
        <path
          d="M190,82 V52 H232 V24 H304 V52 H346 V24 H418 V52 H458 V82 Z"
          fill="#FBC900"
          stroke="#000000"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Blue angled pillars */}
        <polygon
          points="480,82 512,18 576,18 544,82"
          fill="#0467F2"
          stroke="#000000"
          strokeWidth="4"
          strokeLinejoin="round"
        />
        <polygon
          points="584,82 616,18 680,18 648,82"
          fill="#0467F2"
          stroke="#000000"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Vivid green crenellated block */}
        <path
          d="M700,82 V52 H742 V24 H816 V52 H858 V24 H932 V52 H972 V82 Z"
          fill="#00A619"
          stroke="#000000"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Pink triangles */}
        <polygon points="992,82 1044,20 1096,82" fill="#FC73BB" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />
        <polygon points="1096,82 1148,20 1200,82" fill="#FC73BB" stroke="#000000" strokeWidth="4" strokeLinejoin="round" />

        {/* Solid blue base bar */}
        <rect x="0" y="78" width="1200" height="18" fill="#0467F2" />
      </svg>
    </div>
  )
}
