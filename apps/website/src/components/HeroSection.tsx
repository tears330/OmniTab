import React from 'react'

import CTAButton from './CTAButton'

const HeroSection: React.FC = () => {
  return (
    <section className="relative flex min-h-screen items-center justify-center px-4 pb-8 pt-16 sm:px-6 sm:pb-12 sm:pt-20 md:pb-16 md:pt-24">
      <div className="container mx-auto max-w-7xl">
        <div className="mb-6 text-center sm:mb-8 md:mb-10">
          {/* Optimized typography for MacBook Air */}
          <h1 className="animate-fadeInUp mb-4 bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-4xl font-black leading-[0.95] tracking-tight text-transparent sm:mb-6 sm:text-5xl sm:leading-[0.9] md:text-6xl lg:text-7xl xl:text-8xl">
            Your intelligent
            <br />
            command center
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              for Chrome.
            </span>
          </h1>

          <p className="animate-fadeInUp animation-delay-1000 mx-auto mb-6 max-w-3xl px-2 text-lg font-light leading-relaxed text-white/60 sm:mb-8 sm:px-0 sm:text-xl md:text-2xl">
            Find, manage, and automate your browser with the speed of thought.
            <br className="hidden sm:block" />
            A workflow designed for focus.
          </p>

          <CTAButton
            variant="hero"
            className="animate-scaleIn animation-delay-2000"
          />
        </div>

        {/* Optimized video showcase for MacBook Air */}
        <div className="animate-scaleIn animation-delay-4000 relative mx-auto mt-6 max-w-2xl px-2 sm:mt-8 sm:max-w-2xl sm:px-0 md:max-w-3xl lg:max-w-4xl xl:max-w-5xl">
          {/* Mobile-friendly shadow effects */}
          <div className="absolute -inset-x-2 -top-1 bottom-1 rounded-xl bg-white opacity-15 blur-xl sm:-inset-x-3 sm:-top-2 sm:bottom-2 sm:rounded-2xl sm:opacity-20 sm:blur-2xl"></div>
          <div className="absolute -inset-x-1 -top-0.5 bottom-0.5 rounded-xl bg-white opacity-10 blur-lg sm:-top-1 sm:bottom-1 sm:rounded-2xl sm:opacity-15 sm:blur-xl"></div>

          {/* Mobile-optimized video with placeholder background */}
          <video
            src="https://res.cloudinary.com/ddvr13bod/video/upload/v1753980173/VeryFast_1080p30_dlst91.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="relative w-full rounded-xl bg-gray-800/50 shadow-[0_-3px_20px_rgba(255,255,255,0.1)] transition-shadow duration-300 hover:shadow-[0_-5px_30px_rgba(255,255,255,0.15)] sm:rounded-2xl sm:shadow-[0_-5px_30px_rgba(255,255,255,0.12)] sm:hover:shadow-[0_-5px_40px_rgba(255,255,255,0.18)]"
            style={{
              filter: 'contrast(1.02) brightness(1.01)',
              aspectRatio: '1152/851',
            }}
          >
            Your browser does not support the video tag.
          </video>
        </div>

        {/* Optimized feature indicators for MacBook Air */}
        <div className="animate-fadeInUp animation-delay-4000 relative z-10 mt-6 flex flex-col flex-wrap justify-center gap-3 px-4 text-xs text-white/60 sm:mt-8 sm:flex-row sm:gap-4 sm:px-0 sm:text-sm md:gap-6">
          <div className="flex items-center justify-center gap-2">
            <div className="h-1.5 w-1.5 animate-pulse rounded-full bg-indigo-400 sm:h-2 sm:w-2"></div>
            <span>Lightning Fast Search</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <div className="animation-delay-1000 h-1.5 w-1.5 animate-pulse rounded-full bg-purple-400 sm:h-2 sm:w-2"></div>
            <span>Keyboard Navigation</span>
          </div>
          <div className="flex items-center justify-center gap-2">
            <div className="animation-delay-2000 h-1.5 w-1.5 animate-pulse rounded-full bg-pink-400 sm:h-2 sm:w-2"></div>
            <span>Smart Commands</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
