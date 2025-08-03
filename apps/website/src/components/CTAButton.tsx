import { faChrome } from '@fortawesome/free-brands-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import React from 'react'
import { externalUrls } from '../config/site'

export type CTAVariant = 'primary' | 'secondary' | 'hero' | 'final'

interface CTAButtonProps {
  variant?: CTAVariant
  href?: string
  className?: string
  children?: React.ReactNode
  text?: string
  showIcon?: boolean
  target?: '_blank' | '_self'
  rel?: string
}

const CTAButton: React.FC<CTAButtonProps> = ({
  variant = 'primary',
  href = externalUrls.chromeStore,
  className = '',
  children,
  text = 'Add to Chrome',
  showIcon = true,
  target = '_blank',
  rel = 'noopener noreferrer',
}) => {
  const variantClasses = {
    primary: 'relative inline-flex items-center bg-white text-gray-900 px-4 sm:px-6 py-3 sm:py-2.5 rounded-xl font-bold text-sm hover:bg-white/90 transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 min-h-[44px] touch-manipulation',
    secondary: 'relative inline-flex items-center bg-white/10 text-white border border-white/20 px-4 sm:px-6 py-3 sm:py-2.5 rounded-xl font-bold text-sm hover:bg-white/20 transition-all duration-200 backdrop-blur-sm min-h-[44px] touch-manipulation',
    hero: 'hover:shadow-3xl relative inline-flex transform items-center rounded-xl bg-white px-6 sm:px-8 py-4 text-lg font-bold text-gray-900 shadow-2xl transition-all duration-200 hover:-translate-y-1 hover:bg-white/90 min-h-[48px] touch-manipulation',
    final: 'relative inline-flex items-center gap-3 bg-white text-gray-900 px-8 sm:px-10 py-4 sm:py-5 rounded-xl font-bold text-lg sm:text-xl hover:bg-white/90 transition-all duration-200 shadow-2xl hover:shadow-3xl transform hover:scale-105 min-h-[56px] touch-manipulation'
  }

  const wrapperClasses = {
    primary: 'relative inline-block',
    secondary: 'relative inline-block',
    hero: 'relative inline-block',
    final: 'relative inline-block'
  }

  const glowClasses = {
    primary: 'absolute inset-0 bg-white rounded-xl blur-lg opacity-10',
    secondary: '',
    hero: 'absolute inset-0 rounded-xl bg-white opacity-20 blur-xl',
    final: 'absolute inset-0 bg-white rounded-xl blur-2xl opacity-30'
  }

  const iconSizes = {
    primary: 'h-3.5 w-3.5',
    secondary: 'h-3.5 w-3.5',
    hero: 'h-4 w-4',
    final: 'h-5 w-5'
  }

  const iconMargins = {
    primary: 'mr-1.5',
    secondary: 'mr-1.5',
    hero: 'mr-2',
    final: 'mr-2'
  }

  return (
    <div className={`${wrapperClasses[variant]} ${className}`}>
      {glowClasses[variant] && (
        <div className={glowClasses[variant]}></div>
      )}
      <a
        href={href}
        target={target}
        rel={rel}
        className={variantClasses[variant]}
      >
        {showIcon && (
          <FontAwesomeIcon 
            icon={faChrome} 
            className={`${iconSizes[variant]} ${iconMargins[variant]}`} 
          />
        )}
        {children || text}
      </a>
    </div>
  )
}

export default CTAButton