import type { JSX } from 'react'

import type { ViewModePreference } from '../../types/settings'

import SettingField from './SettingField'

interface ViewModeCardProps {
  viewMode: ViewModePreference
  onChangeViewMode: (viewMode: ViewModePreference) => void
}

export default function ViewModeCard({
  viewMode,
  onChangeViewMode,
}: ViewModeCardProps): JSX.Element {
  const getViewModeLabel = () => {
    if (viewMode === 'in-page')
      return 'In-page (with popup fallback)'
    return 'Always use popup'
  }

  const handleViewModeChange = (newViewMode: ViewModePreference) => {
    onChangeViewMode(newViewMode);
    // Close dropdown by removing focus from the trigger
    (document.activeElement as HTMLElement)?.blur()
  }

  return (
    <SettingField
      title="Display Mode"
      description="Choose where OmniTab should appear"
      className="relative overflow-visible"
    >
      <div className="dropdown dropdown-end">
        <div
          tabIndex={0}
          role="button"
          className="btn rounded-xl border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-900 shadow-lg hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:hover:bg-gray-700"
        >
          {getViewModeLabel()}
          <svg
            width="12px"
            height="12px"
            className="ml-2 inline-block h-3 w-3 fill-current opacity-60"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 2048 2048"
          >
            <path d="M1799 349l242 241-1017 1017L7 590l242-241 775 775 775-775z" />
          </svg>
        </div>
        <ul className="dropdown-content z-[100] w-64 rounded-box border border-gray-200 bg-white p-2 shadow-2xl dark:border-gray-600 dark:bg-gray-800">
          <li>
            <button
              type="button"
              onClick={() => handleViewModeChange('in-page')}
              className={`btn btn-ghost btn-md w-full justify-start text-gray-900 hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-700 ${viewMode === 'in-page' ? 'bg-gray-100 dark:bg-gray-700' : ''}`}
            >
              <div className="flex flex-col items-start">
                <span>In-page</span>
                <span className="text-xs opacity-60">
                  Uses popup on Chrome pages
                </span>
              </div>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => handleViewModeChange('always-popup')}
              className={`btn btn-ghost btn-md w-full justify-start text-gray-900 hover:bg-gray-100 dark:text-gray-100 dark:hover:bg-gray-700 ${viewMode === 'always-popup' ? 'bg-gray-100 dark:bg-gray-700' : ''}`}
            >
              <div className="flex flex-col items-start">
                <span>Always use popup</span>
                <span className="text-xs opacity-60">
                  Consistent popup experience
                </span>
              </div>
            </button>
          </li>
        </ul>
      </div>
    </SettingField>
  )
}
