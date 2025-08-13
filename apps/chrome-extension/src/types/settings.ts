/**
 * Settings schema and types for OmniTab extension
 */

export type Theme = 'light' | 'dark' | 'system'
export type ViewModePreference = 'in-page' | 'always-popup'

/**
 * Cache configuration for search engines
 */
export interface CacheConfig {
  /** Whether caching is enabled */
  enabled: boolean
  /** Time to live in milliseconds (default: 24 hours) */
  ttl?: number
  /** Maximum number of cache entries (default: 1000) */
  maxSize?: number
}

/**
 * Search engine configuration
 */
export interface SearchEngineConfig {
  /** Whether the search engine is enabled */
  enabled: boolean
  /** Priority in search results (1 = highest) */
  priority: number
  /** Maximum suggestions to show from this engine */
  maxSuggestions: number
  /** Cache configuration */
  cacheConfig?: CacheConfig
}

/**
 * Google-specific search settings
 */
export interface GoogleSearchConfig extends SearchEngineConfig {
  /** Enable safe search filtering */
  safeSearch: boolean
}

/**
 * Search preferences configuration
 */
export interface SearchPreferences {
  /** Search engine configurations */
  engines: {
    google: GoogleSearchConfig
  }
  /** Global search settings */
  globalSettings: {
    /** Enable search suggestions */
    enableSuggestions: boolean
    /** Total maximum suggestions across all engines */
    totalMaxSuggestions: number
    /** API request timeout in milliseconds */
    suggestionTimeout: number
  }
}

/**
 * Appearance settings for the extension
 */
export interface AppearanceSettings {
  /** Theme preference */
  theme: Theme
  /** View mode preference - where to show OmniTab */
  viewMode: ViewModePreference
}

/**
 * Individual command setting
 */
export interface CommandSetting {
  /** Whether the command is enabled */
  enabled: boolean
}

/**
 * Command settings - key-value object where key is command ID
 */
export interface CommandSettings {
  [commandId: string]: CommandSetting
}

/**
 * Complete settings schema
 */
export interface ExtensionSettings {
  appearance: AppearanceSettings
  commands: CommandSettings
  search: SearchPreferences
  /** Settings schema version for migration */
  version: number
}

/**
 * Default settings configuration
 */
export const DEFAULT_SETTINGS: ExtensionSettings = {
  appearance: {
    theme: 'system',
    viewMode: 'in-page',
  },
  commands: {
    // Tab extension commands
    'tab:search': { enabled: true },
    'tab:switch': { enabled: true },
    'tab:close': { enabled: true },
    'tab:duplicate': { enabled: true },
    // History extension commands
    'history:search': { enabled: true },
    'history:open': { enabled: true },
    // Bookmark extension commands
    'bookmark:search': { enabled: true },
    'bookmark:open': { enabled: true },
    // TopSites extension commands
    'topsites:search': { enabled: true },
    'topsites:open': { enabled: true },
    // Core extension commands
    'core:help': { enabled: true },
    'core:reload': { enabled: true },
    // Search extension commands
    'search:web': { enabled: true },
  },
  search: {
    engines: {
      google: {
        enabled: true,
        priority: 1,
        maxSuggestions: 5,
        safeSearch: false,
        cacheConfig: {
          enabled: true,
          ttl: 86400000, // 24 hours
          maxSize: 1000,
        },
      },
    },
    globalSettings: {
      enableSuggestions: true,
      totalMaxSuggestions: 8,
      suggestionTimeout: 3000,
    },
  },
  version: 1,
}

/**
 * Settings storage keys
 */
export const SETTINGS_STORAGE_KEY = 'omnitab_settings'

/**
 * Settings change event types
 */
export type SettingsChangeType = 'appearance' | 'commands' | 'all'

export interface SettingsChangeEvent {
  type: SettingsChangeType
  oldSettings: ExtensionSettings
  newSettings: ExtensionSettings
}

/**
 * Settings validation schema
 */
export interface SettingsValidationSchema {
  appearance: {
    theme: Theme[]
    viewMode: ViewModePreference[]
  }
  commands: {
    [key: string]: {
      enabled: boolean
    }
  }
}

export const SETTINGS_VALIDATION_SCHEMA: SettingsValidationSchema = {
  appearance: {
    theme: ['light', 'dark', 'system'],
    viewMode: ['in-page', 'always-popup'],
  },
  commands: {
    // Validation for any command - must have enabled boolean field
    default: {
      enabled: true,
    },
  },
}
