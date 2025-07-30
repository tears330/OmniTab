/**
 * Hook for managing dynamic placeholder text in the search input
 */
import { useEffect, useState } from 'react'

import { useOmniTabStore } from '../stores/omniTabStore'

interface PlaceholderTip {
  text: string
}

const COMMAND_TIPS: PlaceholderTip[] = [
  { text: 'Try "t design" to pinpoint specific tabs' },
  { text: 'Try "h recipe" to unearth past searches' },
  { text: 'Try "b api" to instantly access saved links' },
  { text: 'Try ">commands" to see all available actions' },
  { text: 'Try "?" for a full list of shortcuts' },
]

const STATIC_TIPS: PlaceholderTip[] = [
  { text: 'Search tabs, history, or type ? for help' },
]

export default function useDynamicPlaceholder() {
  const { isOpen, isFirstRun } = useOmniTabStore()
  const [currentTip, setCurrentTip] = useState<PlaceholderTip>(STATIC_TIPS[0])

  useEffect(() => {
    // Only generate a new tip when OmniTab opens
    if (!isOpen)
      return

    const generateDynamicTip = (): PlaceholderTip => {
      if (isFirstRun) {
        // Show welcome message on first run
        return STATIC_TIPS[0]
      }
      // Weighted selection between command and static tips
      const random = Math.random()
      if (random < 0.3) {
        return COMMAND_TIPS[Math.floor(Math.random() * COMMAND_TIPS.length)]
      }
      return STATIC_TIPS[Math.floor(Math.random() * STATIC_TIPS.length)]
    }

    // Set tip only when OmniTab opens
    // eslint-disable-next-line react-hooks-extra/no-direct-set-state-in-use-effect
    setCurrentTip(generateDynamicTip())
  }, [isFirstRun, isOpen])

  return currentTip.text
}
