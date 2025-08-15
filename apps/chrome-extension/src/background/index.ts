import {
  BookmarkExtension,
  CoreExtension,
  HistoryExtension,
  SearchExtension,
  TabExtension,
  TopSitesExtension,
} from '@omnitab/extensions'

import { ExtensionRegistry } from '../services/extensionRegistry'
import { settingsService } from '../services/settingsService'

// Initialize extension registry
const registry = ExtensionRegistry.getInstance()

// Register all extensions
async function initializeExtensions() {
  try {
    // Register core extension first
    await registry.registerExtension(new CoreExtension())

    // Register feature extensions
    await registry.registerExtension(new TabExtension())
    await registry.registerExtension(new HistoryExtension())
    await registry.registerExtension(new BookmarkExtension())
    await registry.registerExtension(new TopSitesExtension())
    await registry.registerExtension(new SearchExtension())

    // Initialize streaming search after all extensions are registered
    await registry.initializeStreamingSearch()

    // All extensions registered successfully
  }
  catch (_error) {
    // Failed to initialize extensions
  }
}

// Initialize on startup
async function initialize() {
  // Initialize settings service first
  await settingsService.initialize()

  // Then initialize extensions
  await initializeExtensions()
}

initialize()

/**
 * Open popup with proper cleanup
 */
async function openPopup(): Promise<void> {
  try {
    // Set popup for this specific action
    await chrome.action.setPopup({ popup: 'src/popup/index.html' })
    // Open the popup
    await chrome.action.openPopup()
    // Reset popup after a short delay to restore normal behavior
    setTimeout(() => {
      chrome.action.setPopup({ popup: '' })
    }, 100)
  }
  catch (_error) {
    // Settings service failed, but still try to show user feedback
    // This is a rare edge case where both settings and popup fail
  }
}

/**
 * Handle OmniTab toggle based on user preference
 */
async function handleOmniTabToggle(tabId: number): Promise<void> {
  try {
    // Get user's viewMode preference
    const settings = await settingsService.getSettings()
    const viewModePreference = settings.appearance.viewMode

    if (viewModePreference === 'always-popup') {
      // User prefers popup mode - always use popup
      await openPopup()
    }
    else {
      // User prefers in-page mode - try content script with popup fallback
      try {
        await chrome.tabs.sendMessage(tabId, { action: 'toggle-omnitab' })
      }
      catch (_error) {
        // Content script failed - open popup as fallback
        await openPopup()
      }
    }
  }
  catch (_error) {
    // Settings service failed - fallback to popup
    await openPopup()
  }
}

// Listen for extension installation
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    // Open onboarding page on first install
    chrome.tabs.create({
      url: chrome.runtime.getURL('src/onboarding/index.html'),
    })
  }
})

// Listen for keyboard command
chrome.commands.onCommand.addListener((command) => {
  if (command === '_execute_action') {
    // Send message to content script to show the search overlay
    chrome.tabs.query({ active: true, currentWindow: true }, async (tabs) => {
      if (tabs[0]?.id) {
        await handleOmniTabToggle(tabs[0].id)
      }
    })
  }
})

// Also listen for action clicks (when user clicks the extension icon)
chrome.action.onClicked.addListener(async (tab) => {
  if (tab.id) {
    await handleOmniTabToggle(tab.id)
  }
})

// Listen for messages from options page
chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  (async () => {
    try {
      if (message.action === 'get-all-commands') {
        // Get all commands from the registry
        const allCommands = registry.getAllCommands()
        sendResponse({
          success: true,
          data: { commands: allCommands },
        })
      }
      else if (message.action === 'settings-commands-updated') {
        // Refresh the extension registry's enabled commands cache
        // This ensures the background script uses the latest command settings
        await registry.refreshEnabledCommands()
        sendResponse({ success: true })
      }
      else if (message.action === 'settings-get') {
        // Get current settings
        const settings = await settingsService.getSettings()
        sendResponse({
          success: true,
          data: settings,
        })
      }
      else if (message.action === 'settings-update') {
        // Update specific settings section
        await settingsService.updateSettings(message.section, message.settings)
        sendResponse({ success: true })
      }
      else if (message.action === 'settings-set-command-enabled') {
        // Set command enabled state
        await settingsService.setCommandEnabled(
          message.commandId,
          message.enabled,
        )
        sendResponse({ success: true })
      }
      else if (message.action === 'settings-is-command-enabled') {
        // Check if command is enabled
        const isEnabled = await settingsService.isCommandEnabled(
          message.commandId,
        )
        sendResponse({
          success: true,
          data: isEnabled,
        })
      }
      else if (message.action === 'settings-reset') {
        // Reset settings to defaults
        await settingsService.resetSettings()
        sendResponse({ success: true })
      }
      else {
        sendResponse({
          success: false,
          error: 'Unknown action',
        })
      }
    }
    catch (_error) {
      sendResponse({
        success: false,
        error: _error instanceof Error ? _error.message : 'Unknown error',
      })
    }
  })()

  // Return true to indicate we will send a response asynchronously
  return true
})

// Clean up on unload
if (chrome.runtime.onSuspend) {
  chrome.runtime.onSuspend.addListener(() => {
    registry.destroy()
  })
}

export {}
