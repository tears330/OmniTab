import type { SizeConfig } from './constants'
import React from 'react'

export type { SizeConfig }

interface SizeToggleProps {
  sizes: SizeConfig[]
  currentSize: string
  onSizeChange: (size: string) => void
  className?: string
}

const SizeToggle: React.FC<SizeToggleProps> = ({
  sizes,
  currentSize,
  onSizeChange,
  className = '',
}) => {
  return (
    <div className={`flex gap-3 ${className}`}>
      {sizes.map(size => (
        <button
          key={size.key}
          type="button"
          onClick={() => onSizeChange(size.key)}
          className={`px-4 py-2 border rounded-lg font-medium transition-all duration-200 ${
            currentSize === size.key
              ? 'bg-white/20 border-white/30 text-white'
              : 'bg-white/5 border-white/10 text-white/60 hover:bg-white/10'
          }`}
        >
          {size.label}
        </button>
      ))}
    </div>
  )
}

export default SizeToggle
