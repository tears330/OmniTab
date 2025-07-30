import { useEffect, useState } from 'react'

interface ShortcutKey {
  key: string
  isModifier: boolean
  isPrimary?: boolean
}

interface UseShortcutReturn {
  shortcut: string
  shortcutKeys: ShortcutKey[]
  loading: boolean
}

function parseShortcut(shortcut: string): ShortcutKey[] {
  if (!shortcut)
    return []

  // Handle symbol-based shortcuts like "⇧⌘K" or text-based like "Shift+Command+K"
  let keys: string[] = []

  if (shortcut.includes('+')) {
    // Text-based format: "Shift+Command+K"
    keys = shortcut.split('+').map(k => k.trim())
  }
  else {
    // Symbol-based format: "⇧⌘K"
    const symbolMap: Record<string, string> = {
      '⇧': 'Shift',
      '⌘': '⌘',
      '⌃': 'Ctrl',
      '⌥': 'Alt',
      '⊞': 'Win',
    }

    // Split the string into individual characters and map symbols
    const chars = Array.from(shortcut)
    const mappedKeys: string[] = []
    let remainingChars = ''

    chars.forEach((char) => {
      if (symbolMap[char]) {
        if (remainingChars) {
          mappedKeys.push(remainingChars)
          remainingChars = ''
        }
        mappedKeys.push(symbolMap[char])
      }
      else {
        remainingChars += char
      }
    })

    if (remainingChars) {
      mappedKeys.push(remainingChars)
    }

    keys = mappedKeys
  }

  // Normalize key names
  const normalizedKeys = keys.map((key) => {
    if (key === 'Command')
      return '⌘'
    if (key === 'Ctrl')
      return 'Ctrl'
    if (key === 'Shift')
      return 'Shift'
    if (key === 'Alt')
      return 'Alt'
    if (key === 'Win')
      return 'Win'
    return key
  })

  // Separate modifiers from primary key
  const modifiers: string[] = []
  const primaryKeys: string[] = []

  normalizedKeys.forEach((key) => {
    if (['⌘', 'Ctrl', 'Shift', 'Alt', 'Win'].includes(key)) {
      modifiers.push(key)
    }
    else {
      primaryKeys.push(key)
    }
  })

  // Sort modifiers in standard order: Ctrl/Cmd → Shift → Alt → Win
  const modifierOrder = ['Ctrl', '⌘', 'Shift', 'Alt', 'Win']
  const sortedModifiers = modifiers.sort(
    (a, b) => modifierOrder.indexOf(a) - modifierOrder.indexOf(b),
  )

  // Combine sorted modifiers with primary keys
  const orderedKeys = [...sortedModifiers, ...primaryKeys]

  return orderedKeys.map((key, index) => {
    const isLastKey = index === orderedKeys.length - 1
    return {
      key,
      isModifier: !isLastKey,
      isPrimary: isLastKey,
    }
  })
}

const REFRESH_INTERVAL = 2000 // Refresh every 2 seconds

export default function useShortcut(): UseShortcutReturn {
  const [shortcut, setShortcut] = useState<string>('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadShortcut = async () => {
      try {
        setLoading(true)
        if (typeof chrome !== 'undefined' && chrome.commands) {
          const commands = await chrome.commands.getAll()
          const executeActionCommand = commands.find(
            cmd => cmd.name === '_execute_action',
          )
          if (executeActionCommand?.shortcut) {
            setShortcut(executeActionCommand.shortcut)
          }
          else {
            // Fallback to default shortcut if none is set
            setShortcut('Ctrl+Shift+K')
          }
        }
        else {
          // Fallback for non-extension environment
          setShortcut('Ctrl+Shift+K')
        }
      }
      catch (_error) {
        // Fallback on error
        setShortcut('Ctrl+Shift+K')
      }
      finally {
        setLoading(false)
      }
    }

    // Load immediately
    loadShortcut()

    // Set up interval for auto-refresh
    const intervalId = setInterval(loadShortcut, REFRESH_INTERVAL)

    // Cleanup interval on unmount
    return () => clearInterval(intervalId)
  }, [])

  const shortcutKeys = parseShortcut(shortcut)

  return {
    shortcut,
    shortcutKeys,
    loading,
  }
}
