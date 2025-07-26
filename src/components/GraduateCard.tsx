/* eslint-disable react/button-has-type */

import { useEffect } from 'react';

import { getExtensionIconUrl } from '@/utils/urlUtils';

interface GraduateCardProps {
  onCloseOnboarding: () => void;
}

function GraduateCard({ onCloseOnboarding }: GraduateCardProps) {
  // Handle Enter key to close onboarding
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        onCloseOnboarding();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onCloseOnboarding]);
  return (
    <div className='relative overflow-visible rounded-xl bg-white/95 shadow-2xl ring-1 ring-gray-300/50 backdrop-blur-xl dark:bg-gray-900/95 dark:ring-white/10'>
      <div className='space-y-6 rounded-lg border border-yellow-200 bg-gradient-to-br from-yellow-50 to-orange-50 p-6 text-center dark:border-yellow-800/50 dark:from-yellow-900/20 dark:to-orange-900/20'>
        {/* Celebration Icon */}
        <div className='relative'>
          <div className='animate-bounce text-6xl'>🎓</div>
          <div className='absolute -right-2 -top-2 animate-pulse text-2xl'>
            🎉
          </div>
        </div>

        {/* Congratulations Text */}
        <div className='space-y-3'>
          <h2 className='bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-2xl font-bold text-transparent dark:from-yellow-400 dark:to-orange-400'>
            Congratulations!
          </h2>
          <p className='text-lg text-gray-700 dark:text-gray-300'>
            You&apos;ve mastered all the OmniTab features! 🚀
          </p>
          <p className='text-sm text-gray-600 dark:text-gray-400'>
            Ready to switch to normal mode and close this onboarding page?
          </p>
        </div>

        {/* Action Button */}
        <button
          onClick={onCloseOnboarding}
          className='inline-flex transform items-center gap-2 rounded-lg bg-gradient-to-r from-yellow-500 to-orange-500 px-6 py-3 font-medium text-white shadow-lg transition-all duration-200 hover:scale-105 hover:from-yellow-600 hover:to-orange-600'
        >
          <span>Close Onboarding Page</span>
          <span className='text-sm opacity-75'>⏎</span>
        </button>

        {/* OmniTab Branding */}
        <div className='flex items-center justify-center gap-2 pt-2 opacity-70'>
          <img
            src={getExtensionIconUrl('icon32.png')}
            alt='OmniTab'
            className='h-5 w-5'
          />
          <span className='text-xs text-gray-600 dark:text-gray-400'>
            OmniTab
          </span>
        </div>
      </div>
    </div>
  );
}

export default GraduateCard;
