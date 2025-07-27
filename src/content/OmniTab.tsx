import React, { useCallback, useEffect } from 'react';

import EmptyState from '@/components/EmptyState';
import ResultsList from '@/components/ResultsList';
import SearchInput from '@/components/SearchInput';
import StatusBar from '@/components/StatusBar';
import WelcomeContent from '@/components/WelcomeContent';
import useKeyboardNavigation from '@/hooks/useKeyboardNavigation';
import { useOmniTabStore } from '@/stores/omniTabStore';

interface OmniTabProps {
  isOpen: boolean;
  onClose: () => void;
}

function OmniTab({ isOpen, onClose }: OmniTabProps) {
  const store = useOmniTabStore();
  const inputRef = React.useRef<HTMLInputElement>(null);

  // Get resolved theme (convert 'system' to 'light' or 'dark')
  const resolvedTheme = React.useMemo(() => {
    if (store.theme === 'system') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
    }
    return store.theme;
  }, [store.theme]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Handle search query changes
  const handleSearchChange = useCallback(
    (query: string) => {
      store.setQuery(query);
      // If user starts typing during first run, complete it
      if (store.isFirstRun && query.length > 0) {
        store.completeFirstRun();
      }
    },
    [store]
  );

  // Handle result selection
  const handleSelectResult = useCallback(
    (index: number) => {
      const result = store.results[index];
      if (!result) return;

      const primaryAction = result.actions.find((a) => a.primary);
      if (primaryAction) {
        store.executeAction(result.id, primaryAction.id);
      }
    },
    [store]
  );

  // Handle selected index change
  const handleSelectIndex = useCallback(
    (index: number) => {
      store.setSelectedIndex(index);
    },
    [store]
  );

  // Use keyboard navigation hook
  const { handleContainerKeyDown, handleSearchInputKeyDown } =
    useKeyboardNavigation({
      results: store.results,
      selectedIndex: store.selectedIndex,
      onSelectIndex: handleSelectIndex,
      onClose,
      onExecuteAction: store.executeAction,
      inputRef,
      isActionsMenuOpen: store.isActionsMenuOpen,
      actionsMenuSelectedIndex: store.actionsMenuSelectedIndex,
      onToggleActionsMenu: store.toggleActionsMenu,
      onCloseActionsMenu: store.closeActionsMenu,
      onSetActionsMenuSelectedIndex: store.setActionsMenuSelectedIndex,
      isFirstRun: store.isFirstRun,
      onCompleteFirstRun: store.completeFirstRun,
    });

  // In popup mode, always render (no open/close state)
  if (store.viewMode !== 'popup' && !isOpen) return null;

  const OmniTabContent = (
    <div
      className={`relative overflow-visible bg-white/95 shadow-2xl ring-1 ring-gray-300/50 backdrop-blur-xl dark:bg-gray-900/95 dark:ring-white/10 ${store.viewMode !== 'popup' ? 'rounded-xl' : ''}`}
    >
      <SearchInput
        inputRef={inputRef}
        value={store.query}
        onChange={handleSearchChange}
        onKeyDown={handleSearchInputKeyDown}
      />

      {/* Welcome State */}
      {store.isFirstRun && <WelcomeContent query={store.query} />}

      {/* Search Results (hidden during first run) */}
      <div
        className={`transition-all duration-500 ${store.isFirstRun ? 'pointer-events-none absolute inset-0 opacity-0' : 'opacity-100'}`}
      >
        {store.results.length > 0 && (
          <ResultsList
            results={store.results}
            selectedIndex={store.selectedIndex}
            onSelectResult={handleSelectResult}
            onActionResult={store.executeAction}
          />
        )}
        {store.results.length === 0 && !store.isFirstRun && (
          <EmptyState searchTerm={store.query} />
        )}
      </div>

      {!store.isFirstRun && (
        <StatusBar
          resultCount={store.results.length}
          selectedIndex={store.selectedIndex}
          selectedResult={store.results[store.selectedIndex]}
          loading={store.loading}
          activeCommand={store.activeCommand}
          error={store.error}
        />
      )}
    </div>
  );

  if (store.viewMode === 'learning' || store.viewMode === 'popup') {
    // For popup mode, wrap in a container with fixed width and proper styling
    if (store.viewMode === 'popup') {
      return <div data-theme={resolvedTheme}>{OmniTabContent}</div>;
    }
    // For learning mode, return content as-is
    return OmniTabContent;
  }

  return (
    <div
      data-omnitab
      data-theme={resolvedTheme}
      className='fixed inset-0 z-[999999] flex items-start justify-center bg-black/30 px-4 backdrop-blur-md dark:bg-black/50 sm:px-6 lg:px-8'
      onClick={onClose}
      onKeyDown={handleContainerKeyDown}
      role='button'
      tabIndex={0}
    >
      <div
        className='fade-in slide-in-from-top-4 mt-[10vh] w-full max-w-[95vw] transform animate-in duration-200 sm:mt-[15vh] sm:max-w-2xl lg:mt-[20vh] lg:max-w-3xl'
        onClick={(e) => e.stopPropagation()}
        role='presentation'
      >
        {OmniTabContent}
      </div>
    </div>
  );
}

export default OmniTab;
