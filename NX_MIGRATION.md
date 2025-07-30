# Nx Migration Guide

## Overview

OmniTab has been successfully migrated to an Nx monorepo structure. This provides better build caching, task orchestration, and prepares the codebase for adding a website and shared libraries.

## New Structure

```
omnitab/
├── apps/
│   └── extension/        # Chrome extension (moved from root)
├── libs/
│   └── shared/
│       └── types/        # Shared TypeScript types
├── dist/                 # Build outputs
├── nx.json              # Nx configuration
├── tsconfig.base.json   # Base TypeScript config
└── package.json         # Root package with Nx scripts
```

## Commands

All previous commands now use Nx:

```bash
# Development
pnpm dev                 # or: nx serve extension

# Build
pnpm build              # or: nx build extension

# Test
pnpm test               # or: nx test extension
pnpm test:coverage      # or: nx test extension --coverage

# Lint
pnpm lint               # or: nx lint extension

# Nx-specific commands
pnpm nx graph           # View dependency graph
pnpm affected:build     # Build only affected projects
pnpm affected:test      # Test only affected projects
pnpm affected:lint      # Lint only affected projects
```

## Key Changes

1. **Extension Location**: The Chrome extension now lives in `apps/extension/`
2. **Build Output**: Builds output to `dist/apps/extension/`
3. **Shared Libraries**: Can now create shared code in `libs/`
4. **Caching**: Nx caches build, test, and lint results for faster CI/CD
5. **Affected Commands**: Only rebuild/test what changed

## Adding New Projects

### Add a new app (e.g., website):
```bash
# Create directory
mkdir -p apps/website

# Add project.json
# Configure build tools
```

### Add a shared library:
```bash
# Create directory
mkdir -p libs/shared/new-lib

# Add project.json
# Export from index.ts
```

## Using Shared Libraries

Import shared code using the configured paths:

```typescript
// In apps/extension/src/some-file.ts
import { Feature } from '@omnitab/shared-types';
```

## Benefits

- ✅ Incremental builds
- ✅ Task caching
- ✅ Parallel execution
- ✅ Dependency graph visualization
- ✅ Affected commands for CI/CD
- ✅ Ready for multiple apps (extension + website)
- ✅ Code sharing between projects

## Next Steps

1. Add website app for GitHub Pages
2. Extract more shared code to libraries
3. Set up Nx Cloud for distributed caching (optional)
4. Update CI/CD to use affected commands