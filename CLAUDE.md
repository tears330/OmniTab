# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

OmniTab is a keyboard-first Chrome extension that provides a Spotlight-like interface for searching and managing browser tabs, history, bookmarks, and top sites. Built with Nx monorepo, TypeScript, React, Vite, and Tailwind CSS.

### Tech Stack

- **Monorepo**: Nx for build caching and task orchestration
- **Extension Build**: Vite with CRXJS plugin
- **Website Build**: Astro with React integration
- **Frontend**: React 19.1 + TypeScript (strict mode)
- **State**: Zustand for global state management
- **Styling**: Tailwind CSS + DaisyUI (`darkMode: ['class', '[data-theme="dark"]']`)
- **Testing**: Jest + React Testing Library
- **Linting**: ESLint with @antfu/eslint-config
- **Utilities**: es-toolkit (prefer over lodash)
- **Icons**: FontAwesome for website icons

### Project Structure

```
omnitab/
├── apps/
│   ├── chrome-extension/  # Chrome extension
│   │   ├── src/
│   │   │   ├── background/    # Service worker
│   │   │   ├── content/       # Content scripts
│   │   │   ├── popup/         # Extension popup
│   │   │   ├── options/       # Settings page
│   │   │   ├── onboarding/    # Welcome flow
│   │   │   ├── services/      # Core services
│   │   │   ├── stores/        # Zustand stores
│   │   │   ├── components/    # React components
│   │   │   ├── hooks/         # Custom hooks
│   │   │   ├── utils/         # Utilities
│   │   │   └── types/         # TypeScript types
│   │   └── dist/              # Build output
│   └── website/           # Marketing website
│       ├── src/
│       │   ├── components/    # React + Astro components
│       │   ├── pages/         # Astro pages
│       │   ├── config/        # Site configuration
│       │   └── utils/         # Utilities
│       └── public/            # Static assets
├── libs/
│   └── extensions/        # Modular extensions library
│       ├── src/
│       │   ├── core/      # System commands
│       │   ├── tab/       # Tab management
│       │   ├── history/   # Browser history
│       │   ├── bookmark/  # Bookmarks
│       │   └── topsites/  # Most visited sites
│       └── package.json   # @omnitab/extensions
├── scripts/
│   └── release.ts         # Automated release script
├── .github/
│   └── workflows/
│       └── release.yml    # GitHub Actions release workflow
├── CHANGELOG.md           # Auto-generated changelog
├── CONTRIBUTING.md        # Contribution guidelines
└── nx.json                # Nx configuration
```

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              FRONTEND (Content Script / Popup)              │
├─────────────────────────────────────────────────────────────────────────────┤
│  ┌─────────────────┐    ┌─────────────────────────────────────────────────┐ │
│  │   omniTabStore  │    │              React Components                   │ │
│  │                 │    │  ┌─────────────┐  ┌─────────────┐               │ │
│  │ • results[]     │◄───┤  │ SearchInput │  │ ResultsList │               │ │
│  │ • loading       │    │  └─────────────┘  └─────────────┘               │ │
│  │ • activeCommand │    │                                                 │ │
│  │   (Command obj) │    │  Shows active command indicator (e.g., "Tab")  │ │
│  └─────────────────┘    └─────────────────────────────────────────────────┘ │
│           │                                                                  │
│           ▼ contentMessageBroker / popupMessageBroker                       │
└───────────┼──────────────────────────────────────────────────────────────────┘
            │
            │ { query: "t " } (preserves spaces for alias parsing)
            │
