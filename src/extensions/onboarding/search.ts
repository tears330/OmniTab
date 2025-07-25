import type { SearchResult } from '@/types/extension';
import type { OnboardingTipId } from './constants';

import {
  ONBOARDING_TIPS,
  OnboardingActionId,
  OnboardingResultType,
} from './constants';

export async function getCompletedTips(): Promise<string[]> {
  const result = await chrome.storage.local.get(
    Object.values(ONBOARDING_TIPS).map((tip) => tip.storageKey)
  );
  return Object.keys(result).filter((key) => result[key] === true);
}

export function createTipResult(
  tip: (typeof ONBOARDING_TIPS)[OnboardingTipId]
): SearchResult {
  return {
    id: tip.id,
    title: tip.title,
    icon: tip.icon,
    type: OnboardingResultType.TIP,
    actions: [
      {
        id: tip.actionId,
        label: 'Try it',
        shortcut: 'Enter',
        primary: true,
      },
      {
        id: OnboardingActionId.DISMISS_TIP,
        label: 'Dismiss',
        shortcut: 'Ctrl+Enter',
      },
    ],
    metadata: {
      storageKey: tip.storageKey,
    },
  };
}
