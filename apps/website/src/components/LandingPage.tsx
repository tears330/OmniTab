import React from 'react'

import AnimatedBackground from './AnimatedBackground'
import FeatureShowcase from './FeatureShowcase'
import FinalCTA from './FinalCTA'
import Footer from './Footer'
import HeroSection from './HeroSection'
import Navigation from './Navigation'
import SocialProof from './SocialProof'

const LandingPage: React.FC = () => {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <AnimatedBackground />

      <Navigation />
      <HeroSection />
      <SocialProof />
      <FeatureShowcase />
      <FinalCTA />
      <Footer />
    </div>
  )
}

export default LandingPage