┌───────────▼──────────────────────────────────────────────────────────────────┐
│                           BACKEND (Service Worker)                          │
├─────────────────────────────────────────────────────────────────────────────┤
│                │ backgroundMessageBroker (Multi-Frontend Support)           │
│                ▼                                                             │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │                         CoreExtension                                   │ │
│  │  ┌─────────────────────┐                                               │ │
│  │  │  PERFORM_SEARCH     │──┐                                            │ │
│  │  │  (entry point)      │  │                                            │ │
│  │  └─────────────────────┘  │                                            │ │
│  │           │               │                                             │ │
│  │           ▼               │                                             │ │
│  │  ┌─────────────────────┐  │  ┌─────────────────────────────────────────┐ │
│  │  │ core/actions.ts     │  │  │            Other Commands               │ │
│  │  │ performSearch()     │  │  │ • HELP, RELOAD, GET_COMMANDS           │ │
│  │  └─────────────────────┘  │  └─────────────────────────────────────────┘ │
│  └───────────────────────────┼─────────────────────────────────────────────┘ │
│                              │                                               │
│                              ▼                                               │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │                      ExtensionRegistry                                  │ │
│  │  ┌─────────────────────────────────────────────────────────────────┐   │ │
│  │  │  🌊 STREAMING SEARCH PIPELINE                                   │   │ │
│  │  │  ┌─────────────────────────────────────────────────────────────┐│   │ │
│  │  │  │ 1. StreamingSearchService (RxJS Observables)              ││   │ │
│  │  │  │ 2. Debounced query processing (300ms)                     ││   │ │
│  │  │  │ 3. Alias parsing & command detection                      ││   │ │
│  │  │  │ 4. Multi-extension parallel search                        ││   │ │
│  │  │  │ 5. Real-time result aggregation                           ││   │ │
│  │  │  │ 6. Time-windowed delivery (50ms fast, 1500ms cutoff)      ││   │ │
│  │  │  │ 7. Return: { results[], activeCommand }                   ││   │ │
│  │  │  └─────────────────────────────────────────────────────────────┘│   │ │
│  │  └─────────────────────────────────────────────────────────────────┘   │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                              │                                               │
│                              ▼ RxJS Observable Stream                        │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │                   🏗️ StreamingSearchService                             │ │
│  │  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐       │ │
│  │  │TabExtension │ │HistoryExt   │ │ BookmarkExt │ │ TopSitesExt │  ...  │ │
│  │  │             │ │             │ │             │ │             │       │ │
│  │  │📡 Observable│ │📡 Observable│ │📡 Observable│ │📡 Observable│       │ │
│  │  │or Promise   │ │or Promise   │ │or Promise   │ │or Promise   │       │ │
│  │  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘       │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
│                              │                                               │
│                              ▼                                               │
│  ┌─────────────────────────────────────────────────────────────────────────┐ │
│  │                         Chrome APIs                                     │ │
│  │         chrome.tabs • chrome.history • chrome.bookmarks                │ │
│  └─────────────────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────────────────┘

Key Benefits:
🌊 **Stream-Based Architecture:**
• RxJS Observables for real-time, reactive search results
• Debounced input processing (300ms) with race condition protection
• Time-windowed result delivery (50ms fast window, 1500ms cutoff)
• Multi-frontend streaming support (all tabs receive updates)
• Optimized performance with structured logging (perfLogger)

🏗️ **Simplified State Management:**
• Single activeCommand object (vs separate extensionId/commandId strings)
• Backend-first command detection and propagation
• Eliminated complex result post-processing logic
• Reduced MessageBroker payload complexity

