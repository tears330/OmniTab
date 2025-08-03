import React from 'react'

interface LogoProps {
  size?: number
  className?: string
}

const Logo: React.FC<LogoProps> = ({ size = 36, className = '' }) => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 512 512"
      fill="none"
      className={className}
    >
      <rect width="512" height="512" x="0" y="0" rx="128" fill="url(#logo-gradient)" stroke="#FFFFFF" strokeWidth="0" />
      <defs>
        <linearGradient id="logo-gradient" gradientUnits="userSpaceOnUse" gradientTransform="rotate(45)" style={{ transformOrigin: 'center center' }}>
          <stop stopColor="#FF7DB4" />
          <stop offset="1" stopColor="#654EA3" />
        </linearGradient>
      </defs>
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 16 16" width="352" height="352" x="80" y="80" style={{ color: 'rgb(255, 255, 255)' }}>
        <path stroke="currentColor" strokeWidth="1.286" d="M6 10v2.175a2.175 2.175 0 0 1-4.35 0c0-1.201.974-2.175 2.175-2.175H6Zm0 0V6m0 4h4M6 6V3.825a2.175 2.175 0 1 0-4.35 0C1.65 5.026 2.624 6 3.825 6H6Zm0 0h4m0 0V3.825a2.175 2.175 0 0 1 4.35 0A2.175 2.175 0 0 1 12.175 6H10Zm0 0v4m0 0h2.175a2.175 2.175 0 0 1 0 4.35A2.175 2.175 0 0 1 10 12.175V10Z" />
      </svg>
    </svg>
  )
}

export default Logo
