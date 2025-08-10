import React from 'react'
import Logo from './Logo'

const Footer: React.FC = () => {
  return (
    <footer className="relative py-8 sm:py-12 px-4 sm:px-6 overflow-hidden">
      {/* Subtle top border with gradient */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

      <div className="container mx-auto max-w-7xl">
        <div className="flex flex-col items-center justify-center text-center gap-6 sm:gap-8 sm:flex-row sm:justify-between sm:text-left">
          {/* Mobile-optimized brand and copyright */}
          <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4">
            <div className="flex items-center gap-3 group">
              <Logo
                size={28}
                className="sm:w-8 sm:h-8 opacity-60 group-hover:opacity-100 transition-opacity duration-300"
              />
              <span className="text-white/40 font-medium text-sm sm:text-base">OmniTab Labs</span>
            </div>
            <div className="hidden sm:block w-px h-4 bg-white/10"></div>
            <p className="text-white/30 text-xs sm:text-sm">
              © 2025 All rights reserved
            </p>
          </div>

          {/* Mobile-optimized links */}
          <nav className="flex items-center gap-6">
            <a
              href="/changelog"
              className="text-white/40 hover:text-white/80 text-sm font-medium transition-all duration-200 hover:translate-y-[-2px] min-h-[44px] flex items-center px-3 sm:px-0"
            >
              Changelog
            </a>
            <a
              href="/privacy"
              className="text-white/40 hover:text-white/80 text-sm font-medium transition-all duration-200 hover:translate-y-[-2px] min-h-[44px] flex items-center px-3 sm:px-0"
            >
              Privacy
            </a>
          </nav>
        </div>

        {/* Mobile-optimized bottom decoration */}
        <div className="mt-8 sm:mt-12 text-center">
          <p className="text-white/20 text-xs">
            Made with
            {' '}
            <span className="text-red-400">♥</span>
            {' '}
            for productivity enthusiasts
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