🚀 **Enhanced Performance:**
• Parallel extension search execution
• Latest-only result aggregation (no accumulation)
• Automatic cleanup of disconnected frontends
• Query trimming fix preserves alias parsing ("t " vs "t")
```

## Core Architecture Principles

### 1. Service Worker Handles Business Logic

All business logic, data processing, and Chrome API interactions happen in the service worker. The frontend is purely presentational.

### 2. Backend-First Stream-Based Search Architecture

All search operations are centralized in the service worker using RxJS Observables for real-time, reactive results:

```typescript
// Backend streaming search pipeline (service worker)
setupDebouncedSearchPipeline(): Observable<{ results: SearchResult[], activeCommand?: Command }> {
  return this.searchSubject.pipe(
    debounceTime(300),                    // Debounced input processing
    switchMap(query => executeSearch),    // Race condition protection
    share()                               // Multiple subscribers support
  )
}
```

**Backend-First Principles**:

- **All Logic in Service Worker** - Command parsing, extension coordination, result processing
- **Frontend Sends Query Only** - No command state or business logic in frontend
- **Single Source of Truth** - Backend manages enabled commands and active command detection
- **Streaming Results** - Backend streams processed results to all active frontends

**Key Components**:

- **StreamingSearchService** - Backend RxJS-based reactive search orchestration
- **Multi-Frontend Broadcasting** - Backend `Map<string, { source, tabId }>` supports all active tabs/popups
- **Backend Command Detection** - Alias parsing and `activeCommand` determination in service worker
- **Performance Logging** - Backend structured tracking with `perfLogger.time()` and `perfLogger.trace()`

**Benefits**:

- 🌊 Real-time results as extensions complete (no waiting for slowest)
- 🚀 Parallel execution with `Observable.merge()` and race condition protection
- 🏗️ Simplified frontend state with single `activeCommand?: Command` object from backend
- 🔧 Backend query preservation for alias parsing ("t " not trimmed to "t")

### 3. Message-Based Communication

Frontend and backend communicate through a message broker system:

- **Frontend**: Uses `contentMessageBroker` (content script) or `popupMessageBroker` (popup)
- **Backend**: Uses `backgroundMessageBroker` in service worker
- **Search Flow**: `getContentBroker()`/`getPopupBroker()` → `backgroundMessageBroker` → Extensions
- **Settings**: Use `settingsBroker` for frontend, `settingsService` for backend

### 4. Extension-Based Architecture

Features are organized as pluggable extensions in the extensions library:

```
libs/extensions/src/
├── core/      # System commands (help, reload, search coordination)
├── tab/       # Tab management
├── history/   # Browser history
├── bookmark/  # Bookmarks
└── topsites/  # Most visited sites
```

Import from: `@omnitab/extensions`

Each extension follows this structure:

- `extension.ts` - Main class extending BaseExtension
- `constants.ts` - Enums and constants
- `actions.ts` - Action functions (following best practices)
- `index.ts` - Module exports

**Core Extension Special Role**: The core extension handles system-wide operations:

- `PERFORM_SEARCH` - Coordinates search across all extensions via ExtensionRegistry
- `HELP` - Opens help documentation
- `RELOAD` - Reloads extension registry
- `GET_COMMANDS` - Returns available commands for system introspection

### 5. Frontend Action Pattern

Backend can instruct frontend to perform UI actions:

```typescript
// Backend returns action
return {
  success: true,
  data: {
    action: 'COPY_TO_CLIPBOARD',
    text: markdownText,
  },
};

// Frontend executes action
handleFrontendAction(action); // Returns whether to keep overlay open
```

## Development Commands

```bash
# Development (All Projects)
pnpm dev              # Run extension and website in parallel
pnpm build            # Build all projects
pnpm lint             # Lint all projects
pnpm test             # Test all projects
pnpm test:watch       # Watch mode for all tests
pnpm test:coverage    # Coverage report for all projects

# Chrome Extension
pnpm dev:extension    # Hot reload extension development
pnpm build:extension  # Build extension
pnpm lint:extension   # Lint extension
pnpm test:extension   # Test extension
pnpm preview:extension # Preview extension build

# Website
pnpm dev:website      # Start website dev server
pnpm build:website    # Build website
pnpm lint:website     # Lint website
pnpm preview:website  # Preview website build

# Libraries
pnpm build:libs       # Build extensions library
pnpm lint:libs        # Lint extensions library
pnpm test:libs        # Test extensions library

# Nx Commands
pnpm graph            # View dependency graph
pnpm affected:build   # Build affected projects
pnpm affected:test    # Test affected projects
pnpm affected:lint    # Lint affected projects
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

**Backend-First Stream-Based Architecture**: All search operations are centralized in the service worker using RxJS Observables for real-time, reactive results.

