import { useEffect, useState } from 'react';

import KeyboardShortcut from '@/components/KeyboardShortcut';
import Content from '@/content/Content';
import { ONBOARDING_TIPS } from '@/extensions/onboarding/constants';
import useShortcut from '@/hooks/useShortcut';
import useTheme from '@/hooks/useTheme';
import { getExtensionIconUrl } from '@/utils/urlUtils';

import PageHeader from '../components/PageHeader';
import { useOmniTabStore } from '../stores/omniTabStore';

function OnboardingPage() {
  const { theme } = useTheme();
  const { shortcutKeys, loading } = useShortcut();
  const { isOpen } = useOmniTabStore();
  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  const tips = Object.values(ONBOARDING_TIPS);
  const currentTip = tips[currentTipIndex];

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
      {/* Main Content */}
      <div className='pt-8'>
        <div className='mx-auto max-w-4xl px-6'>
          <div className='space-y-8'>
            {/* OmniTab Section */}
            <div>
              <div className='relative'>
                <div className='overflow-visible rounded-xl bg-white/95 shadow-2xl ring-1 ring-gray-300/50 backdrop-blur-xl dark:bg-gray-900/95 dark:ring-white/10'>
                  <Content />
                  {!isOpen && (
                    <div className='absolute inset-0'>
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

                        {/* Help Text */}
                        <div className='text-center'>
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
                  )}
                </div>
                {/* Decorative Elements */}
                <div className='absolute -left-4 -top-4 h-16 w-16 animate-pulse rounded-full bg-gradient-to-br from-blue-400/20 to-purple-400/20 blur-xl' />
                <div className='absolute -bottom-4 -right-4 h-20 w-20 animate-pulse rounded-full bg-gradient-to-tl from-purple-400/20 to-blue-400/20 blur-xl delay-1000' />
              </div>
            </div>

            {/* Tips Carousel */}
            {isOpen && (
              <div className='relative overflow-hidden rounded-2xl bg-white/80 shadow-xl ring-1 ring-gray-200/50 backdrop-blur-sm dark:bg-gray-900/80 dark:ring-white/10'>
                <div className='p-6'>
                  {/* Current Tip */}
                  <div className='flex items-center gap-6'>
                    <div className='flex-shrink-0 text-4xl opacity-80'>
                      {currentTip.icon}
                    </div>
                    <div className='min-w-0 flex-1'>
                      <p className='text-lg font-medium leading-relaxed text-gray-800 dark:text-gray-100'>
                        {currentTip.title}
                      </p>
                    </div>
                  </div>

                  {/* Navigation */}
                  <div className='mt-6 flex items-center justify-center'>
                    <div className='flex items-center gap-3'>
                      {tips.map((tip, index) => (
                        <button
                          key={tip.id}
                          type='button'
                          onClick={() => setCurrentTipIndex(index)}
                          aria-label={`Go to tip ${index + 1}: ${tip.title}`}
                          className={`h-2 w-2 rounded-full transition-all duration-200 hover:scale-125 ${
                            index === currentTipIndex
                              ? 'bg-blue-500 dark:bg-blue-400'
                              : 'bg-gray-300 hover:bg-gray-400 dark:bg-gray-600 dark:hover:bg-gray-500'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default OnboardingPage;
