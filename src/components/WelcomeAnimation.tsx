import React from 'react';

import KeyboardShortcut from '@/components/KeyboardShortcut';
import useShortcut from '@/hooks/useShortcut';
import { getExtensionIconUrl } from '@/utils/urlUtils';

interface WelcomeAnimationProps {
  onComplete: () => void;
}

function WelcomeAnimation({ onComplete }: WelcomeAnimationProps) {
  const { shortcutKeys, loading } = useShortcut();

  React.useEffect(() => {
    // Auto-complete the animation after 4 seconds
    const timer = setTimeout(() => {
      onComplete();
    }, 4000);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className='absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-white/95 backdrop-blur-xl dark:bg-gray-900/95'>
      {/* Animated Background Gradient */}
      <div className='absolute inset-0 overflow-hidden rounded-xl'>
        <div className='absolute inset-0 animate-pulse bg-gradient-to-br from-blue-50/50 via-purple-50/50 to-pink-50/50 dark:from-blue-900/20 dark:via-purple-900/20 dark:to-pink-900/20' />
        <div
          className='absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/40 to-transparent dark:via-gray-300/30'
          style={{ width: '200%' }}
        />
      </div>

      <div className='relative z-10 space-y-8 text-center'>
        {/* Welcome Icon with Animation */}
        <div className='relative'>
          <div className='absolute inset-0 scale-150 animate-ping rounded-full bg-blue-500/30 blur-xl' />
          <div className='absolute inset-0 scale-125 animate-pulse rounded-full bg-purple-500/20 blur-lg' />
          <div className='relative'>
            <img
              src={getExtensionIconUrl('icon128.png')}
              alt='OmniTab Icon'
              className='mx-auto h-24 w-24 animate-bounce drop-shadow-2xl'
              style={{
                animation: 'bounce 1s infinite, fadeIn 0.8s ease-out',
              }}
            />
          </div>
        </div>

        {/* Welcome Text */}
        <div className='space-y-4'>
          <h2 className='animate-fade-in bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-3xl font-bold text-transparent dark:from-blue-400 dark:to-purple-400'>
            Welcome to Learning Mode! 🎓
          </h2>
          <p className='animation-delay-500 animate-fade-in text-lg text-gray-600 dark:text-gray-400'>
            Let&apos;s explore OmniTab together with interactive tips
          </p>
        </div>

        {/* Shortcut Preview */}
        <div className='animation-delay-1000 animate-fade-in space-y-4'>
          <p className='text-sm text-gray-500 dark:text-gray-400'>
            Your shortcut to get started:
          </p>
          {loading ? (
            <div className='flex items-center justify-center gap-2'>
              <div className='loading loading-spinner loading-sm text-blue-600' />
              <span className='text-sm text-gray-600 dark:text-gray-400'>
                Loading...
              </span>
            </div>
          ) : (
            <div className='flex justify-center'>
              <KeyboardShortcut
                keys={shortcutKeys.map((k) => k.key)}
                size='sm'
                className='scale-150 shadow-lg'
              />
            </div>
          )}
        </div>

        {/* Progress Indicator */}
        <div className='animation-delay-1500 animate-fade-in space-y-2'>
          <div className='text-xs text-gray-500 dark:text-gray-400'>
            Loading tips...
          </div>
          <div className='mx-auto h-1 w-32 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700'>
            <div
              className='h-full animate-[loadingBar_4s_ease-out_forwards] rounded-full bg-gradient-to-r from-blue-500 to-purple-500'
              style={{ width: '0%' }}
            />
          </div>
        </div>
      </div>

      {/* Decorative Elements */}
      <div className='animate-float absolute left-4 top-4 h-16 w-16 rounded-full bg-gradient-to-br from-blue-400/20 to-purple-400/20 blur-xl' />
      <div className='animate-float animation-delay-1000 absolute bottom-4 right-4 h-20 w-20 rounded-full bg-gradient-to-tl from-purple-400/20 to-pink-400/20 blur-xl' />
      <div className='animate-float animation-delay-2000 absolute right-8 top-1/2 h-12 w-12 rounded-full bg-gradient-to-br from-green-400/20 to-blue-400/20 blur-lg' />

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          from { transform: translateX(-100%); }
          to { transform: translateX(100%); }
        }
        @keyframes loadingBar {
          from { width: 0%; }
          to { width: 100%; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        .animate-fade-in {
          animation: fadeIn 0.8s ease-out forwards;
        }
        .animation-delay-500 {
          animation-delay: 0.5s;
          opacity: 0;
        }
        .animation-delay-1000 {
          animation-delay: 1s;
          opacity: 0;
        }
        .animation-delay-1500 {
          animation-delay: 1.5s;
          opacity: 0;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
          opacity: 0;
        }
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
}

export default WelcomeAnimation;
