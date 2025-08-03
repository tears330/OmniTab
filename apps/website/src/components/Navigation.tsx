import React, { useEffect, useState } from 'react'
import CTAButton from './CTAButton'
import Logo from './Logo'

const Navigation: React.FC = () => {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-gradient-to-b from-black/95 via-black/70 to-transparent backdrop-blur-xl shadow-2xl'
          : 'bg-transparent'
      }`}
    >
      <div className="container mx-auto max-w-7xl px-6 py-5 flex items-center justify-between">
        {/* Clean logo section */}
        <div className="flex items-center space-x-3 group cursor-pointer animate-slideInLeft">
          <Logo
            size={36}
            className="transition-transform duration-200 group-hover:scale-105"
          />
          <span className="text-white font-bold text-xl tracking-tight">OmniTab</span>
        </div>

        {/* Consistent CTA button */}
        <CTAButton 
          variant="primary" 
          className="animate-fadeInDown"
        />
      </div>
    </nav>
  )
}

export default Navigation
