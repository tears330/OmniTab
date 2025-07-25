/* eslint-disable import/prefer-default-export */
import type {
  Command,
  FrontendAction,
  OmniTabState,
  SearchResult,
} from '@/types/extension';
import type { Theme } from '@/types/settings';
import { clamp, debounce, DebouncedFunction } from 'es-toolkit';
import { create } from 'zustand';

import { getContentBroker } from '@/services/messageBroker';
import { performSearch as performSearchService } from '@/services/searchService';
import { settingsBroker } from '@/services/settingsBroker';
import createStoreLogger from '@/utils/storeLogger';

import { CORE_EXTENSION_ID, CoreCommandId } from '../extensions';

interface OmniTabStore extends OmniTabState {
  // Theme
  theme: Theme;

  // Learning Mode State
  isLearningMode: boolean;
  showWelcomeAnimation: boolean;
  hasShownWelcomeThisSession: boolean;
  showGraduateCard: boolean;

  // Actions Menu State
  isActionsMenuOpen: boolean;
  actionsMenuSelectedIndex: number;

  // Actions
  open: () => void;
  close: () => void;
  setQuery: (query: string) => void;
  setResults: (results: SearchResult[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | undefined) => void;
  setSelectedIndex: (index: number) => void;
  setTheme: (theme: Theme) => void;
  setWelcomeAnimation: (show: boolean) => void;
  markWelcomeShownThisSession: () => Promise<void>;
  resetWelcomeAnimation: () => Promise<void>;
  setGraduateCard: (show: boolean) => void;
  closeOnboarding: () => Promise<void>;
  setActiveExtension: (payload?: {
    extensionId: string;
    commandId: string;
  }) => void;
  setCommands: (commands: Command[]) => void;
  setInitialResults: (results: SearchResult[]) => void;
  reset: () => void;

  // Actions Menu Actions
  openActionsMenu: () => void;
  closeActionsMenu: () => void;
  toggleActionsMenu: () => void;
  setActionsMenuSelectedIndex: (index: number) => void;

  // Async actions
  performSearch: DebouncedFunction<(query: string) => Promise<void>>;
  executeAction: (resultId: string, actionId: string) => Promise<void>;
  selectCommand: (commandId: string) => void;
  loadCommands: () => Promise<void>;
  loadLearningResults: () => Promise<void>;
}

const initialState: OmniTabState = {
  isOpen: false,
  query: '',
  selectedIndex: 0,
  results: [],
  loading: false,
  error: undefined,
  activeExtension: undefined,
  activeCommand: undefined,
  availableCommands: [],
};

// Configure devtools for Chrome extension environment
// Redux DevTools Extension needs special handling for content scripts
const isDevMode = process.env.NODE_ENV === 'development';

// Detect if we're on the onboarding page
const isOnboardingPage = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname.includes('/onboarding/') ||
    window.location.href.includes('onboarding/index.html')
  );
};

// Check if welcome animation should be shown (async)
const shouldShowWelcomeAnimation = async (): Promise<boolean> => {
  if (!isOnboardingPage()) return false;
  if (typeof window === 'undefined') return false;
  if (typeof chrome === 'undefined' || !chrome.storage) return true;

  try {
    const result = await chrome.storage.local.get([
      'omnitab_welcome_animation_shown',
    ]);
    return !result.omnitab_welcome_animation_shown; // Show if not previously shown
  } catch {
    return true; // Default to showing if chrome storage fails
  }
};

