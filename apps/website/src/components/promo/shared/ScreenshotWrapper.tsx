import React from 'react'

interface ScreenshotWrapperProps {
  children: React.ReactNode
  width?: number
  height?: number
  scale?: number
  title?: string
  showTitle?: boolean
  bordered?: boolean
  className?: string
}

const ScreenshotWrapper: React.FC<ScreenshotWrapperProps> = ({
  children,
  width = 1280,
  height = 800,
  scale = 1,
  title,
  showTitle = false,
  bordered = false,
  className = '',
}) => {
  const wrapper = (
    <div
      className={`${bordered ? 'border-2 border-white/30 rounded-lg' : ''} overflow-hidden shadow-2xl mx-auto ${className}`}
      style={{
        width: scale !== 1 ? `${width * scale}px` : `${width}px`,
        height: scale !== 1 ? `${height * scale}px` : `${height}px`,
      }}
    >
      <div
        className="origin-top-left"
        style={{
          transform: scale !== 1 ? `scale(${scale})` : undefined,
          width: `${width}px`,
          height: `${height}px`,
        }}
      >
        {children}
      </div>
    </div>
  )

  if (showTitle && title) {
    return (
      <div className="text-center space-y-4">
        <h3 className="text-white font-medium text-lg">{title}</h3>
        {wrapper}
      </div>
    )
  }

  return wrapper
}

export default ScreenshotWrapper
