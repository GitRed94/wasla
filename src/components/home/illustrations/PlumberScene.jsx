import { PlumberFigure } from './figures'

export default function PlumberScene({ className = '' }) {
  return (
    <svg data-testid="scene-plombier" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false" className={className}>
      <rect width="400" height="300" className="fill-primary" opacity=".1" />
      <rect y="238" width="400" height="62" className="fill-primary" opacity=".2" />
      <rect y="234" width="400" height="6" className="fill-primary" opacity=".3" />
      <rect x="40" y="34" width="86" height="104" rx="10" className="fill-surface" />
      <path d="M83 34V138M40 86H126" className="stroke-primary" strokeOpacity=".15" strokeWidth="5" />
      <rect x="40" y="34" width="86" height="104" rx="10" className="fill-none stroke-primary" strokeOpacity=".3" strokeWidth="6" />
      <path d="M52 118L72 60" className="stroke-surface" strokeWidth="8" strokeLinecap="round" opacity=".7" />
      <rect x="200" y="100" width="130" height="12" rx="6" className="fill-primary" opacity=".55" />
      <path d="M214 112V132M316 112V132" className="stroke-primary" strokeOpacity=".55" strokeWidth="6" />
      <ellipse cx="265" cy="140" rx="46" ry="8" className="fill-primary" opacity=".25" />
      <rect x="196" y="164" width="150" height="14" rx="6" className="fill-surface" />
      <rect x="196" y="176" width="150" height="62" rx="6" className="fill-surface" />
      <rect x="196" y="176" width="150" height="62" rx="6" className="fill-none stroke-primary" strokeOpacity=".3" strokeWidth="3" />
      <path d="M240 176V238" className="stroke-primary" strokeOpacity=".3" strokeWidth="3" />
      <path d="M270 180V206H300V222" className="fill-none stroke-primary" strokeOpacity=".7" strokeWidth="10" strokeLinejoin="round" />
      <path d="M300 222V232" className="stroke-accent" strokeWidth="3" strokeDasharray="1 8" strokeLinecap="round" />
      <path d="M293 236a5 7 0 0 0 14 0C307 230 300 226 300 226S293 230 293 236Z" className="fill-primary" opacity=".8" />
      <rect x="228" y="140" width="12" height="20" className="fill-primary" opacity=".25" />
      <PlumberFigure transform="translate(150 236) scale(1.55)" />
    </svg>
  )
}
