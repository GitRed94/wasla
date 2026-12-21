import { PainterFigure, PlumberFigure, ElectricianFigure } from './figures'

const AMBER = '#E3A93B'

export default function RepairScene({ className = '' }) {
  return (
    <svg data-testid="scene-repair" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" className={className}>
      <rect width="400" height="300" className="fill-accent" opacity=".1" />
      <rect y="236" width="400" height="64" className="fill-accent" opacity=".2" />
      <rect y="232" width="400" height="6" className="fill-accent" opacity=".32" />
      {/* freshly painted wall */}
      <rect x="22" y="40" width="108" height="170" rx="8" className="fill-primary" opacity=".14" />
      <path d="M34 54V190" className="stroke-surface" strokeOpacity=".7" strokeWidth="9" strokeLinecap="round" />
      {/* window */}
      <rect x="146" y="30" width="82" height="86" rx="8" className="fill-primary" opacity=".12" />
      <path d="M187 30V116M146 73H228" className="stroke-surface" strokeWidth="5" />
      <rect x="146" y="30" width="82" height="86" rx="8" className="fill-none stroke-surface" strokeWidth="6" />
      {/* vanity and basin */}
      <rect x="196" y="150" width="104" height="9" rx="4.5" className="fill-surface" />
      <rect x="198" y="158" width="100" height="74" rx="5" className="fill-primary" opacity=".25" />
      <path d="M248 158V232" className="stroke-surface" strokeWidth="3" />
      <rect x="228" y="136" width="40" height="14" rx="6" className="fill-surface" />
      <path d="M248 126V136M248 126H258" className="fill-none stroke-primary" strokeOpacity=".6" strokeWidth="5" strokeLinecap="round" />
      {/* wall lamp */}
      <circle cx="352" cy="82" r="30" fill={AMBER} opacity=".25" />
      <circle cx="352" cy="82" r="13" className="fill-surface" />
      <rect x="344" y="94" width="16" height="9" rx="3" className="fill-text" />
      {/* plant */}
      <path d="M386 232v-30" className="stroke-ok" strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="380" cy="196" rx="7" ry="14" className="fill-ok" opacity=".75" transform="rotate(-22 380 196)" />
      <ellipse cx="394" cy="200" rx="6" ry="12" className="fill-ok" transform="rotate(20 394 200)" />
      <rect x="376" y="220" width="20" height="16" rx="5" className="fill-accent" />
      <PainterFigure transform="translate(76 234) scale(1.05)" />
      <PlumberFigure transform="translate(172 234) scale(.95)" />
      <ElectricianFigure transform="translate(335 236) scale(1.02)" />
    </svg>
  )
}