// Create store with conditional devtools
export const useOmniTabStore = create<OmniTabStore>()((set, get) => ({
  ...initialState,
  theme: 'system',
  isLearningMode: isOnboardingPage(),
  showWelcomeAnimation: false, // Will be set async after creation
  hasShownWelcomeThisSession: false,
  showGraduateCard: false,
  isActionsMenuOpen: false,
  actionsMenuSelectedIndex: 0,

  // Basic state actions
  open: () => {
    const state = get();
    set(
      {
        isOpen: true,
        query: '',
        selectedIndex: 0,
        loading: false,
        // If no results are cached, show empty initially
        results: state.results.length > 0 ? state.results : [],
        // Preserve welcome animation state
        // showWelcomeAnimation: state.showWelcomeAnimation, // Not needed as we're not resetting it
      },
      false
    );
  },

  close: () => {
    const { performSearch } = get();
    set(
      {
        isOpen: false,
        query: '',
        selectedIndex: 0,
        // Keep results cached instead of clearing them
        error: undefined,
        activeExtension: undefined,
        activeCommand: undefined,
        isActionsMenuOpen: false,
        actionsMenuSelectedIndex: 0,
      },
      false
    );
    // Load fresh results in background for next open at next loop
    setTimeout(() => {
      performSearch('');
    }, 0);
  },

  setQuery: (query: string) =>
    set(
      {
        query,
        selectedIndex: 0,
        isActionsMenuOpen: false,
        actionsMenuSelectedIndex: 0,
      },
      false
    ),

  setResults: (results: SearchResult[]) =>
    set(
      {
        results,
        selectedIndex: 0,
        loading: false,
        error: undefined,
        isActionsMenuOpen: false,
        actionsMenuSelectedIndex: 0,
      },
      false
    ),

  setLoading: (loading: boolean) => set({ loading }, false),

  setError: (error: string | undefined) =>
    set({ error, loading: false }, false),

  setSelectedIndex: (index: number) => {
    const state = get();
    const clampedIndex = clamp(index, 0, Math.max(0, state.results.length - 1));
    set(
      {
        selectedIndex: clampedIndex,
        isActionsMenuOpen: false,
        actionsMenuSelectedIndex: 0,
      },
      false
    );
  },

  setTheme: (theme: Theme) => set({ theme }, false),

  setWelcomeAnimation: (show: boolean) =>
    set({ showWelcomeAnimation: show }, false),

  markWelcomeShownThisSession: async () => {
    set(
      { hasShownWelcomeThisSession: true, showWelcomeAnimation: false },
      false
    );
    // Update Chrome storage to prevent showing welcome animation again
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        await chrome.storage.local.set({
          omnitab_welcome_animation_shown: true,
        });
      }
    } catch {
      // Ignore storage errors
    }
  },

  resetWelcomeAnimation: async () => {
    // Clear Chrome storage flag first
    try {
      if (typeof chrome !== 'undefined' && chrome.storage) {
        await chrome.storage.local.remove(['omnitab_welcome_animation_shown']);
      }
    } catch {
      // Ignore storage errors
    }

    // Update state based on current page and cleared storage
    const shouldShow = await shouldShowWelcomeAnimation();
    set(
      { hasShownWelcomeThisSession: false, showWelcomeAnimation: shouldShow },
      false
    );
  },

  setGraduateCard: (show: boolean) => set({ showGraduateCard: show }, false),

  closeOnboarding: async () => {
    try {
      // Mark onboarding as completed
      await chrome.storage.local.set({ onboardingCompleted: true });

      // Close the current tab (onboarding page)
      const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true,
      });
      if (tabs[0]?.id) {
        await chrome.tabs.remove(tabs[0].id);
      }

      // Exit learning mode and close overlay
      set(
        {
          isLearningMode: false,
          showGraduateCard: false,
          isOpen: false,
          query: '',
          selectedIndex: 0,
          results: [],
          error: undefined,
          activeExtension: undefined,
          activeCommand: undefined,
          isActionsMenuOpen: false,
          actionsMenuSelectedIndex: 0,
        },
        false
      );

      // Reload commands for regular mode
      get().loadCommands();
    } catch (error) {
      set(
        {
          error:
            error instanceof Error
              ? error.message
              : 'Failed to close onboarding',
        },
        false
      );
    }
  },

  setActiveExtension: (payload?: { extensionId: string; commandId: string }) =>
    set(
      {
        activeExtension: payload?.extensionId,
        activeCommand: payload?.commandId,
      },
      false
    ),

  setCommands: (commands: Command[]) =>
    set({ availableCommands: commands }, false),

  setInitialResults: (results: SearchResult[]) =>
    set(
      {
        results,
        loading: false,
        error: undefined,
        isActionsMenuOpen: false,
        actionsMenuSelectedIndex: 0,
      },
      false
    ),

  reset: () =>
    set(
      {
        ...initialState,
        theme: 'system',
        isActionsMenuOpen: false,
        actionsMenuSelectedIndex: 0,
      },
      false
    ),

  // Actions Menu Actions
  openActionsMenu: () => {
    const state = get();
    const selectedResult = state.results[state.selectedIndex];
    if (
      selectedResult &&
      selectedResult.actions.filter((a) => !a.primary).length > 0
    ) {
      set({ isActionsMenuOpen: true, actionsMenuSelectedIndex: 0 }, false);
    }
  },

  closeActionsMenu: () =>
    set({ isActionsMenuOpen: false, actionsMenuSelectedIndex: 0 }, false),

  toggleActionsMenu: () => {
    const state = get();
    if (state.isActionsMenuOpen) {
      set({ isActionsMenuOpen: false, actionsMenuSelectedIndex: 0 }, false);
    } else {
      state.openActionsMenu();
    }
  },

  setActionsMenuSelectedIndex: (index: number) => {
    const state = get();
    const selectedResult = state.results[state.selectedIndex];
    if (selectedResult) {
      const secondaryActions = selectedResult.actions.filter((a) => !a.primary);
      const actionsCount = secondaryActions.length;
      if (actionsCount === 0) return;

      // Wrap around navigation
      let newIndex = index;
      if (index < 0) {
        newIndex = actionsCount - 1; // Wrap to last item
      } else if (index >= actionsCount) {
        newIndex = 0; // Wrap to first item
      }

      set({ actionsMenuSelectedIndex: newIndex }, false);
    }
  },

  // Async actions
  loadCommands: async () => {
    try {
      const broker = getContentBroker();
      const response = await broker.sendActionRequest(
        CORE_EXTENSION_ID,
        CoreCommandId.GET_COMMANDS,
        'list'
      );

      if (response.success && response.data) {
        const { commands } = response.data as { commands: Command[] };
        const { isLearningMode } = get();

        // Filter commands based on learning mode on frontend
        const filteredCommands = commands.filter((command) => {
          const isOnboardingCommand = command.id.startsWith('onboarding.');
          // In regular mode, exclude onboarding commands
          // In learning mode, show all commands (tips will be filtered by query in loadInitialResults)
          return isLearningMode ? true : !isOnboardingCommand;
        });
        console.log(filteredCommands);

        set({ availableCommands: filteredCommands }, false);
      }
    } catch (error) {
      // Failed to load commands
    }
  },

  loadLearningResults: async () => {
    try {
      const broker = getContentBroker();
      const response = await broker.sendSearchRequest(
        'onboarding',
        'onboarding.tips',
        ''
      );

      if (response.success && response.data) {
        // If no tips remaining, show graduation card
        if (response.data.length === 0) {
          set(
            {
              showGraduateCard: true,
              results: [],
              loading: false,
              error: undefined,
            },
            false
          );
        } else {
          set(
            {
              showGraduateCard: false,
              results: response.data,
              loading: false,
              error: undefined,
            },
            false
          );
        }
      }
    } catch (error) {
      set(
        {
          error: 'Failed to load learning tips',
          loading: false,
        },
        false
      );
    }
  },

  performSearch: debounce(async (query: string) => {
    const { isLearningMode, availableCommands } = get();

    set(
      {
        selectedIndex: 0,
        isActionsMenuOpen: false,
        actionsMenuSelectedIndex: 0,
      },
      false
    );

    try {
      if (!query.trim() && isLearningMode) {
        // If query is empty in learning mode, load learning results
        await get().loadLearningResults();
        return;
      }

      set({ loading: true }, false);

      const broker = getContentBroker();
      // Perform search directly
      const searchResult = await performSearchService({
        query,
        availableCommands,
        broker,
      });
      set(
        {
          results: searchResult.results,
          selectedIndex: 0,
          loading: false,
          error: searchResult.error, // This will be undefined if no error, clearing previous errors
        },
        false
      );

      if (searchResult.activeExtension && searchResult.activeCommand) {
        set(
          {
            activeExtension: searchResult.activeExtension,
            activeCommand: searchResult.activeCommand,
          },
          false
        );
      } else {
        set({ activeExtension: undefined, activeCommand: undefined }, false);
      }
    } catch (error) {
      set(
        {
          error: error instanceof Error ? error.message : 'Search failed',
          loading: false,
        },
        false
      );
    }
  }, 300),

  executeAction: async (resultId: string, actionId: string) => {
    const { results } = get();
    const result = results.find((r) => r.id === resultId);
    if (!result) return;

    const broker = getContentBroker();

    // Handle command selection
    if (result.type === 'command' && result.metadata?.command) {
      const command = result.metadata.command as Command;
      const [extensionId, commandId] = command.id.split('.');

      if (command.type === 'search') {
        // Set query to the appropriate alias based on the command
        let queryAlias = '';
        if (command.alias && command.alias.length > 0) {
          // Use the first alias, add space for non-immediate aliases
          const [firstAlias] = command.alias;
          queryAlias = firstAlias;
          if (!command.immediateAlias) {
            queryAlias += ' ';
          }
        }

        set(
          {
            activeExtension: extensionId,
            activeCommand: commandId,
            query: queryAlias,
            results: [],
          },
          false
        );
      } else {
        try {
          const response = await broker.sendActionRequest(
            extensionId,
            commandId,
            'execute'
          );

          if (response.success) {
            set({
              isOpen: false,
              query: '',
              selectedIndex: 0,
              results: [],
              error: undefined,
              activeExtension: undefined,
              activeCommand: undefined,
              isActionsMenuOpen: false,
              actionsMenuSelectedIndex: 0,
            });
          } else {
            set({ error: response.error });
          }
        } catch (error) {
          set({
            error: error instanceof Error ? error.message : 'Action failed',
          });
        }
      }
      return;
    }

    // Handle regular result actions
    const extensionId = result.id.split('-')[0];

    try {
      const response = await broker.sendActionRequest(
        extensionId,
        'search',
        actionId,
        resultId,
        result.metadata
      );

      if (response.success) {
        // Check if the response contains a frontend action
        if (
          response.data &&
          typeof response.data === 'object' &&
          'action' in response.data
        ) {
          const frontendAction = response.data as FrontendAction;

          if (frontendAction.action === 'UPDATE_QUERY') {
            // Update the query - this will trigger automatic search due to store reactivity
            set({ query: frontendAction.query }, false);
            return;
          }
        }

        // Default behavior: close the overlay
        set(
          {
            isOpen: false,
            query: '',
            selectedIndex: 0,
            results: [],
            error: undefined,
            activeExtension: undefined,
            activeCommand: undefined,
            isActionsMenuOpen: false,
            actionsMenuSelectedIndex: 0,
          },
          false
        );
      } else {
        set({ error: response.error }, false);
      }
    } catch (error) {
      set(
        {
          error: error instanceof Error ? error.message : 'Action failed',
        },
        false
      );
    }
  },

  selectCommand: (commandId: string) => {
    const [extensionId, cmdId] = commandId.split('.');
    set(
      {
        activeExtension: extensionId,
        activeCommand: cmdId,
      },
      false
    );
  },
}));

