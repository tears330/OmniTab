import React, { useState } from 'react'
import Brand from './shared/Brand'
import { PROMO_TILE_SIZES } from './shared/constants'
import SizeToggle from './shared/SizeToggle'

interface SmallPromoTileProps {
  size?: string
}

const SmallPromoTile: React.FC<SmallPromoTileProps> = ({ size = '440x280' }) => {
  const currentSize = PROMO_TILE_SIZES.find(s => s.key === size) || PROMO_TILE_SIZES[0]

  return (
    <div
      className="relative overflow-hidden"
      style={{ width: `${currentSize.width}px`, height: `${currentSize.height}px` }}
    >
      <div
        className="w-[440px] h-[280px] bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 relative overflow-hidden flex flex-col justify-center items-center origin-top-left"
        style={{ transform: `scale(${currentSize.scale})` }}
      >
        {/* Background Effects */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/40" />
        <div className="absolute -left-20 top-10 h-32 w-32 rounded-full bg-purple-800 opacity-20 mix-blend-multiply blur-2xl" />
        <div className="absolute -right-20 bottom-10 h-32 w-32 rounded-full bg-indigo-800 opacity-20 mix-blend-multiply blur-2xl" />

        <div className="relative z-10 text-center px-6">
          {/* Logo and Brand Name */}
          <div className="mb-6">
            <Brand
              size="large"
              className="justify-center gap-4"
              textClassName="text-white font-black text-6xl tracking-tight"
            />
          </div>

          {/* Tagline */}
          <h2 className="text-3xl font-bold leading-tight">
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Find anything, instantly
            </span>
          </h2>
        </div>
      </div>
    </div>
  )
}

// Wrapper component with size toggle
const SmallPromoTileWithToggle: React.FC = () => {
  const [tileSize, setTileSize] = useState<string>('440x280')

  return (
    <div className="flex flex-col items-center space-y-6">
      {/* Size Toggle */}
      <SizeToggle
        sizes={PROMO_TILE_SIZES}
        currentSize={tileSize}
        onSizeChange={setTileSize}
      />

      {/* Tile Preview */}
      <SmallPromoTile size={tileSize} />
    </div>
  )
}

export default SmallPromoTileWithToggle
export { SmallPromoTile }