- **Backend-Controlled Streaming Flow**:
  1. Frontend sends query updates via `MessageBroker` (preserves "t " for alias parsing)
  2. **Backend** `StreamingSearchService` processes with debounced pipeline (300ms)
  3. **Backend** alias parsing detects active commands (`parseCommandWithNonSpace()`)
  4. **Backend** parallel extension search execution via `Observable.merge()`
  5. **Backend** time-windowed result delivery (50ms fast, 1500ms cutoff)
  6. **Backend** streams results to all active frontends with `{ results[], activeCommand }`

- **Backend-Only Logic**: All command detection, extension coordination, and result processing in service worker
- **Performance**:
  - Backend structured logging with `perfLogger.time()` and `perfLogger.trace()`
  - Backend latest-only result aggregation (no accumulation overhead)
  - Backend race condition protection via `switchMap()`
- **Multi-Frontend Support**: Backend broadcasts to all active tabs/popups simultaneously
- **Enhanced UX**: Results appear as extensions complete (no waiting for slowest)

### Settings Management

Backend (service worker):

```typescript
import { settingsService } from '@/services/settingsService';

const settings = await settingsService.getSettings();
```

Frontend (content/options):

```typescript
import { useSettings } from '@/hooks/useSettings';

const { settings, updateTheme } = useSettings();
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

### Automated Release Flow

We use semantic versioning with automated changelog generation from conventional commits:

```bash
# Release Commands
pnpm release:dry      # Preview changes without committing
pnpm release:patch    # Bug fixes (0.0.X)
pnpm release:minor    # New features (0.X.0)
pnpm release:major    # Breaking changes (X.0.0)
```

### What Happens During Release

1. **Version Update**: Bumps version in all package.json files
2. **Changelog Generation**: Creates changelog from conventional commits
3. **Website Update**: Updates `apps/website/public/changelog.json`
4. **Git Operations**: Creates release commit and tag
5. **GitHub Actions**: Tag triggers workflow to build and publish

### Commit Convention

Follow [Conventional Commits](https://www.conventionalcommits.org/) for automatic changelog generation:

```
<type>(<scope>): <subject>
```

**Types → Changelog Sections:**

- `feat` → ✨ New
- `fix` → 🐞 Fixes
- `perf`, `enhance`, `refactor` → 💎 Improvements
- `docs` → 📚 Documentation (included in changelog)
- `style`, `test`, `build`, `ci`, `chore` → Not in user changelog

**Scopes:** extension, tab, history, bookmark, website, settings, search, etc.

**Example:**

```bash
feat(tab): add multi-tab selection with shift+click
fix(search): improve fuzzy matching for non-latin characters
```

See `CONTRIBUTING.md` for detailed commit guidelines.

## Important Implementation Notes

### Chrome Extension Specifics

- Manifest V3 with service worker
- Permissions: tabs, history, bookmarks, favicon, topSites, storage
- Web accessible resources for fonts and icons
- Shadow DOM for style isolation in content scripts

### Website Specifics

- Astro framework with React components
- Static site generation for optimal performance
- Tailwind CSS v4 with custom animations
- FontAwesome icons for UI elements
- Responsive design with mobile-first approach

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

### Search Architecture Details

**Streaming Components**:

- `StreamingSearchService` - RxJS-based reactive search orchestration
- `ExtensionRegistry.initializeStreamingSearch()` - Coordinates streaming setup
- `SearchResultProcessor.processAndSort()` - Result processing and deduplication
- `BackgroundMessageBroker` - Multi-frontend result broadcasting

**Frontend Integration**:

- `omniTabStore` - Simplified state with single `activeCommand?: Command`
- `contentMessageBroker.updateSearchQuery()` - Query streaming without trimming
- `getSearchResults()` Observable subscription for real-time updates

**Stream Pipeline Architecture**:

```typescript
// Query Input → Debounce → Parse → Search → Aggregate → Deliver
searchSubject
  .pipe(debounceTime(300)) // User typing pause
  .pipe(switchMap(executeSearch)) // Cancel previous searches
  .pipe(share()); // Multi-subscriber support
