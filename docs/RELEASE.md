# Release Process

This document describes the release process for the OmniTab Chrome Extension.

## Overview

The release process uses Nx Release to manage versioning, changelog generation, and GitHub releases. The extension follows semantic versioning (MAJOR.MINOR.PATCH).

## Release Types

- **Patch** (x.x.X): Bug fixes and minor improvements
- **Minor** (x.X.x): New features that are backwards compatible
- **Major** (X.x.x): Breaking changes or significant updates
- **Prerelease**: Beta or alpha versions for testing

## Release Commands

All releases affect all projects (chrome-extension, website, extensions) together:

```bash
# Release all projects together
pnpm release                  # Interactive release for all projects
pnpm release:patch           # Patch version for all projects
pnpm release:minor           # Minor version for all projects
pnpm release:major           # Major version for all projects
pnpm release:beta            # Beta version for all projects
```

## Manual Release Process

### 1. Prepare for Release

Ensure you're on the main branch with a clean working directory:

```bash
git checkout main
git pull origin main
git status  # Should show no changes
```

### 2. Run Tests and Linting

```bash
pnpm test:extension
pnpm lint:extension
```

### 3. Create Release

Run the release script:

```bash
./scripts/release-extension.sh [patch|minor|major|prerelease]
```

This script will:

1. Run tests and linting
2. Bump the version in `package.json`
3. Build the extension
4. Create a ZIP package in `releases/`
5. Generate/update changelog
6. Create git commit and tag
7. Push to GitHub
8. Create GitHub release with the ZIP file

### 4. Chrome Web Store Submission

After the GitHub release is created:

1. Download the ZIP file from the GitHub release
2. Go to [Chrome Web Store Developer Dashboard](https://chrome.google.com/webstore/developer/dashboard)
3. Select the OmniTab extension
4. Click "Package" → "Upload new package"
5. Upload the ZIP file
6. Update the store listing if needed
7. Submit for review

## GitHub Actions Automated Release

The repository includes a GitHub Actions workflow that can be triggered:

### Via Tag Push

Creating and pushing a version tag will trigger an automatic release:

```bash
git tag chrome-extension-v1.2.3
git push origin chrome-extension-v1.2.3
```

### Via GitHub UI

1. Go to Actions → Release Chrome Extension
2. Click "Run workflow"
3. Select release type
4. Click "Run workflow"

## Release Configuration

### Nx Release Configuration

The release configuration is defined in:

- `.nx/release.json`: Main release configuration
- `apps/chrome-extension/project.json`: Extension-specific targets

### Conventional Commits

The project uses conventional commits for automatic changelog generation:

- `feat:` New features (minor version bump)
- `fix:` Bug fixes (patch version bump)
- `perf:` Performance improvements
- `docs:` Documentation updates
- `style:` Code style changes
- `refactor:` Code refactoring
- `test:` Test additions/changes
- `build:` Build system changes
- `ci:` CI/CD changes
- `chore:` Maintenance tasks
- `revert:` Revert commits

Add `BREAKING CHANGE:` in the commit body or `!` after the type for major version bumps.

### Version Sources

The version is synchronized across:

- `apps/chrome-extension/package.json`
- `apps/chrome-extension/src/manifest.ts` (reads from package.json)

## Rollback Process

If you need to rollback a release:

1. Revert the commit:

```bash
git revert <commit-hash>
git push origin main
```

2. Delete the tag (optional):

```bash
git tag -d chrome-extension-vX.X.X
git push origin :refs/tags/chrome-extension-vX.X.X
```

3. Mark the GitHub release as pre-release or delete it

4. Upload the previous version to Chrome Web Store if needed

## Troubleshooting

### Build Fails

- Ensure all dependencies are installed: `pnpm install`
- Clear build cache: `nx reset`
- Rebuild: `pnpm build:extension`

### Version Conflicts

- Check current version: `node -p "require('./apps/chrome-extension/package.json').version"`
- Manually update if needed: edit `apps/chrome-extension/package.json`

### GitHub Release Creation Fails

- Ensure you have GitHub CLI installed: `gh --version`
- Authenticate with GitHub: `gh auth login`
- Check permissions: need write access to repository

### Chrome Web Store Submission Issues

- Ensure the ZIP file doesn't contain source maps (\*.map files)
- Check manifest permissions match store listing
- Verify all icons are present
- Review [Chrome Web Store policies](https://developer.chrome.com/docs/webstore/program_policies/)

## Best Practices

1. **Test Before Release**: Always test the extension locally before releasing
2. **Semantic Versioning**: Follow semver strictly
3. **Changelog Updates**: Ensure meaningful commit messages for better changelogs
4. **Beta Testing**: Use prerelease versions for major changes
5. **Communication**: Announce releases in appropriate channels
6. **Documentation**: Update README and website with new version info

## Release Checklist

- [ ] All tests passing
- [ ] No linting errors
- [ ] Version bumped appropriately
- [ ] Changelog updated
- [ ] Extension builds successfully
- [ ] ZIP package created
- [ ] Git tag created
- [ ] GitHub release published
- [ ] Chrome Web Store updated
- [ ] Website updated with new version
- [ ] Release announced
