import React from 'react'

const PrivacyPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-white">
      {/* Navigation spacing */}
      <div className="pt-24">
        <div className="container mx-auto max-w-4xl px-6 py-12">
          {/* Header */}
          <div className="mb-16 text-center">
            <h1 className="mb-6 text-5xl font-black text-white md:text-6xl">
              Privacy Policy
            </h1>
            <p className="text-xl text-white/60">
              How OmniTab protects your privacy and data
            </p>
            <div className="mt-4 text-sm text-white/40">
              Last updated: January 16, 2025
            </div>
          </div>

          {/* Content sections */}
          <div className="space-y-12">
            {/* Overview */}
            <section>
              <h2 className="mb-6 text-3xl font-bold text-white">Overview</h2>
              <p className="text-lg leading-relaxed text-white/80">
                OmniTab ("we", "our", or "the extension") is committed to protecting your privacy. 
                This privacy policy explains how OmniTab handles your information when you use our browser extension.
              </p>
            </section>

            {/* Data Collection */}
            <section>
              <h2 className="mb-6 text-3xl font-bold text-white">Data Collection and Usage</h2>
              
              <div className="mb-8">
                <h3 className="mb-4 text-2xl font-semibold text-red-400">What We DON'T Collect</h3>
                <div className="rounded-xl bg-red-500/10 border border-red-500/20 p-6">
                  <p className="mb-4 text-lg text-white/90">OmniTab does <strong>NOT</strong>:</p>
                  <ul className="space-y-2 text-white/80">
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-red-400"></span>
                      Collect any personal information
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-red-400"></span>
                      Track your browsing activity
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-red-400"></span>
                      Store your search queries
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-red-400"></span>
                      Transmit any data to external servers
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-red-400"></span>
                      Use analytics or tracking services
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-red-400"></span>
                      Share data with third parties
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-red-400"></span>
                      Store data outside of your browser
                    </li>
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-2xl font-semibold text-green-400">Local Data Processing Only</h3>
                <div className="rounded-xl bg-green-500/10 border border-green-500/20 p-6">
                  <p className="mb-4 text-lg text-white/90">
                    OmniTab operates entirely within your browser. All data processing happens locally on your device:
                  </p>
                  <ul className="space-y-3 text-white/80">
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-green-400"></span>
                      <div>
                        <strong className="text-white">Tab Information:</strong> We access your open tabs to enable search and switching functionality
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-green-400"></span>
                      <div>
                        <strong className="text-white">Browsing History:</strong> We access your history to allow searching through previously visited pages
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-green-400"></span>
                      <div>
                        <strong className="text-white">Bookmarks:</strong> We access your bookmarks to include them in search results
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-green-400"></span>
                      <div>
                        <strong className="text-white">Favicons:</strong> We display website icons to improve visual recognition of search results
                      </div>
                    </li>
                  </ul>
                  <p className="mt-4 text-lg font-medium text-green-400">
                    All of this data remains on your device and is never transmitted elsewhere.
                  </p>
                </div>
              </div>
            </section>

            {/* Permissions */}
            <section>
              <h2 className="mb-6 text-3xl font-bold text-white">Permissions Explained</h2>
              
              <div className="mb-8">
                <h3 className="mb-4 text-2xl font-semibold text-blue-400">Required Permissions</h3>
                <div className="rounded-xl bg-blue-500/10 border border-blue-500/20 p-6">
                  <ul className="space-y-3 text-white/80">
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-blue-400"></span>
                      <div>
                        <code className="rounded bg-gray-800 px-2 py-1 text-blue-300">tabs</code>: To search, switch, and manage browser tabs
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-blue-400"></span>
                      <div>
                        <code className="rounded bg-gray-800 px-2 py-1 text-blue-300">history</code>: To search your browsing history
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-blue-400"></span>
                      <div>
                        <code className="rounded bg-gray-800 px-2 py-1 text-blue-300">bookmarks</code>: To search your saved bookmarks
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-blue-400"></span>
                      <div>
                        <code className="rounded bg-gray-800 px-2 py-1 text-blue-300">favicon</code>: To display website icons in search results
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-blue-400"></span>
                      <div>
                        <code className="rounded bg-gray-800 px-2 py-1 text-blue-300">tabGroups</code>: For advanced tab organization features
                      </div>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-blue-400"></span>
                      <div>
                        <code className="rounded bg-gray-800 px-2 py-1 text-blue-300">topSites</code>: To show frequently visited sites
                      </div>
                    </li>
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="mb-4 text-2xl font-semibold text-indigo-400">Content Script Access</h3>
                <div className="rounded-xl bg-indigo-500/10 border border-indigo-500/20 p-6">
                  <p className="mb-4 text-lg text-white/90">
                    OmniTab injects a content script to display the search overlay when you press the keyboard shortcut. This script:
                  </p>
                  <ul className="space-y-2 text-white/80">
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-indigo-400"></span>
                      Only activates when you trigger it
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-indigo-400"></span>
                      Does not read or modify webpage content
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-indigo-400"></span>
                      Does not interact with website data
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-1.5 h-2 w-2 rounded-full bg-indigo-400"></span>
                      Only provides the search interface overlay
                    </li>
                  </ul>
                </div>
              </div>
            </section>

            {/* Additional sections */}
            <section>
              <h2 className="mb-6 text-3xl font-bold text-white">Data Storage</h2>
              <div className="rounded-xl bg-gray-500/10 border border-gray-500/20 p-6">
                <p className="mb-4 text-lg text-white/90">OmniTab may use browser's local storage to save:</p>
                <ul className="space-y-2 text-white/80">
                  <li className="flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-gray-400"></span>
                    Your preferences and settings
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-gray-400"></span>
                    Extension configuration
                  </li>
                </ul>
                <p className="mt-4 text-lg font-medium text-gray-300">
                  This data is stored locally in your browser and is never transmitted.
                </p>
              </div>
            </section>

            {/* Contact */}
            <section>
              <h2 className="mb-6 text-3xl font-bold text-white">Contact</h2>
              <div className="rounded-xl bg-cyan-500/10 border border-cyan-500/20 p-6">
                <p className="mb-4 text-lg text-white/90">If you have questions about this privacy policy:</p>
                <ul className="space-y-3 text-white/80">
                  <li className="flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-cyan-400"></span>
                    <a 
                      href="https://github.com/tears330/OmniTab/issues"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-cyan-400 hover:text-cyan-300 transition-colors underline"
                    >
                      Open a GitHub issue
                    </a>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-cyan-400"></span>
                    <a 
                      href="mailto:support@omnitab.app"
                      className="text-cyan-400 hover:text-cyan-300 transition-colors underline"
                    >
                      Email: support@omnitab.app
                    </a>
                  </li>
                </ul>
              </div>
            </section>

            {/* Compliance */}
            <section>
              <h2 className="mb-6 text-3xl font-bold text-white">Compliance</h2>
              <div className="rounded-xl bg-green-500/10 border border-green-500/20 p-6">
                <p className="mb-4 text-lg text-white/90">This extension complies with:</p>
                <ul className="space-y-2 text-white/80">
                  <li className="flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-green-400"></span>
                    Chrome Web Store Developer Program Policies
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-green-400"></span>
                    General Data Protection Regulation (GDPR)
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1.5 h-2 w-2 rounded-full bg-green-400"></span>
                    California Consumer Privacy Act (CCPA)
                  </li>
                </ul>
                <p className="mt-6 text-lg font-medium text-green-400">
                  By using OmniTab, you agree to this privacy policy.
                </p>
              </div>
            </section>
          </div>

          {/* Footer CTA */}
          <div className="mt-16 text-center">
            <div className="rounded-2xl bg-gradient-to-r from-indigo-500/20 to-purple-500/20 border border-indigo-500/30 p-8">
              <h3 className="mb-4 text-2xl font-bold text-white">
                Privacy-First by Design
              </h3>
              <p className="mb-6 text-lg text-white/80 max-w-2xl mx-auto">
                OmniTab was built with privacy as a core principle. Your data stays on your device, always.
              </p>
              <a
                href="/"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-8 py-4 text-lg font-semibold text-black transition-all duration-200 hover:bg-white/90 hover:scale-105"
              >
                ← Back to Home
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PrivacyPage