```

**Performance Optimizations**:

- Time-windowed delivery prevents UI blocking
- Latest-only result maps reduce memory overhead
- Structured performance logging with perfLogger
- Multi-frontend broadcasting eliminates tab-switch issues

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

- **Backend-First Stream-Based Search**: All search logic in service worker using RxJS Observables
- **Frontend Sends Query Only**: No command state or business logic in frontend
- **Backend Streams Results**: Service worker coordinates extensions and streams to all frontends
- Multi-frontend message broker supports simultaneous tab/popup updates
- Backend query preservation essential for alias parsing ("t " not "t")
- Backend structured logging with `perfLogger.time()` and `perfLogger.trace()`
- Follow eslint rules (no semicolons!)
- Extract logic to actions.ts following best practices
- Test backend streaming architecture and multi-frontend scenarios
- The project uses `pnpm` as package manager

## Commit Rules for AI Assistants

When making commits, YOU MUST follow the conventional commit format:

### Required Format

```
<type>(<scope>): <subject>
```

### Common Commit Types for Your Work

Refer to 'commitlint.config.js' to generate the appropriate commit messages.

**Feature Implementation:**

Only new feature implementations should use `feat`.

```bash
feat(extension): implement dark mode toggle
feat(tab): add keyboard shortcut for tab grouping
feat(search): integrate advanced fuzzy search algorithm
```

**Bug Fixes:**

```bash
fix(popup): resolve ESC key not closing popup window
fix(settings): correct theme persistence issue
fix(search): handle special characters in search query
```

**Improvements & Optimizations:**

```bash
perf(search): optimize search index building
enhance(ui): improve loading state animations
refactor(settings): simplify settings service architecture
```

**Documentation:**

```bash
docs: update README with new features
docs(api): add message broker documentation
docs: clarify commit convention in CONTRIBUTING.md
```

**Maintenance:**

```bash
chore: update dependencies
chore(deps): bump vite to latest version
test(tab): add unit tests for tab manager
style: format code with prettier
```

### Rules You MUST Follow

1. **Always use conventional commits** - Every commit must follow the format
2. **Use appropriate scope** - Match the area you're modifying (extension, tab, history, etc.)
3. **Write clear subjects** - Be specific about what changed
4. **Use present tense** - "add" not "added", "fix" not "fixed"
5. **No period at end** - Don't end the subject with a period
6. **Lowercase subject** - Start with lowercase letter
7. **Under 50 characters** - Keep subject line concise

### Breaking Changes

If making breaking changes, include in the commit body:

```bash
feat(api): redesign message broker interface

BREAKING CHANGE: The message broker now returns promises instead of callbacks
```

### Multi-line Commits

For complex changes:

```bash
fix(search): improve fuzzy matching for non-latin characters

The previous implementation didn't properly handle Unicode characters,
causing search to fail for users with non-English keyboards.

Fixes #89
```

**IMPORTANT**: These commit messages directly generate the user-facing changelog. Write them as if explaining to end users what changed and why it matters to them.

- We don't need to mention too many implementation details; let's focus on the key changes in the pull request.

<!-- nx configuration start-->
<!-- Leave the start & end comments to automatically receive updates. -->

# General Guidelines for working with Nx

- When running tasks (for example build, lint, test, e2e, etc.), always prefer running the task through `nx` (i.e. `nx run`, `nx run-many`, `nx affected`) instead of using the underlying tooling directly
- You have access to the Nx MCP server and its tools, use them to help the user
- When answering questions about the repository, use the `nx_workspace` tool first to gain an understanding of the workspace architecture where applicable.
- When working in individual projects, use the `nx_project_details` mcp tool to analyze and understand the specific project structure and dependencies
- For questions around nx configuration, best practices or if you're unsure, use the `nx_docs` tool to get relevant, up-to-date docs. Always use this instead of assuming things about nx configuration
- If the user needs help with an Nx configuration or project graph error, use the `nx_workspace` tool to get any errors

<!-- nx configuration end-->
