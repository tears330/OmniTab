import { useEffect } from 'react';

import KeyboardShortcut from '@/components/KeyboardShortcut';
import PageHeader from '@/components/PageHeader';
import useShortcut from '@/hooks/useShortcut';
import useTheme from '@/hooks/useTheme';
import { getExtensionIconUrl } from '@/utils/urlUtils';

function OnboardingPage() {
  const { theme } = useTheme();
  const { shortcutKeys, loading } = useShortcut();

  useEffect(() => {
    // Mark onboarding as viewed when component mounts
    chrome.storage.local.set({ onboardingCompleted: true });
  }, []);

  const handleCustomizeShortcut = () => {
    // Navigate to Chrome's keyboard shortcuts page
    chrome.tabs.create({
      url: 'chrome://extensions/shortcuts',
    });
  };

  return (
    <div
      className='min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-gray-900 dark:to-gray-800'
      data-theme={theme}
    >
      <PageHeader
        title='Welcome to OmniTab'
        subtitle='Your keyboard-first tab manager'
        rightContent={
          <button
            type='button'
            onClick={() => window.close()}
            className='btn btn-ghost btn-sm'
          >
            Skip tour
          </button>
        }
      />

      {/* Main Content - Match OmniTab overlay positioning */}
      <div className='pointer-events-none fixed inset-0 flex items-start justify-center px-4 sm:px-6 lg:px-8'>
        {/* OmniTab Placeholder */}
        <div className='pointer-events-auto mt-[10vh] w-full max-w-[95vw] sm:mt-[15vh] sm:max-w-2xl lg:mt-[20vh] lg:max-w-3xl'>
          <div className='relative'>
            {/* Placeholder Box */}
            <div className='overflow-visible rounded-xl bg-white/95 shadow-2xl ring-1 ring-gray-300/50 backdrop-blur-xl dark:bg-gray-900/95 dark:ring-white/10'>
              {/* Shimmer Effect */}
              <div className='absolute inset-0 overflow-hidden rounded-xl'>
                <div
                  className='absolute inset-0 -translate-x-full animate-[shimmer_3s_infinite] bg-gradient-to-r from-transparent via-white/30 to-transparent dark:via-gray-300/20'
                  style={{ width: '200%' }}
                />
              </div>

              <div className='relative space-y-12 p-16 text-center'>
                {/* Icon */}
                <div className='relative'>
                  <div className='absolute inset-0 scale-150 animate-pulse rounded-full bg-blue-500/20 blur-2xl' />
                  <div className='relative'>
                    <img
                      src={getExtensionIconUrl('icon128.png')}
                      alt='OmniTab Icon'
                      className='mx-auto h-20 w-20 animate-bounce drop-shadow-xl'
                    />
                  </div>
                </div>

                <div className='space-y-4'>
                  <h2 className='bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-4xl font-bold text-transparent dark:from-blue-400 dark:to-purple-400'>
                    Press your shortcut to begin
                  </h2>
                </div>

                {/* Shortcut Display */}
                <div className='space-y-8'>
                  {loading ? (
                    <div className='flex items-center justify-center gap-4'>
                      <div className='loading loading-spinner loading-lg text-blue-600' />
                      <span className='text-lg text-gray-600 dark:text-gray-400'>
                        Loading your shortcut...
                      </span>
                    </div>
                  ) : (
                    <div className='flex justify-center'>
                      <div className='group relative'>
                        <KeyboardShortcut
                          keys={shortcutKeys.map((k) => k.key)}
                          size='sm'
                          onClick={handleCustomizeShortcut}
                          className='scale-[2.2] cursor-pointer transition-all duration-300 hover:scale-[2.4]'
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Decorative Elements */}
            <div className='absolute -left-4 -top-4 h-24 w-24 animate-pulse rounded-full bg-gradient-to-br from-blue-400/20 to-purple-400/20 blur-2xl' />
            <div className='absolute -bottom-4 -right-4 h-32 w-32 animate-pulse rounded-full bg-gradient-to-tl from-purple-400/20 to-blue-400/20 blur-2xl delay-1000' />
          </div>

          {/* Help Text */}
          <div className='mt-6 text-center'>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Want to change the shortcut?
              <button
                type='button'
                onClick={handleCustomizeShortcut}
                className='ml-1 font-medium text-blue-600 transition-colors hover:text-blue-700 hover:underline dark:text-blue-400 dark:hover:text-blue-300'
              >
                Customize it here
              </button>
            </p>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className='absolute bottom-0 left-0 right-0 p-8'>
        <div className='mx-auto max-w-4xl'>
          <div className='grid grid-cols-1 gap-6 text-center sm:grid-cols-3'>
            <div className='space-y-2'>
              <div className='text-2xl'>🔍</div>
              <h3 className='font-semibold text-gray-900 dark:text-white'>
                Smart Search
              </h3>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                Search tabs, history, and bookmarks instantly
              </p>
            </div>
            <div className='space-y-2'>
              <div className='text-2xl'>⚡</div>
              <h3 className='font-semibold text-gray-900 dark:text-white'>
                Lightning Fast
              </h3>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                Navigate without touching your mouse
              </p>
            </div>
            <div className='space-y-2'>
              <div className='text-2xl'>🎯</div>
              <h3 className='font-semibold text-gray-900 dark:text-white'>
                Precise Control
              </h3>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                Powerful commands at your fingertips
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OnboardingPage;
