import React from 'react'

interface AnimatedBackgroundProps {
  className?: string
}

const AnimatedBackground: React.FC<AnimatedBackgroundProps> = ({ 
  className = 'fixed inset-0 -z-10' 
}) => {
  return (
    <div className={className}>
      {/* Base gradient background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-950"></div>
      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/50"></div>
      
      {/* Animated gradient orbs */}
      <div className="animate-blob absolute -left-48 top-1/4 h-96 w-96 rounded-full bg-purple-800 opacity-20 mix-blend-multiply blur-3xl filter"></div>
      <div className="animate-blob animation-delay-2000 absolute -right-48 top-1/3 h-96 w-96 rounded-full bg-indigo-800 opacity-20 mix-blend-multiply blur-3xl filter"></div>
      <div className="animate-blob animation-delay-4000 absolute -bottom-48 left-1/2 h-96 w-96 rounded-full bg-pink-800 opacity-20 mix-blend-multiply blur-3xl filter"></div>
    </div>
  )
}

export default AnimatedBackground