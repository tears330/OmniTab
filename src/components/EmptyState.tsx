/**
 * Empty state component for different scenarios
 */

interface EmptyStateProps {
  searchTerm: string;
}

export default function EmptyState({ searchTerm }: EmptyStateProps) {
  if (searchTerm) {
    return (
      <div className='px-8 py-20 text-center'>
        <div className='mx-auto max-w-sm space-y-8'>
          {/* Main message */}
          <div className='space-y-4'>
            <div className='text-5xl opacity-40'>🔍</div>
            <div className='space-y-2'>
              <h3 className='text-xl font-light text-gray-900 dark:text-white'>
                No results found
              </h3>
              <p className='text-sm text-gray-600 dark:text-gray-400'>
                No matches for &quot;
                <span className='font-medium text-gray-800 dark:text-gray-200'>
                  {searchTerm}
                </span>
                &quot;
              </p>
            </div>
          </div>

          {/* Example tip */}
          <div className='rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 p-4 dark:from-gray-800/50 dark:to-gray-900/50'>
            <div className='text-xs font-medium text-gray-700 dark:text-gray-300'>
              💡 Try this
            </div>
            <div className='mt-1 font-mono text-sm text-gray-800 dark:text-gray-200'>
              t github
            </div>
            <div className='mt-1 text-xs text-gray-600 dark:text-gray-400'>
              Search tabs for github
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className='px-8 py-20 text-center'>
      <div className='mx-auto max-w-sm space-y-8'>
        {/* Hero section */}
        <div className='space-y-4'>
          <div className='text-5xl opacity-40'>⚡</div>
          <div className='space-y-2'>
            <h3 className='text-xl font-light text-gray-900 dark:text-white'>
              Start typing to search
            </h3>
            <p className='text-sm text-gray-600 dark:text-gray-400'>
              Instantly find tabs, history, bookmarks, and top sites
            </p>
          </div>
        </div>

        {/* Pro tip */}
        <div className='rounded-lg bg-gradient-to-r from-gray-50 to-gray-100 p-4 dark:from-gray-800/50 dark:to-gray-900/50'>
          <div className='text-xs font-medium text-gray-700 dark:text-gray-300'>
            💡 Pro tip
          </div>
          <div className='mt-1 text-xs text-gray-600 dark:text-gray-400'>
            Just start typing - no prefix needed for universal search
          </div>
        </div>
      </div>
    </div>
  );
}
