export enum OnboardingCommand {
  SEARCH_TIPS = 'onboarding.tips',
}

export enum OnboardingResultType {
  TIP = 'tip',
}

export enum OnboardingActionId {
  TRY_DIRECT_SEARCH = 'try-direct-search',
  TRY_PREFIX_SEARCH = 'try-prefix-search',
  TRY_SYSTEM_COMMANDS = 'try-system-commands',
  TRY_HELP_SYSTEM = 'try-help-system',
  DISMISS_TIP = 'dismiss-tip',
}

export const ONBOARDING_EXTENSION_ID = 'onboarding';
export const ONBOARDING_EXTENSION_NAME = 'Onboarding';
export const ONBOARDING_EXTENSION_DESCRIPTION =
  'Interactive tutorial for learning OmniTab';
export const ONBOARDING_EXTENSION_ICON = 'public/onboarding_icon.png';

export const ONBOARDING_TIP_ALIAS = ['tips'];

export const ONBOARDING_TIPS = {
  DIRECT_SEARCH: {
    id: 'onboarding-tip-direct-search',
    title:
      'Start typing to instantly search all your tabs, history, and bookmarks',
    icon: '🔍',
    actionId: OnboardingActionId.TRY_DIRECT_SEARCH,
    storageKey: 'omnitab_tip_direct_search_completed',
  },
  PREFIX_SEARCH: {
    id: 'onboarding-tip-prefix-search',
    title: 'Use prefixes: "t" for tabs, "h" for history, "b" for bookmarks',
    icon: '🏷️',
    actionId: OnboardingActionId.TRY_PREFIX_SEARCH,
    storageKey: 'omnitab_tip_prefix_search_completed',
  },
  SYSTEM_COMMANDS: {
    id: 'onboarding-tip-system-commands',
    title: 'Type ">" to access system commands like settings and reload',
    icon: '⚡',
    actionId: OnboardingActionId.TRY_SYSTEM_COMMANDS,
    storageKey: 'omnitab_tip_system_commands_completed',
  },
  HELP_SYSTEM: {
    id: 'onboarding-tip-help-system',
    title: 'Type "?" to discover all available commands and shortcuts',
    icon: '❓',
    actionId: OnboardingActionId.TRY_HELP_SYSTEM,
    storageKey: 'omnitab_tip_help_system_completed',
  },
} as const;

export const ONBOARDING_STORAGE_KEY = 'omnitab_onboarding_step';
export const ONBOARDING_COMPLETED_KEY = 'omnitab_onboarding_completed';

export type OnboardingTipId = keyof typeof ONBOARDING_TIPS;
