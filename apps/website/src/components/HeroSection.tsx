import React from 'react'
import CTAButton from './CTAButton'

const HeroSection: React.FC = () => {
  return (
    <section className="relative flex min-h-screen items-center justify-center px-4 sm:px-6 pb-16 sm:pb-20 pt-24 sm:pt-32">
      <div className="container mx-auto max-w-7xl">
        <div className="mb-12 sm:mb-16 text-center">
          {/* Mobile-optimized typography */}
          <h1 className="mb-6 sm:mb-8 bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-4xl sm:text-6xl md:text-7xl lg:text-8xl font-black leading-[0.95] sm:leading-[0.9] tracking-tight text-transparent animate-fadeInUp">
            Your intelligent
            <br />
            command center
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              for Chrome.
            </span>
          </h1>

          <p className="mx-auto mb-8 sm:mb-12 max-w-3xl text-lg sm:text-xl md:text-2xl font-light leading-relaxed text-white/60 animate-fadeInUp animation-delay-1000 px-2 sm:px-0">
            Find, manage, and automate your browser with the speed of thought.
            <br className="hidden sm:block" />
            A workflow designed for focus.
          </p>

          <CTAButton 
            variant="hero" 
            className="animate-scaleIn animation-delay-2000"
          />
        </div>

        {/* Mobile-optimized video showcase */}
        <div className="relative mx-auto mt-12 sm:mt-20 max-w-6xl animate-scaleIn animation-delay-4000 px-2 sm:px-0">
          {/* Mobile-friendly shadow effects */}
          <div className="absolute -inset-x-2 sm:-inset-x-3 -top-1 sm:-top-2 bottom-1 sm:bottom-2 rounded-xl sm:rounded-2xl bg-white opacity-15 sm:opacity-20 blur-xl sm:blur-2xl"></div>
          <div className="absolute -inset-x-1 -top-0.5 sm:-top-1 bottom-0.5 sm:bottom-1 rounded-xl sm:rounded-2xl bg-white opacity-10 sm:opacity-15 blur-lg sm:blur-xl"></div>

          {/* Mobile-optimized video */}
          <video
            src="https://res.cloudinary.com/ddvr13bod/video/upload/v1753980173/VeryFast_1080p30_dlst91.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="relative w-full rounded-xl sm:rounded-2xl shadow-[0_-3px_20px_rgba(255,255,255,0.1)] sm:shadow-[0_-5px_30px_rgba(255,255,255,0.12)] transition-shadow duration-300 hover:shadow-[0_-5px_30px_rgba(255,255,255,0.15)] sm:hover:shadow-[0_-5px_40px_rgba(255,255,255,0.18)]"
            style={{ filter: 'contrast(1.02) brightness(1.01)' }}
          >
            Your browser does not support the video tag.
          </video>
        </div>
        
        {/* Mobile-optimized feature indicators */}
        <div className="relative z-10 mt-8 sm:mt-12 flex flex-col sm:flex-row flex-wrap justify-center gap-4 sm:gap-6 text-sm text-white/60 animate-fadeInUp animation-delay-4000 px-4 sm:px-0">
          <div className="flex items-center justify-center gap-2">
            <div className="h-2 w-2 animate-pulse rounded-full bg-indigo-400"></div>
            <span>Lightning Fast Search</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <div className="animation-delay-1000 h-2 w-2 animate-pulse rounded-full bg-purple-400"></div>
            <span>Keyboard Navigation</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <div className="animation-delay-2000 h-2 w-2 animate-pulse rounded-full bg-pink-400"></div>
            <span>Smart Commands</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
