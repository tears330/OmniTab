import React from 'react'

interface HeroTextProps {
  title: string
  subtitle?: string
  gradient?: boolean
  className?: string
  titleClassName?: string
  subtitleClassName?: string
}

const HeroText: React.FC<HeroTextProps> = ({
  title,
  subtitle,
  gradient = false,
  className = '',
  titleClassName = '',
  subtitleClassName = '',
}) => {
  return (
    <div className={`text-center max-w-4xl mb-20 ${className}`}>
      <h2
        className={`text-7xl font-black leading-[0.9] tracking-[-0.02em] text-white ${
          gradient ? 'mb-4' : ''
        } ${titleClassName}`}
      >
        {title}
      </h2>
      {subtitle && (
        <p
          className={`text-5xl text-white/85 font-light max-w-2xl mx-auto leading-relaxed mb-6 ${subtitleClassName}`}
        >
          {subtitle}
        </p>
      )}
    </div>
  )
}

export default HeroText
