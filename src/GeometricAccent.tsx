import { useId } from 'react'

const tiles = [
  [80, 12, 28],
  [65, 48, 10],
  [81, 48, 16],
  [105, 46, 50],
  [163, 46, 60],
  [57, 70, 16],
  [74, 92, 44],
  [126, 106, 64],
  [37, 111, 25],
  [48, 148, 43],
  [101, 178, 22],
  [133, 179, 45],
  [198, 116, 76],
  [191, 201, 34],
  [45, 47, 14],
  [182, 17, 18],
  [234, 72, 22],
  [21, 166, 20],
  [220, 219, 18],
  [87, 222, 16],
] as const

/** Lightweight decorative brand geometry, shared by the sidebar and header. */
export function GeometricAccent() {
  const id = useId().replaceAll(':', '')
  return (
    <svg
      className="geometric-accent"
      viewBox="0 0 300 280"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-face`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#c5dce5" stopOpacity=".72" />
          <stop offset=".38" stopColor="currentColor" stopOpacity=".88" />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
        <filter
          id={`${id}-shadow`}
          x="-10%"
          y="-10%"
          width="120%"
          height="120%"
          colorInterpolationFilters="sRGB"
        >
          <feDropShadow dx="1.2" dy="2" stdDeviation="1" floodColor="#123a4b" floodOpacity=".2" />
        </filter>
      </defs>
      <g transform="rotate(28 150 140)" filter={`url(#${id}-shadow)`}>
        {tiles.map(([x, y, size], index) => {
          const side = size * 0.62
          const left = x + (size - side) / 2
          const top = y + (size - side) / 2
          const right = left + side
          const bottom = top + side
          const depth = Math.min(2, side * 0.07)
          return (
            <g key={index} opacity={index % 3 === 0 ? 1 : index % 3 === 1 ? 0.72 : 0.88}>
              <path
                d={`M${left} ${bottom}H${right}l${depth} ${depth}H${left + depth}Z`}
                fill="currentColor"
                opacity=".7"
              />
              <path
                d={`M${right} ${top}V${bottom}l${depth} ${depth}V${top + depth}Z`}
                fill="currentColor"
                opacity=".48"
              />
              <rect
                x={left}
                y={top}
                width={side}
                height={side}
                rx=".7"
                fill={`url(#${id}-face)`}
                stroke="currentColor"
                strokeOpacity=".32"
                strokeWidth=".5"
              />
              <path
                d={`M${left} ${bottom - 0.5}V${top}H${right - 0.5}`}
                fill="none"
                stroke="#e1edf2"
                strokeOpacity=".38"
                strokeWidth=".65"
              />
            </g>
          )
        })}
      </g>
    </svg>
  )
}
