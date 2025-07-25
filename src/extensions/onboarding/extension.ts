import type {
  ActionPayload,
  ExtensionResponse,
  SearchPayload,
  SearchResponse,
} from '@/types/extension';

import { BaseExtension } from '@/services/extensionRegistry';

import { getExtensionIconUrl } from '../../utils/urlUtils';
import {
  dismissTip,
  tryDirectSearch,
  tryHelpSystem,
  tryPrefixSearch,
  trySystemCommands,
} from './actions';
import {
  ONBOARDING_EXTENSION_DESCRIPTION,
  ONBOARDING_EXTENSION_ICON,
  ONBOARDING_EXTENSION_ID,
  ONBOARDING_EXTENSION_NAME,
  ONBOARDING_TIP_ALIAS,
  ONBOARDING_TIPS,
  OnboardingActionId,
  OnboardingCommand,
} from './constants';
import { createTipResult, getCompletedTips } from './search';

class OnboardingExtension extends BaseExtension {
  id = ONBOARDING_EXTENSION_ID;

  name = ONBOARDING_EXTENSION_NAME;

  description = ONBOARDING_EXTENSION_DESCRIPTION;

  icon = getExtensionIconUrl(ONBOARDING_EXTENSION_ICON);

  commands = [
    {
      id: OnboardingCommand.SEARCH_TIPS,
      name: 'Tips',
      description: 'Interactive tips to help you learn OmniTab',
      alias: ONBOARDING_TIP_ALIAS,
      type: 'search' as const,
    },
  ];

  // eslint-disable-next-line class-methods-use-this
  async handleSearch(
    _commandId: string,
    payload: SearchPayload
  ): Promise<SearchResponse> {
    try {
      // Check if using prefix search (e.g., "tips " or "tip ")
      const isPrefixSearch = Boolean(payload.withPrefix);

      let tips;
      if (isPrefixSearch) {
        // Show all tips when using prefix search
        tips = Object.values(ONBOARDING_TIPS).map((tip) =>
          createTipResult(tip)
        );
      } else {
        // Filter out completed tips for regular search
        const completedTips = await getCompletedTips();
        tips = Object.values(ONBOARDING_TIPS)
          .filter((tip) => !completedTips.includes(tip.storageKey))
          .map((tip) => createTipResult(tip));
      }

      return {
        success: true,
        data: tips,
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Failed to load tips',
      };
    }
  }

  // eslint-disable-next-line class-methods-use-this
  async handleAction(
    _commandId: string,
    payload?: ActionPayload
  ): Promise<ExtensionResponse> {
    try {
      const actionId = payload?.actionId;

      if (!actionId) {
        return {
          success: false,
          error: 'No action ID provided in payload',
        };
      }

      if (
        actionId === OnboardingActionId.DISMISS_TIP &&
        payload?.metadata?.storageKey
      ) {
        await dismissTip(payload.metadata.storageKey as string);
        return { success: true };
      }

      switch (actionId) {
        case OnboardingActionId.TRY_DIRECT_SEARCH:
          return tryDirectSearch();
        case OnboardingActionId.TRY_PREFIX_SEARCH:
          return tryPrefixSearch();
        case OnboardingActionId.TRY_SYSTEM_COMMANDS:
          return trySystemCommands();
        case OnboardingActionId.TRY_HELP_SYSTEM:
          return tryHelpSystem();
        default:
          return {
            success: false,
            error: `Unknown action: ${actionId}`,
          };
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Action failed',
      };
    }
  }
}

export default OnboardingExtension;
