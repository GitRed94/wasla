import { ElectricianFigure } from './figures'

const AMBER = '#E3A93B'

export default function ElectricianScene({ className = '' }) {
  return (
    <svg data-testid="scene-electricien" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" className={className}>
      <rect width="400" height="300" className="fill-header" />
      <rect width="400" height="300" fill={AMBER} opacity=".14" />
      <rect y="238" width="400" height="62" fill={AMBER} opacity=".25" />
      <rect y="234" width="400" height="6" fill={AMBER} opacity=".4" />
      <path d="M270 0V50" className="stroke-text" strokeWidth="4" />
      <circle cx="270" cy="66" r="42" fill={AMBER} opacity=".22" />
      <circle cx="270" cy="66" r="22" className="fill-surface" />
      <rect x="258" y="46" width="24" height="10" rx="3" className="fill-text" />
      <path d="M262 62Q266 52 276 54" className="fill-none" stroke={AMBER} strokeWidth="4" strokeLinecap="round" />
      <rect x="318" y="108" width="62" height="86" rx="8" className="fill-primary-dark" />
      <rect x="326" y="116" width="46" height="70" rx="5" className="fill-header" />
      <rect x="334" y="126" width="10" height="22" rx="3" className="fill-accent" />
      <rect x="350" y="126" width="10" height="22" rx="3" className="fill-primary-dark" />
      <rect x="334" y="156" width="26" height="6" rx="3" fill={AMBER} />
      <path d="M350 108V80Q350 60 330 56" className="fill-none stroke-primary-dark" strokeWidth="4" />
      <rect x="40" y="46" width="70" height="84" rx="8" className="fill-surface" opacity=".7" />
      <path d="M52 118L84 64" className="stroke-header" strokeWidth="8" strokeLinecap="round" />
      <ElectricianFigure transform="translate(150 240) scale(1.5)" />
    </svg>
  )
}
