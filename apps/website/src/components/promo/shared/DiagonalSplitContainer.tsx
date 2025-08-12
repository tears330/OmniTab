import React from 'react'
import Brand from './Brand'

interface DiagonalSplitContainerProps {
  children: React.ReactNode
  width?: number
  height?: number
  className?: string
}

const DiagonalSplitContainer: React.FC<DiagonalSplitContainerProps> = ({
  children,
  width = 1280,
  height = 800,
  className = '',
}) => {
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      {/* Diagonal Split Background - Top-right black, bottom-left white */}
      <div className="absolute inset-0">
        {/* Dark Side (top-right) */}
        <div className="absolute inset-0 bg-gray-900" />

        {/* Light Side (bottom-left) - diagonal overlay */}
        <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
          <defs>
            <linearGradient id="diagonalGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="49.5%" stopColor="#ffffff" stopOpacity="0" />
              <stop offset="50.5%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="51%" stopColor="#ffffff" stopOpacity="1" />
            </linearGradient>
          </defs>
          <rect width="100%" height="100%" fill="url(#diagonalGradient)" />
        </svg>

        {/* Refined diagonal line */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(45deg, transparent 49.8%, rgba(99, 102, 241, 0.5) 49.8%, rgba(99, 102, 241, 0.5) 50.2%, transparent 50.2%)',
          }}
        />
      </div>

      {/* Text Protection Gradient - sits behind text but above background */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.7) 0%, rgba(0, 0, 0, 0) 50%)',
        }}
      />

      {/* Brand Logo */}
      <div className="absolute top-10 left-10 z-30">
        <Brand size="small" />
      </div>

      {/* Content */}
      {children}
    </div>
  )
}

export default DiagonalSplitContainer