// Initialize store - load commands, results and theme on creation
// Learning mode is now determined by current page at creation time
useOmniTabStore.getState().loadCommands();
useOmniTabStore.getState().performSearch('');

// Initialize welcome animation state async
shouldShowWelcomeAnimation()
  .then((shouldShow) => {
    useOmniTabStore.getState().setWelcomeAnimation(shouldShow);
  })
  .catch(() => {
    // Default to not showing on error
    useOmniTabStore.getState().setWelcomeAnimation(false);
  });

// Load theme from settings
settingsBroker
  .getSettings()
  .then((settings) => {
    useOmniTabStore.getState().setTheme(settings.appearance.theme);
  })
  .catch(() => {
    // Keep default theme if settings load fails
  });

// Expose store to window in development for debugging
if (isDevMode && typeof window !== 'undefined') {
  // @ts-expect-error - Adding store to window for debugging
  window.omniTabStore = useOmniTabStore;

  // Subscribe to store changes for logging
  const logger = createStoreLogger('OmniTab');
  useOmniTabStore.subscribe(logger);

  // Development debugging instructions
  // eslint-disable-next-line no-console
  console.info('[OmniTab] Store debugging enabled. Access via:', {
    'View state': 'window.omniTabStore.getState()',
    'Open OmniTab': 'window.omniTabStore.getState().open()',
    'Reset welcome animation':
      'window.omniTabStore.getState().resetWelcomeAnimation()',
    Subscribe: 'window.omniTabStore.subscribe(console.log)',
  });
}

// Subscribe to query changes for debounced search
let previousQuery = '';

useOmniTabStore.subscribe((state) => {
  const currentQuery = state.query;
  if (currentQuery !== previousQuery) {
    previousQuery = currentQuery;
    useOmniTabStore.getState().performSearch(currentQuery);
  }
});
