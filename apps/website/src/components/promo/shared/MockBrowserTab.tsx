import React from 'react'

interface MockBrowserTabProps {
  children: React.ReactNode
  position: { x: number, y: number }
  rotate?: number
  color?: 'gray' | 'blue' | 'green' | 'red' | 'yellow' | 'purple' | 'pink' | 'teal' | 'orange' | 'cyan' | 'violet' | 'emerald' | 'rose' | 'lime' | 'sky' | 'amber' | 'fuchsia' | 'stone' | 'indigo'
  width?: number
}

const MockBrowserTab: React.FC<MockBrowserTabProps> = ({
  children,
  position,
  rotate = 0,
  color = 'gray',
  width = 40,
}) => {
  // Color mapping for backgrounds, borders, and indicators
  const colorMap = {
    gray: { bg: 'bg-gray-700', border: 'border-gray-600', indicator: 'bg-gray-500' },
    blue: { bg: 'bg-blue-700', border: 'border-blue-600', indicator: 'bg-blue-400' },
    green: { bg: 'bg-green-700', border: 'border-green-600', indicator: 'bg-green-400' },
    red: { bg: 'bg-red-700', border: 'border-red-600', indicator: 'bg-red-400' },
    yellow: { bg: 'bg-yellow-700', border: 'border-yellow-600', indicator: 'bg-yellow-400' },
    purple: { bg: 'bg-purple-700', border: 'border-purple-600', indicator: 'bg-purple-400' },
    pink: { bg: 'bg-pink-700', border: 'border-pink-600', indicator: 'bg-pink-400' },
    teal: { bg: 'bg-teal-700', border: 'border-teal-600', indicator: 'bg-teal-400' },
    orange: { bg: 'bg-orange-700', border: 'border-orange-600', indicator: 'bg-orange-400' },
    cyan: { bg: 'bg-cyan-700', border: 'border-cyan-600', indicator: 'bg-cyan-400' },
    violet: { bg: 'bg-violet-700', border: 'border-violet-600', indicator: 'bg-violet-400' },
    emerald: { bg: 'bg-emerald-700', border: 'border-emerald-600', indicator: 'bg-emerald-400' },
    rose: { bg: 'bg-rose-700', border: 'border-rose-600', indicator: 'bg-rose-400' },
    lime: { bg: 'bg-lime-700', border: 'border-lime-600', indicator: 'bg-lime-400' },
    sky: { bg: 'bg-sky-700', border: 'border-sky-600', indicator: 'bg-sky-400' },
    amber: { bg: 'bg-amber-700', border: 'border-amber-600', indicator: 'bg-amber-400' },
    fuchsia: { bg: 'bg-fuchsia-700', border: 'border-fuchsia-600', indicator: 'bg-fuchsia-400' },
    stone: { bg: 'bg-stone-700', border: 'border-stone-600', indicator: 'bg-stone-400' },
    indigo: { bg: 'bg-indigo-700', border: 'border-indigo-600', indicator: 'bg-indigo-400' },
  }

  const colors = colorMap[color]

  return (
    <div
      className={`absolute h-8 ${colors.bg} rounded-t-lg shadow-lg border-t-2 border-l border-r ${colors.border}`}
      style={{
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: `${width * 4}px`, // Convert to pixels (w-40 = 160px = 40 * 4px)
        transform: `rotate(${rotate}deg)`,
      }}
    >
      <div className="flex items-center gap-1.5 px-2 py-1">
        <div className={`w-3 h-3 rounded-full ${colors.indicator} flex-shrink-0`}></div>
        <div className="text-xs text-white/90 truncate font-normal">{children}</div>
      </div>
    </div>
  )
}

export default MockBrowserTab
