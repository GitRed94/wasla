import CategoryIcon from '../ui/CategoryIcon'

// category key -> photo URL. Real photos dropped in here replace the 3D icon
// without any layout change (same 4:3 slot).
export const TRADE_PHOTOS = {}

export default function TradeImage({ categoryKey, className = '' }) {
  const photo = categoryKey ? TRADE_PHOTOS[categoryKey] : null
  return (
    <div className={`aspect-[4/3] w-full bg-header flex items-center justify-center overflow-hidden ${className}`}>
      {photo ? (
        <img src={photo} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
      ) : (
        <CategoryIcon categoryKey={categoryKey} size="tile" className="w-32 h-32 object-contain" />
      )}
    </div>
  )
}
