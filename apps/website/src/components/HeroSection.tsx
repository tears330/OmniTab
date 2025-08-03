import React from 'react'
import CTAButton from './CTAButton'

const HeroSection: React.FC = () => {
  return (
    <section className="relative flex min-h-screen items-center justify-center px-6 pb-20 pt-32">
      <div className="container mx-auto max-w-7xl">
        <div className="mb-16 text-center">
          {/* Premium typography with gradient - no redundant logo */}
          <h1 className="mb-8 bg-gradient-to-r from-white via-white to-white/70 bg-clip-text text-6xl font-black leading-[0.9] tracking-tight text-transparent md:text-7xl lg:text-8xl animate-fadeInUp">
            Your intelligent
            <br />
            command center
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              for Chrome.
            </span>
          </h1>

          <p className="mx-auto mb-12 max-w-3xl text-xl font-light leading-relaxed text-white/60 md:text-2xl animate-fadeInUp animation-delay-1000">
            Find, manage, and automate your browser with the speed of thought.
            <br className="hidden md:block" />
            A workflow designed for focus.
          </p>

          <CTAButton 
            variant="hero" 
            className="animate-scaleIn animation-delay-2000"
          />
        </div>

        {/* Premium video showcase */}
        <div className="relative mx-auto mt-20 max-w-6xl animate-scaleIn animation-delay-4000">
          {/* Contained white shadow - limited scope */}
          <div className="absolute -inset-x-3 -top-2 bottom-2 rounded-2xl bg-white opacity-20 blur-2xl"></div>
          <div className="absolute -inset-x-1 -top-1 bottom-1 rounded-2xl bg-white opacity-15 blur-xl"></div>

          {/* Video with subtle shadow effect */}
          <video
            src="https://res.cloudinary.com/ddvr13bod/video/upload/v1753980173/VeryFast_1080p30_dlst91.mp4"
            autoPlay
            muted
            loop
            playsInline
            className="relative w-full rounded-2xl shadow-[0_-5px_30px_rgba(255,255,255,0.12)] transition-shadow duration-300 hover:shadow-[0_-5px_40px_rgba(255,255,255,0.18)]"
            style={{ filter: 'contrast(1.02) brightness(1.01)' }}
          >
            Your browser does not support the video tag.
          </video>
        </div>
        <div className="relative z-10 mt-12 flex flex-wrap justify-center gap-6 text-sm text-white/60 animate-fadeInUp animation-delay-4000">
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 animate-pulse rounded-full bg-indigo-400"></div>
            <span>Lightning Fast Search</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="animation-delay-1000 h-2 w-2 animate-pulse rounded-full bg-purple-400"></div>
            <span>Keyboard Navigation</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="animation-delay-2000 h-2 w-2 animate-pulse rounded-full bg-pink-400"></div>
            <span>Smart Commands</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
