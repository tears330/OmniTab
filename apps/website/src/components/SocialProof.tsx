import React from 'react'

const SocialProof: React.FC = () => {
  return (
    <section className="py-16 sm:py-20 lg:py-24 px-4 sm:px-6 relative">
      {/* Mobile-optimized subtle divider line */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-12 sm:h-16 lg:h-20 bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>

      <div className="container mx-auto max-w-5xl text-center">
        {/* Mobile-optimized header */}
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-white/50 mb-6 sm:mb-8">
          <span className="w-6 sm:w-8 h-px bg-gradient-to-r from-transparent to-white/30"></span>
          <span className="uppercase tracking-widest font-medium px-1">Built for Professionals</span>
          <span className="w-6 sm:w-8 h-px bg-gradient-to-l from-transparent to-white/30"></span>
        </div>

        {/* Mobile-optimized typography */}
        <p className="text-2xl sm:text-3xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-white/90 to-white/60 font-light leading-relaxed px-2 sm:px-0">
          Designed for developers, researchers, and power users
          <br className="hidden sm:block" />
          <span className="sm:hidden"> </span>
          <span className="font-semibold text-white">who demand speed.</span>
        </p>

        {/* Mobile-optimized key features */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-8 lg:gap-12 mt-8 sm:mt-10 text-white/40">
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-white/80">100%</div>
            <div className="text-sm">Privacy Focused</div>
          </div>
          <div className="hidden sm:block w-px h-12 bg-white/20"></div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-white/80">50ms</div>
            <div className="text-sm">Lightning Fast</div>
          </div>
          <div className="hidden sm:block w-px h-12 bg-white/20"></div>
          <div className="text-center">
            <div className="text-2xl sm:text-3xl font-bold text-white/80">0</div>
            <div className="text-sm">Data Collected</div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default SocialProof
