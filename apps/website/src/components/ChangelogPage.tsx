import React from 'react'

import AnimatedBackground from './AnimatedBackground'
import { Changelog } from './Changelog'
import Footer from './Footer'
import Navigation from './Navigation'

const ChangelogPage: React.FC = () => {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <AnimatedBackground />

      <Navigation />

      {/* Hero Section */}
      <section className="relative pt-28 pb-8 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="text-center animate-fadeInUp">
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-4 leading-tight">
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                Changelog
              </span>
            </h1>
            <p className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto">
              Track the evolution of OmniTab with every update
            </p>
          </div>
        </div>
      </section>

      {/* Changelog Content */}
      <section className="relative pb-24 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="bg-white/5 backdrop-blur-xl rounded-3xl p-8 md:p-12 border border-white/10 shadow-2xl animate-fadeInUp animation-delay-200">
            <Changelog />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}

export default ChangelogPage
