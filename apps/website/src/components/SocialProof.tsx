import React from 'react'

const SocialProof: React.FC = () => {
  return (
    <section className="py-24 px-6 relative">
      {/* Subtle divider line */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-px h-20 bg-gradient-to-b from-transparent via-white/20 to-transparent"></div>

      <div className="container mx-auto max-w-5xl text-center">
        <div className="inline-flex items-center gap-2 text-sm text-white/50 mb-6">
          <span className="w-8 h-px bg-gradient-to-r from-transparent to-white/30"></span>
          <span className="uppercase tracking-widest font-medium">Built for Professionals</span>
          <span className="w-8 h-px bg-gradient-to-l from-transparent to-white/30"></span>
        </div>

        <p className="text-3xl md:text-4xl text-transparent bg-clip-text bg-gradient-to-r from-white/90 to-white/60 font-light leading-relaxed">
          Designed for developers, researchers, and power users
          <br />
          <span className="font-semibold text-white">who demand speed.</span>
        </p>

        {/* Key features */}
        <div className="flex items-center justify-center gap-12 mt-10 text-white/40">
          <div className="text-center">
            <div className="text-3xl font-bold text-white/80">100%</div>
            <div className="text-sm">Privacy Focused</div>
          </div>
          <div className="w-px h-12 bg-white/20"></div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white/80">50ms</div>
            <div className="text-sm">Lightning Fast</div>
          </div>
          <div className="w-px h-12 bg-white/20"></div>
          <div className="text-center">
            <div className="text-3xl font-bold text-white/80">0</div>
            <div className="text-sm">Data Collected</div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default SocialProof
