import React from 'react'

// Import Brand component
import Brand from './Brand'

interface ContainerProps {
  children: React.ReactNode
  width?: number
  height?: number
  className?: string
  showBrand?: boolean
  brandPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  backgroundEffects?: boolean
}

const Container: React.FC<ContainerProps> = ({
  children,
  width = 1280,
  height = 800,
  className = '',
  showBrand = true,
  brandPosition = 'top-left',
  backgroundEffects = true,
}) => {
  const positionClasses = {
    'top-left': 'top-10 left-10',
    'top-right': 'top-10 right-10',
    'bottom-left': 'bottom-10 left-10',
    'bottom-right': 'bottom-10 right-10',
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950 ${className}`}
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      {/* Background Effects */}
      {backgroundEffects && (
        <>
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-black/30" />
          <div className="absolute -left-48 top-1/4 h-96 w-96 rounded-full bg-purple-800 opacity-15 mix-blend-multiply blur-3xl" />
          <div className="absolute -right-48 top-1/3 h-96 w-96 rounded-full bg-indigo-800 opacity-15 mix-blend-multiply blur-3xl" />
          <div className="absolute -bottom-48 left-1/2 h-96 w-96 rounded-full bg-pink-800 opacity-15 mix-blend-multiply blur-3xl" />
        </>
      )}

      {/* Brand Logo */}
      {showBrand && (
        <div className={`absolute ${positionClasses[brandPosition]} z-30`}>
          <Brand size="small" />
        </div>
      )}

      {/* Content */}
      {children}
    </div>
  )
}

export default Container
