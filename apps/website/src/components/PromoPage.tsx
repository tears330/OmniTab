import React, { useState } from 'react'
import CommandsDemo from './promo/CommandsDemo'
import HeroScreenshot from './promo/HeroScreenshot'
import IntegrationDemo from './promo/IntegrationDemo'
import MarqueePromoTile from './promo/MarqueePromoTile'
import SearchDemo from './promo/SearchDemo'
import { ScreenshotWrapper } from './promo/shared'
import { SCREENSHOT_SIZES } from './promo/shared/constants'
import SizeToggle from './promo/shared/SizeToggle'
import SmallPromoTile from './promo/SmallPromoTile'
import SmartGroupDemo from './promo/SmartGroupDemo'

const PromoPage: React.FC = () => {
  const [previewMode, setPreviewMode] = useState<string>('full')

  const currentSize = SCREENSHOT_SIZES.find(s => s.key === previewMode) || SCREENSHOT_SIZES[0]

  const renderScreenshot = (Component: React.ComponentType, title: string) => {
    const isWebstore = previewMode === 'webstore'
    return (
      <ScreenshotWrapper
        width={currentSize.width}
        height={currentSize.height}
        scale={isWebstore ? currentSize.scale : 1}
        title={title}
        showTitle={isWebstore}
        bordered={isWebstore}
      >
        <Component />
      </ScreenshotWrapper>
    )
  }

  return (
    <div className="min-h-screen bg-slate-950 py-12">
      <div className="max-w-none mx-auto space-y-16">
        {/* Preview Toggle */}
        <div className="flex justify-center mb-8">
          <SizeToggle
            sizes={SCREENSHOT_SIZES}
            currentSize={previewMode}
            onSizeChange={setPreviewMode}
          />
        </div>

        {/* Screenshots */}
        <div className="flex justify-center">
          {renderScreenshot(HeroScreenshot, 'Hero Screenshot')}
        </div>

        <div className="flex justify-center">
          {renderScreenshot(SearchDemo, 'Search Demo')}
        </div>

        <div className="flex justify-center">
          {renderScreenshot(CommandsDemo, 'Commands Demo')}
        </div>

        <div className="flex justify-center">
          {renderScreenshot(SmartGroupDemo, 'Smart Group Demo')}
        </div>

        <div className="flex justify-center">
          {renderScreenshot(IntegrationDemo, 'Integration Demo')}
        </div>

        {/* Small Promo Tile (440x280) */}
        <div className="flex justify-center">
          <SmallPromoTile />
        </div>

        {/* Marquee Promo Tile (1400x560) */}
        <div className="flex justify-center">
          <MarqueePromoTile />
        </div>
      </div>
    </div>
  )
}

export default PromoPage
