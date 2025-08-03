import React from 'react'
import Logo from './Logo'

const Footer: React.FC = () => {
  return (
    <footer className="relative py-12 px-6 overflow-hidden">
      {/* Subtle top border with gradient */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>
      
      <div className="container mx-auto max-w-7xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          {/* Brand and copyright */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 group">
              <Logo 
                size={32} 
                className="opacity-60 group-hover:opacity-100 transition-opacity duration-300" 
              />
              <span className="text-white/40 font-medium">OmniTab Labs</span>
            </div>
            <div className="w-px h-4 bg-white/10"></div>
            <p className="text-white/30 text-sm">
              © 2025 All rights reserved
            </p>
          </div>
          
          {/* Links */}
          <nav className="flex items-center">
            <a
              href="/privacy"
              className="text-white/40 hover:text-white/80 text-sm font-medium transition-all duration-200 hover:translate-y-[-2px]"
            >
              Privacy
            </a>
          </nav>
        </div>
        
        {/* Bottom decoration */}
        <div className="mt-12 text-center">
          <p className="text-white/20 text-xs">
            Made with <span className="text-red-400">♥</span> for productivity enthusiasts
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer