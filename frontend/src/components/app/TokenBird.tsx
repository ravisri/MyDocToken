type TokenBirdProps = {
  /** false when the page already shows a large token beside the bird. */
  hasToken?: boolean
  className?: string
}

/** The bird from the design, holding a token. Decoration only, so screen readers skip it. */
export function TokenBird({ hasToken = true, className }: TokenBirdProps) {
  return (
    <svg viewBox="-10 0 250 236" aria-hidden className={className}>
      {/* Tail and legs */}
      <path d="M150 168 214 236h-34l-52-46Z" fill="#15275f" />
      <path d="M166 158 238 222l-18 14-62-58Z" fill="#1d3a8f" />
      <path
        d="M112 208v28M134 206v30"
        stroke="#14193a"
        strokeWidth="6"
        strokeLinecap="round"
      />
      {/* Body and head */}
      <path
        d="M58 72a46 46 0 0 1 92 0c0 14 6 22 18 34 16 16 22 34 16 54-8 30-34 52-66 52-38 0-64-30-64-68 0-26 4-48 4-72Z"
        fill="#dfb3bb"
      />
      <path
        d="M60 158c8 32 30 54 58 54 32 0 58-22 66-52 3-10 3-20 0-29-30 34-74 44-124 27Z"
        fill="#cdeef1"
      />
      <path
        d="M58 72a46 46 0 0 1 92 0c0 5 1 9 2 13-20 0-34-6-46-21-14 6-30 9-48 8Z"
        fill="#1d3a8f"
      />
      {/* Wing */}
      <path
        d="M104 128c26-16 58-12 78 12 14 17 26 38 48 56-40 10-84 4-108-22-14-15-20-30-18-46Z"
        fill="#15275f"
      />
      <path
        d="M116 134c22-10 44-6 60 12 11 13 20 28 36 42-30 4-62-2-80-20-11-11-16-22-16-34Z"
        fill="#1d3a8f"
      />
      <path
        d="M130 141c15-5 29-1 40 11 8 9 14 19 24 28-20 1-40-4-51-15-8-8-12-16-13-24Z"
        fill="#cdeef1"
      />
      {/* Beak and eye */}
      <path d="M62 78 20 94c14 8 30 8 44 4Z" fill="#14193a" />
      <circle cx="86" cy="80" r="9" fill="#ffffff" />
      <circle cx="84" cy="80" r="5" fill="#14193a" />
      {/* Token */}
      {hasToken && (
        <g transform="rotate(-8 34 112)">
          <path
            d="M6 92h56a6 6 0 0 1 6 6v8a7 7 0 0 0 0 14v8a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6v-8a7 7 0 0 0 0-14v-8a6 6 0 0 1 6-6Z"
            fill="#ffffff"
          />
          <path
            d="M14 106h22M14 120h32"
            stroke="#1d3a8f"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      )}
    </svg>
  )
}
