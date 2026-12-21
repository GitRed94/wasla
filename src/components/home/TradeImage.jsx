import CategoryIcon from '../ui/CategoryIcon'
import { PlumberScene, PainterScene, ElectricianScene } from './illustrations'

// category key -> photo URL. Real photos dropped in here replace the scene or
// 3D icon without any layout change (same 4:3 slot).
export const TRADE_PHOTOS = {}

// category key -> illustrated scene (used when there is no real photo).
export const TRADE_SCENES = {
  plombier: PlumberScene,
  peintre: PainterScene,
  electricien: ElectricianScene,
}

export default function TradeImage({ categoryKey, className = '', photos = TRADE_PHOTOS }) {
  const photo = categoryKey ? photos[categoryKey] : null
  const Scene = categoryKey ? TRADE_SCENES[categoryKey] : null
  let content
  if (photo) {
    content = <img src={photo} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover" />
  } else if (Scene) {
    content = <Scene className="block w-full h-full" />
  } else {
    content = <CategoryIcon categoryKey={categoryKey} size="tile" className="w-32 h-32 object-contain" />
  }
  return (
    <div className={`aspect-[4/3] w-full bg-header flex items-center justify-center overflow-hidden ${className}`}>
      {content}
    </div>
  )
}
