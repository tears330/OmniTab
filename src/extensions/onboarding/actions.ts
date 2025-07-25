import type { ExtensionResponse, FrontendAction } from '@/types/extension';

import { ONBOARDING_TIPS } from './constants';

async function markTipAsCompleted(storageKey: string): Promise<void> {
  await chrome.storage.local.set({ [storageKey]: true });
}

export async function tryDirectSearch(): Promise<
  ExtensionResponse<FrontendAction>
> {
  await markTipAsCompleted(ONBOARDING_TIPS.DIRECT_SEARCH.storageKey);

  return {
    success: true,
    data: {
      action: 'UPDATE_QUERY',
      query: 'omnitab',
    },
  };
}

export async function tryPrefixSearch(): Promise<
  ExtensionResponse<FrontendAction>
> {
  await markTipAsCompleted(ONBOARDING_TIPS.PREFIX_SEARCH.storageKey);

  return {
    success: true,
    data: {
      action: 'UPDATE_QUERY',
      query: 't ',
    },
  };
}

export async function trySystemCommands(): Promise<
  ExtensionResponse<FrontendAction>
> {
  await markTipAsCompleted(ONBOARDING_TIPS.SYSTEM_COMMANDS.storageKey);

  return {
    success: true,
    data: {
      action: 'UPDATE_QUERY',
      query: '>',
    },
  };
}

export async function tryHelpSystem(): Promise<
  ExtensionResponse<FrontendAction>
> {
  await markTipAsCompleted(ONBOARDING_TIPS.HELP_SYSTEM.storageKey);

  return {
    success: true,
    data: {
      action: 'UPDATE_QUERY',
      query: '?',
    },
  };
}

export async function dismissTip(storageKey: string): Promise<void> {
  await markTipAsCompleted(storageKey);
}
