# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

OmniTab is a keyboard-first Chrome extension that provides a Spotlight-like interface for searching and managing browser tabs, history, bookmarks, and top sites. Built with Nx monorepo, TypeScript, React, Vite, and Tailwind CSS.

### Tech Stack

- **Monorepo**: Nx for build caching and task orchestration
- **Build**: Vite with CRXJS plugin
- **Frontend**: React 19.1 + TypeScript (strict mode)
- **State**: Zustand for global state management
- **Styling**: Tailwind CSS + DaisyUI (`darkMode: ['class', '[data-theme="dark"]']`)
- **Testing**: Jest + React Testing Library
- **Linting**: ESLint with @antfu/eslint-config
- **Utilities**: es-toolkit (prefer over lodash)

### Project Structure

```
omnitab/
├── apps/chrome-extension/ # Chrome extension
│   ├── src/
│   │   ├── background/    # Service worker
│   │   ├── content/       # Content scripts
│   │   ├── popup/         # Extension popup
│   │   ├── options/       # Settings page
│   │   ├── onboarding/    # Welcome flow
│   │   ├── services/      # Core services
│   │   ├── stores/        # Zustand stores
│   │   ├── components/    # React components
│   │   ├── hooks/         # Custom hooks
│   │   ├── utils/         # Utilities
│   │   └── types/         # TypeScript types
│   └── dist/              # Build output
├── libs/
│   ├── extensions/        # Modular extensions library
│   │   ├── src/
│   │   │   ├── core/      # System commands
│   │   │   ├── tab/       # Tab management
│   │   │   ├── history/   # Browser history
│   │   │   ├── bookmark/  # Bookmarks
│   │   │   └── topsites/  # Most visited sites
│   │   └── package.json   # @omnitab/extensions
└── nx.json                # Nx configuration
```

## Core Architecture Principles

### 1. Service Worker Handles Business Logic

All business logic, data processing, and Chrome API interactions happen in the service worker. The frontend is purely presentational.

### 2. Message-Based Communication

Frontend and backend communicate through a message broker system:

- Frontend sends requests via `MessageBroker`
- Backend processes and returns responses
- Settings use `settingsBroker` for frontend, `settingsService` for backend

### 3. Extension-Based Architecture

Features are organized as pluggable extensions in the extensions library:

```
libs/extensions/src/
├── core/      # System commands (help, reload)
├── tab/       # Tab management
├── history/   # Browser history
├── bookmark/  # Bookmarks
└── topsites/  # Most visited sites
```

Import from: `@omnitab/extensions`

Each extension follows this structure:

- `extension.ts` - Main class extending BaseExtension
- `constants.ts` - Enums and constants
- `actions.ts` - Action functions
- `index.ts` - Module exports

### 4. Frontend Action Pattern

Backend can instruct frontend to perform UI actions:

```typescript
// Backend returns action
return {
  success: true,
  data: {
    action: 'COPY_TO_CLIPBOARD',
    text: markdownText,
  },
}

// Frontend executes action
handleFrontendAction(action) // Returns whether to keep overlay open
```

## Development Commands

```bash
# Development
pnpm dev              # Hot reload development
pnpm lint             # Run ESLint
pnpm test             # Run tests
pnpm test:watch       # Watch mode
pnpm test:coverage    # Coverage report

# Production
pnpm build            # Build extension
pnpm preview          # Preview build

# Nx Commands
pnpm nx graph         # View dependency graph
pnpm affected:build   # Build affected projects
pnpm affected:test    # Test affected projects
```

## Code Style Guide

### ESLint Configuration

Using @antfu/eslint-config with flat config:

- **No semicolons** - Enforced by ESLint
- **Single quotes** - For strings
- **Trailing commas** - In multi-line structures
- **Auto imports** - Sorted and unused removed
- **Underscore prefix** - For unused vars (`_error`)

### TypeScript Conventions

- Path aliases: `@/*` → `apps/chrome-extension/src/*`
- Strict mode enabled
- No `any` types in production code
- Individual function exports (not classes)

### React Best Practices

- Functional components only
- Custom hooks for logic extraction
- Zustand for state management
- Direct store usage (`useOmniTabStore`)

## Key Features Implementation

### Keyboard Navigation

- **Open**: `Ctrl/Cmd+Shift+K`
- **Navigate**: Arrow keys or `Ctrl+N/P` (Emacs)
- **Execute**: `Enter` (primary), `Ctrl/Cmd+K` (menu)
- **Close**: `Escape`

### Search System

- **Command Parsing**: `parseCommand()` extracts command and search term
- **Fuzzy Matching**: Fuse.js with intelligent scoring
- **Category Filters**: Prefixes like "tab", "history", "bookmark"
- **Priority**: Tabs > History > Bookmarks > Top Sites

### Settings Management

Backend (service worker):

```typescript
import { settingsService } from '@/services/settingsService'

const settings = await settingsService.getSettings()
```

Frontend (content/options):

```typescript
import { useSettings } from '@/hooks/useSettings'

const { settings, updateTheme } = useSettings()
```

### Popup Mode

- Dynamic selection based on page compatibility
- User preference: "in-page" or "always-popup"
- Same functionality in both modes
- ESC properly closes popup window

## Testing Guidelines

- **Coverage**: All major components have tests
- **Chrome APIs**: Mock with Jest
- **React Components**: Use React Testing Library
- **Settings**: Test both service and broker
- **Edge Cases**: Service worker contexts, storage failures

## Release Process

1. Create release branch: `git checkout -b release/v<VERSION>`
2. Bump version: `pnpm version patch|minor|major`
3. Create PR: `gh pr create --title "Release v<VERSION>"`
4. Merge and tag for automated release

## Important Implementation Notes

### Chrome Extension Specifics

- Manifest V3 with service worker
- Permissions: tabs, history, bookmarks, favicon, topSites, storage
- Web accessible resources for fonts and icons
- Shadow DOM for style isolation in content scripts

### Performance Optimizations

- Nx build caching
- Debounced search (300ms)
- es-toolkit for optimized utilities
- Tree-shakeable imports

### Development Tips

- Use `pnpm affected:*` for faster builds
- Check `windowUtils` for context detection
- Dev mode shows "➡️ Dev" indicator
- Run `pnpm lint` before committing

## Common Patterns

### Creating New Extensions

1. Create directory under `libs/extensions/src/`
2. Implement required files (extension.ts, constants.ts, etc.)
3. Register in `libs/extensions/src/index.ts`
4. Add to background script initialization
5. Import from `@omnitab/extensions`

### Adding Frontend Actions

1. Define action interface in types
2. Return action from extension method
3. Handle in `omniTabStore.handleFrontendAction()`
4. Specify overlay behavior (keep open/close)

### Working with Settings

1. Define schema in `types/settings.ts`
2. Use `settingsService` in backend
3. Use `useSettings` hook in frontend
4. Add tests for both contexts

---

**Remember**:

- Business logic in service worker
- Frontend is presentation only
- Use message broker for communication
- Follow eslint rules (no semicolons!)
- Test edge cases
