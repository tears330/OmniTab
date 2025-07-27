import React, { useEffect } from 'react';

import useShortcut from '@/hooks/useShortcut';
import useTheme from '@/hooks/useTheme';
import { getExtensionIconUrl } from '@/utils/urlUtils';

import Content from '../content/Content';
import { useOmniTabStore } from '../stores/omniTabStore';

function OnboardingPage() {
  const { theme } = useTheme();
  const { shortcutKeys } = useShortcut();
  const setViewMode = useOmniTabStore((state) => state.setViewMode);

  useEffect(() => {
    // Set learning mode for onboarding page
    setViewMode('learning');

    // Mark onboarding as viewed when component mounts
    chrome.storage.local.set({ onboardingCompleted: true });

    return () => {
      // Reset to normal mode when leaving onboarding
      setViewMode('normal');
    };
  }, [setViewMode]);

  const handleCustomizeShortcut = () => {
    // Navigate to Chrome's keyboard shortcuts page
    chrome.tabs.create({
      url: 'chrome://extensions/shortcuts',
    });
  };

  const { isOpen } = useOmniTabStore();

  return (
    <div
      className='min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-50 dark:from-gray-900 dark:via-gray-950 dark:to-gray-900'
      data-theme={theme}
    >
      {/* Premium mesh gradient background */}
      <div className='fixed inset-0 overflow-hidden'>
        <div className='absolute -inset-[100%] opacity-20'>
          <div className='absolute left-[20%] top-[20%] h-[80vh] w-[80vw] rounded-full bg-gradient-to-br from-indigo-300 via-purple-300 to-pink-300 blur-3xl dark:from-indigo-600/20 dark:via-purple-600/20 dark:to-pink-600/20' />
          <div className='absolute bottom-[20%] right-[20%] h-[80vh] w-[80vw] rounded-full bg-gradient-to-tl from-blue-300 via-cyan-300 to-teal-300 blur-3xl dark:from-blue-600/20 dark:via-cyan-600/20 dark:to-teal-600/20' />
          <div className='absolute left-[50%] top-[50%] h-[60vh] w-[60vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-purple-300 via-pink-300 to-orange-300 blur-3xl dark:from-purple-600/20 dark:via-pink-600/20 dark:to-orange-600/20' />
        </div>
      </div>

      <div className='relative flex min-h-screen items-start justify-center px-6'>
        <div
          className={`absolute inset-0 flex items-start justify-center px-6 transition-all duration-700 ease-out ${
            isOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          <div className='mt-[15vh] w-full sm:max-w-2xl lg:max-w-3xl'>
            <Content />
          </div>
        </div>
        <div
          className={`mt-[15vh] w-full max-w-2xl transition-all duration-700 ease-out ${
            isOpen ? 'pointer-events-none opacity-0' : 'opacity-100'
          }`}
        >
          {/* Premium logo and brand */}
          <div className='mb-20 animate-[fadeIn_0.8s_ease-out_forwards] space-y-8 text-center'>
            <div className='relative mx-auto h-24 w-24'>
              <div className='absolute inset-0 animate-pulse rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 opacity-10 blur-2xl' />
              <img
                src={getExtensionIconUrl('icon128.png')}
                alt='OmniTab'
                className='relative h-full w-full drop-shadow-2xl'
              />
            </div>

            <div className='space-y-4'>
              <h1 className='text-5xl font-extralight tracking-tight text-gray-900 dark:text-white'>
                Welcome to{' '}
                <span className='bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text font-normal text-transparent dark:from-blue-400 dark:to-purple-400'>
                  OmniTab
                </span>
              </h1>
              <p className='text-lg font-light text-gray-600 dark:text-gray-400'>
                Your intelligent command center for Chrome
              </p>
            </div>
          </div>

          {/* Premium shortcut display */}
          <div className='mb-16 animate-[fadeIn_0.8s_ease-out_0.3s_forwards] opacity-0'>
            <div className='mb-10 text-center'>
              <p className='text-sm uppercase tracking-widest text-gray-500 dark:text-gray-500'>
                Your shortcut
              </p>
            </div>

            <div className='space-y-6 text-center'>
              <button
                type='button'
                onClick={handleCustomizeShortcut}
                className='group relative'
                aria-label='Press to customize keyboard shortcut'
              >
                {/* Subtle pulsing glow effect */}
                <div className='absolute -inset-4 animate-[gentlePulse_3s_ease-in-out_infinite] rounded-3xl bg-gradient-to-r from-blue-400/20 via-purple-400/20 to-pink-400/20 blur-2xl will-change-transform dark:from-blue-500/15 dark:via-purple-500/15 dark:to-pink-500/15' />

                {/* Glass morphism container */}
                <div className='relative rounded-2xl border border-gray-200/50 bg-white/70 px-8 py-4 shadow-xl backdrop-blur-xl transition-all duration-300 will-change-transform group-hover:scale-105 group-hover:shadow-2xl dark:border-gray-700/50 dark:bg-gray-800/70'>
                  <div className='flex items-center gap-3'>
                    {shortcutKeys.map((key, index) => (
                      <React.Fragment key={key.key}>
                        {index > 0 && (
                          <span className='text-sm text-gray-400 dark:text-gray-500'>
                            +
                          </span>
                        )}
                        <kbd className='relative rounded-lg border border-gray-300 bg-gradient-to-b from-white to-gray-50 px-4 py-2 text-base font-medium text-gray-700 shadow-sm transition-shadow duration-300 group-hover:shadow-md dark:border-gray-600 dark:from-gray-700 dark:to-gray-800 dark:text-gray-300'>
                          {/* Individual key glow */}
                          <div className='dark:from-blue-500/8 dark:to-purple-500/8 absolute -inset-1 rounded-lg bg-gradient-to-r from-blue-400/10 to-purple-400/10 blur-sm' />
                          <span className='relative'>{key.key}</span>
                        </kbd>
                      </React.Fragment>
                    ))}
                  </div>

                  {/* Hover effect */}
                  <div className='absolute inset-0 rounded-2xl bg-gradient-to-r from-blue-500/0 via-purple-500/0 to-pink-500/0 transition-all duration-300 group-hover:from-blue-500/10 group-hover:via-purple-500/10 group-hover:to-pink-500/10' />
                </div>
              </button>

              {/* Simple instruction */}
              <p className='text-lg text-gray-600 dark:text-gray-400'>
                Press the keys above to continue
              </p>
            </div>
          </div>

          {/* Secondary customization option */}
          <div className='mt-8 animate-[fadeIn_0.8s_ease-out_0.6s_forwards] text-center opacity-0'>
            <p className='text-xs text-gray-500 dark:text-gray-500'>
              <button
                type='button'
                onClick={handleCustomizeShortcut}
                className='font-medium text-gray-600 underline underline-offset-2 transition-colors duration-200 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200'
              >
                Customize shortcut
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default OnboardingPage;
