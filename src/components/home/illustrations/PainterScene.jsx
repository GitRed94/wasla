import { PainterFigure } from './figures'

export default function PainterScene({ className = '' }) {
  return (
    <svg data-testid="scene-peintre" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" className={className}>
      <rect width="400" height="300" className="fill-accent" opacity=".12" />
      <rect y="238" width="400" height="62" className="fill-accent" opacity=".22" />
      <rect y="234" width="400" height="6" className="fill-accent" opacity=".35" />
      <rect x="214" y="26" width="168" height="186" rx="8" className="fill-accent" opacity=".3" />
      <rect x="214" y="26" width="168" height="186" rx="8" className="fill-none stroke-surface" strokeWidth="4" strokeDasharray="2 11" strokeLinecap="round" />
      <path d="M236 40V198" className="stroke-surface" strokeOpacity=".5" strokeWidth="10" strokeLinecap="round" />
      <path d="M40 120h60M40 150h40" className="stroke-surface" strokeWidth="7" strokeLinecap="round" opacity=".7" />
      <rect x="52" y="190" width="54" height="48" rx="6" className="fill-accent" />
      <rect x="52" y="186" width="54" height="10" rx="5" className="fill-surface" opacity=".8" />
      <rect x="58" y="206" width="42" height="9" rx="3" className="fill-surface" opacity=".4" />
      <path d="M52 196Q79 182 106 196" className="fill-none stroke-text" strokeWidth="3" opacity=".4" />
      <PainterFigure transform="translate(150 240) scale(1.62)" />
    </svg>
  )
}
