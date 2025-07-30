import type { JSX } from 'react'

import useShortcut from '../../hooks/useShortcut'

import SettingField from './SettingField'

interface ShortcutCardProps {
  onOpenSettings: () => void
}

export default function ShortcutCard({
  onOpenSettings,
}: ShortcutCardProps): JSX.Element {
  const { shortcutKeys, loading } = useShortcut()

  if (loading) {
    return (
      <SettingField
        title="Keyboard Shortcut"
        description="Quick access to OmniTab from any page"
      >
        <div className="flex items-center gap-2">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
          <span className="text-sm text-gray-500 dark:text-gray-400">
            Loading...
          </span>
        </div>
      </SettingField>
    )
  }
  return (
    <SettingField
      title="Keyboard Shortcut"
      description="Quick access to OmniTab from any page"
    >
      <button
        type="button"
        onClick={onOpenSettings}
        className="flex items-center justify-center gap-2 rounded-lg transition-all duration-200 hover:scale-105 focus:outline-none"
      >
        {shortcutKeys.map((keyInfo, index) => (
          <div
            key={`shortcut-${keyInfo.key}-${keyInfo.isModifier ? 'mod' : 'primary'}`}
            className="flex items-center gap-2"
          >
            <kbd
              className={`inline-flex items-center rounded-lg border px-3 py-2 text-sm font-bold shadow-md ${
                keyInfo.isPrimary
                  ? 'border-blue-400 bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg'
                  : 'border-gray-300 bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 dark:border-gray-500 dark:from-gray-700 dark:to-gray-600 dark:text-gray-200'
              }`}
            >
              {keyInfo.key}
            </kbd>
            {index < shortcutKeys.length - 1 && (
              <span className="text-lg font-light text-gray-400 dark:text-gray-500">
                +
              </span>
            )}
          </div>
        ))}
      </button>
    </SettingField>
  )
}
