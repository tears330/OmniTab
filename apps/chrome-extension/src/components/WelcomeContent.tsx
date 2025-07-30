interface WelcomeContentProps {
  query: string
  showCTA?: boolean
}

function WelcomeContent({ query, showCTA = true }: WelcomeContentProps) {
  return (
    <div className="opacity-100 transition-all duration-700 ease-out">
      {/* Premium mesh gradient background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -inset-[100%] opacity-30">
          <div className="absolute left-[10%] top-[10%] h-96 w-96 rounded-full bg-gradient-to-br from-blue-400 via-purple-400 to-pink-400 blur-3xl dark:from-blue-600/30 dark:via-purple-600/30 dark:to-pink-600/30" />
          <div className="absolute bottom-[10%] right-[10%] h-96 w-96 rounded-full bg-gradient-to-tl from-cyan-400 via-teal-400 to-green-400 blur-3xl dark:from-cyan-600/30 dark:via-teal-600/30 dark:to-green-600/30" />
        </div>
      </div>

      <div className="relative px-8 py-12">
        {/* Logo and brand */}
        <div className="mb-12 animate-[fadeIn_0.6s_ease-out_forwards] text-center">
          <h1 className="text-3xl font-light tracking-tight text-gray-900 dark:text-white">
            Welcome to
            {' '}
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text font-semibold text-transparent dark:from-blue-400 dark:to-purple-400">
              OmniTab
            </span>
          </h1>
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
            Your intelligent command center for Chrome
          </p>
        </div>

        {/* Feature highlights with premium cards */}
        <div className="mx-auto mb-12 grid max-w-2xl grid-cols-3 gap-4">
          <div className="group relative animate-[fadeIn_0.8s_ease-out_0.2s_forwards] opacity-0">
            <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-blue-500/10 to-purple-500/10 blur-xl transition-all duration-300 group-hover:blur-2xl" />
            <div className="relative rounded-lg border border-gray-200/50 bg-white/50 p-6 text-center backdrop-blur-sm dark:border-gray-700/50 dark:bg-gray-800/50">
              <div className="mb-2 text-2xl">🔍</div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Smart Search
              </h3>
              <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                Instant results
              </p>
            </div>
          </div>

          <div className="group relative animate-[fadeIn_0.8s_ease-out_0.3s_forwards] opacity-0">
            <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-purple-500/10 to-pink-500/10 blur-xl transition-all duration-300 group-hover:blur-2xl" />
            <div className="relative rounded-lg border border-gray-200/50 bg-white/50 p-6 text-center backdrop-blur-sm dark:border-gray-700/50 dark:bg-gray-800/50">
              <div className="mb-2 text-2xl">⚡</div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Lightning Fast
              </h3>
              <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                Keyboard first
              </p>
            </div>
          </div>

          <div className="group relative animate-[fadeIn_0.8s_ease-out_0.4s_forwards] opacity-0">
            <div className="absolute inset-0 rounded-lg bg-gradient-to-br from-pink-500/10 to-orange-500/10 blur-xl transition-all duration-300 group-hover:blur-2xl" />
            <div className="relative rounded-lg border border-gray-200/50 bg-white/50 p-6 text-center backdrop-blur-sm dark:border-gray-700/50 dark:bg-gray-800/50">
              <div className="mb-2 text-2xl">🎯</div>
              <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                Precise Control
              </h3>
              <p className="mt-1 text-xs text-gray-600 dark:text-gray-400">
                Power commands
              </p>
            </div>
          </div>
        </div>

        {/* Elegant CTA */}
        {showCTA && (
          <div
            className={`text-center transition-opacity duration-500 ${query.length > 0 ? 'opacity-0' : 'animate-[fadeIn_0.8s_ease-out_0.6s_forwards] opacity-0'}`}
            style={{ animationFillMode: 'forwards' }}
          >
            <div className="inline-flex items-center gap-3 rounded-full border border-gray-200 bg-gradient-to-r from-gray-100 to-gray-50 px-6 py-3 dark:border-gray-700 dark:from-gray-800 dark:to-gray-900">
              <span className="text-sm text-gray-600 dark:text-gray-400">
                Press
              </span>
              <kbd className="rounded border border-gray-300 bg-white px-3 py-1 text-xs font-medium text-gray-700 shadow-sm dark:border-gray-600 dark:bg-gray-800 dark:text-gray-300">
                Enter
              </kbd>
              <span className="text-sm text-gray-600 dark:text-gray-400">
                to begin
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default WelcomeContent
