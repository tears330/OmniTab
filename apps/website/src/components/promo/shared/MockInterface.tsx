import React from 'react'

interface MockInterfaceProps {
  children: React.ReactNode
  scale?: number
  perspective?: number
  rotateX?: number
  rotateY?: number
  rotateZ?: number
  glowColor?: 'indigo' | 'purple' | 'emerald' | 'pink'
  className?: string
  wrapperClassName?: string
}

const MockInterface: React.FC<MockInterfaceProps> = ({
  children,
  scale = 1.3,
  perspective = 1200,
  rotateX = -8,
  rotateY = 15,
  rotateZ = -3,
  glowColor = 'indigo',
  className = '',
  wrapperClassName = '',
}) => {
  const glowColors = {
    indigo: {
      primary: 'from-indigo-600/25 via-indigo-500/15',
      secondary: 'from-purple-600/20 via-transparent to-pink-600/10',
    },
    purple: {
      primary: 'from-purple-600/25 via-purple-500/15',
      secondary: 'from-pink-600/20 via-transparent to-indigo-600/10',
    },
    emerald: {
      primary: 'from-emerald-600/25 via-teal-500/15',
      secondary: 'from-green-600/20 via-transparent to-blue-600/10',
    },
    pink: {
      primary: 'from-pink-600/25 via-rose-500/15',
      secondary: 'from-purple-600/20 via-transparent to-indigo-600/10',
    },
  }

  const colors = glowColors[glowColor]

  return (
    <div className={`relative transform mt-4 mb-[-20px] translate-x-2 -translate-y-4 ${wrapperClassName}`}>
      {/* Interface Effects */}
      <div
        className={`relative ${className}`}
        style={{
          transform: `perspective(${perspective}px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`,
        }}
      >
        {/* Primary glow effect */}
        <div
          className={`absolute -inset-10 bg-gradient-to-t ${colors.primary} to-transparent rounded-3xl blur-3xl`}
        />

        {/* Secondary glow for depth */}
        <div
          className={`absolute -inset-8 bg-gradient-to-br ${colors.secondary} rounded-3xl blur-2xl`}
        />

        {/* Soft shadow for depth */}
        <div
          className="absolute inset-0 bg-black/25 rounded-xl translate-y-3 blur-xl"
          style={{ transform: 'translateZ(-10px)' }}
        />

        {/* The actual interface with 3D effect */}
        <div className="relative" style={{ transformStyle: 'preserve-3d' }}>
          {children}
        </div>
      </div>
    </div>
  )
}

export default MockInterface
