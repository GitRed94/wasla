// Faceless flat figures (feet at the origin), shared by the trade scenes and
// the repair scene. Colours come from the design tokens through Tailwind
// utilities; skin and the hi-vis amber have no token and stay fixed.
const SKIN = '#F1C4A0'
const AMBER = '#E3A93B'
const AMBER_DARK = '#8A5A00'

export function PlumberFigure({ transform }) {
  return (
    <g transform={transform}>
      <ellipse cx="4" cy="2" rx="40" ry="4" className="fill-text" opacity=".1" />
      <path d="M-12 -34L16 -20L-4 -6" className="fill-none stroke-primary-dark" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="-9" cy="-3" rx="11" ry="6" className="fill-text" />
      <path d="M-12 -34L-2 -72" className="stroke-primary" strokeWidth="27" strokeLinecap="round" />
      <path d="M-14 -50L-8 -66" className="stroke-surface" strokeWidth="8" strokeLinecap="round" opacity=".35" />
      <path d="M0 -68L34 -52" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
      <path d="M-2 -69L10 -63" className="stroke-surface" strokeWidth="12" strokeLinecap="round" />
      <circle cx="2" cy="-88" r="12" fill={SKIN} />
      <path d="M-10 -90a12 12 0 0 1 24 0Z" className="fill-accent" />
      <path d="M33 -52L52 -41" className="stroke-text" strokeWidth="5" strokeLinecap="round" />
      <circle cx="54" cy="-40" r="6" className="fill-none stroke-accent" strokeWidth="4" />
    </g>
  )
}

export function PainterFigure({ transform }) {
  return (
    <g transform={transform}>
      <ellipse cx="2" cy="2" rx="26" ry="4" className="fill-text" opacity=".1" />
      <path d="M-7 -50V-8M8 -50V-8" className="stroke-line" strokeWidth="15" strokeLinecap="round" />
      <path d="M-7 -50V-8M8 -50V-8" className="stroke-surface" strokeWidth="12" strokeLinecap="round" />
      <rect x="-19" y="-8" width="16" height="9" rx="4.5" className="fill-text" />
      <rect x="2" y="-8" width="16" height="9" rx="4.5" className="fill-text" />
      <path d="M0 -52V-90" className="stroke-line" strokeWidth="29" strokeLinecap="round" />
      <path d="M0 -52V-90" className="stroke-surface" strokeWidth="26" strokeLinecap="round" />
      <path d="M-8 -66l6 8M6 -76l5 7" className="stroke-accent" strokeWidth="4" strokeLinecap="round" opacity=".7" />
      <path d="M8 -86L34 -102" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
      <path d="M8 -86L20 -93" className="stroke-surface" strokeWidth="12" strokeLinecap="round" />
      <circle cx="0" cy="-106" r="12" fill={SKIN} />
      <path d="M-12 -108a12 12 0 0 1 24 0Z" className="fill-surface" />
      <path d="M-12 -108h24" className="stroke-primary" strokeWidth="3" />
      <rect x="28" y="-122" width="32" height="14" rx="7" className="fill-accent" />
      <path d="M33 -118H52" className="stroke-surface" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
      <path d="M44 -108V-102H36" className="fill-none stroke-text" strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}

export function ElectricianFigure({ transform }) {
  return (
    <g transform={transform}>
      <ellipse cx="0" cy="2" rx="36" ry="4" className="fill-text" opacity=".1" />
      <path d="M-20 0L-10 -122M20 0L10 -122" className="stroke-muted" strokeOpacity=".55" strokeWidth="6" strokeLinecap="round" />
      <path d="M-18 -18H18M-16 -48H16M-13 -78H13M-11 -106H11" className="stroke-muted" strokeWidth="5" strokeLinecap="round" />
      <path d="M-6 -50V-32M6 -50V-32" className="stroke-text" strokeWidth="12" strokeLinecap="round" />
      <rect x="-14" y="-36" width="12" height="7" rx="3.5" className="fill-accent" />
      <rect x="2" y="-36" width="12" height="7" rx="3.5" className="fill-accent" />
      <path d="M0 -66V-98" className="stroke-surface" strokeWidth="26" strokeLinecap="round" />
      <path d="M0 -70V-96" stroke={AMBER} strokeWidth="26" strokeLinecap="round" />
      <path d="M-4 -74V-92M4 -74V-92" className="stroke-surface" strokeWidth="3" strokeLinecap="round" opacity=".7" />
      <path d="M6 -96L22 -126" stroke={SKIN} strokeWidth="8" strokeLinecap="round" />
      <path d="M6 -96L13 -108" stroke={AMBER} strokeWidth="12" strokeLinecap="round" />
      <circle cx="0" cy="-116" r="11" fill={SKIN} />
      <path d="M-12 -118a12 12 0 0 1 24 0Z" fill={AMBER} />
      <rect x="-14" y="-119" width="28" height="4" rx="2" fill={AMBER_DARK} />
    </g>
  )
}
