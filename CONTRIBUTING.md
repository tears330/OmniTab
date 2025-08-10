# Contributing to OmniTab

## Commit Message Convention

We follow the [Conventional Commits](https://www.conventionalcommits.org/) specification to ensure consistent commit messages that can be automatically parsed for changelog generation.

### Format

```
<type>(<scope>): <subject>

[optional body]

[optional footer(s)]
```

### Types

- **feat**: A new feature (→ ✨ New in changelog)
- **fix**: A bug fix (→ 🐞 Fixes in changelog)
- **perf**: Performance improvements (→ 💎 Improvements in changelog)
- **enhance**: Enhancements to existing features (→ 💎 Improvements in changelog)
- **refactor**: Code refactoring (→ 💎 Improvements in changelog)
- **docs**: Documentation only changes
- **style**: Code style changes (formatting, missing semi-colons, etc.)
- **test**: Adding or updating tests
- **build**: Changes to build system or dependencies
- **ci**: Changes to CI/CD configuration
- **chore**: Other changes that don't modify src or test files
- **revert**: Reverts a previous commit

### Scopes

Based on our project structure:

- **extension**: Chrome extension core functionality
- **website**: Marketing website
- **tab**: Tab management features
- **history**: Browser history features
- **bookmark**: Bookmark features
- **topsites**: Top sites features
- **ui**: User interface changes
- **settings**: Settings system
- **search**: Search functionality
- **keyboard**: Keyboard navigation
- **popup**: Extension popup
- **content**: Content script
- **background**: Service worker
- **options**: Options page
- **onboarding**: Onboarding flow

### Subject

- Use the imperative, present tense: "change" not "changed" nor "changes"
- Don't capitalize the first letter
- No dot (.) at the end
- Limit to 50 characters

### Body

- Use the imperative, present tense
- Include motivation for the change and contrast with previous behavior
- Wrap at 72 characters

### Footer

- Reference GitHub issues: `Fixes #123` or `Closes #123`
- Breaking changes: Start with `BREAKING CHANGE:` followed by description

### Examples

#### Feature

```
feat(tab): add multi-tab selection with shift+click

Allow users to select multiple tabs by holding shift and clicking,
similar to file selection in operating systems.

Closes #45
```

#### Bug Fix

```
fix(search): improve fuzzy matching for non-latin characters

The previous implementation didn't properly handle Unicode characters,
causing search to fail for users with non-English keyboards.

Fixes #89
```

#### Performance

```
perf(extension): reduce initial load time by 40%

- Lazy load non-critical modules
- Implement code splitting for routes
- Optimize bundle size with tree shaking
```

#### Breaking Change

```
feat(api): redesign message broker interface

BREAKING CHANGE: The message broker now returns promises instead of using callbacks.
Migration guide available in docs/migration-v2.md
```

## Release Process

We use semantic versioning and automated releases:

### Version Types

- **Patch** (0.0.X): Bug fixes and minor improvements
- **Minor** (0.X.0): New features, backwards compatible
- **Major** (X.0.0): Breaking changes

### Release Commands

```bash
# Dry run (see what would happen)
pnpm release:dry

# Create a patch release (bug fixes)
pnpm release:patch

# Create a minor release (new features)
pnpm release:minor

# Create a major release (breaking changes)
pnpm release:major
```

### What Happens During Release

1. **Version Bump**: Updates package.json versions
2. **Changelog Generation**: Creates changelog from commit messages
3. **Website Update**: Updates changelog on marketing site
4. **Git Operations**: Creates commit and tag
5. **GitHub Release**: Triggers workflow to build and publish

### Automatic Changelog

Your commit messages directly impact the changelog:

- `feat:` commits appear in "✨ New" section
- `fix:` commits appear in "🐞 Fixes" section
- `perf:`, `enhance:`, `refactor:` appear in "💎 Improvements" section
- Other types are hidden from user-facing changelog

## Code Style

We use ESLint with @antfu/eslint-config:

- No semicolons
- Single quotes for strings
- Trailing commas in multi-line structures
- Sorted imports

Run `pnpm lint` before committing to ensure code style compliance.

## Testing

- Write tests for new features
- Ensure all tests pass: `pnpm test`
- Maintain test coverage: `pnpm test:coverage`

## Pull Request Process

1. Fork the repository
2. Create a feature branch from `main`
3. Make your changes following the conventions above
4. Run tests and linting
5. Submit a pull request with a clear description

## Questions?

Open an issue for any questions about contributing!
