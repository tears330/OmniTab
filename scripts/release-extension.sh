#!/bin/bash

# Chrome Extension Release Script
# This script handles the complete release process for the Chrome extension

set -e

echo "🚀 Starting Chrome Extension Release Process"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if we're on main branch
CURRENT_BRANCH=$(git branch --show-current)
if [ "$CURRENT_BRANCH" != "main" ]; then
    echo -e "${YELLOW}Warning: You're not on the main branch. Current branch: $CURRENT_BRANCH${NC}"
    read -p "Do you want to continue? (y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

# Check for uncommitted changes
if ! git diff-index --quiet HEAD --; then
    echo -e "${RED}Error: You have uncommitted changes. Please commit or stash them first.${NC}"
    exit 1
fi

# Pull latest changes
echo -e "${BLUE}📥 Pulling latest changes from remote...${NC}"
git pull origin main

# Run tests
echo -e "${BLUE}🧪 Running tests...${NC}"
pnpm test:extension

# Run linting
echo -e "${BLUE}🔍 Running linting...${NC}"
pnpm lint:extension

# Get release type from argument or prompt
RELEASE_TYPE=${1:-}
if [ -z "$RELEASE_TYPE" ]; then
    echo "Select release type:"
    echo "1) patch (bug fixes)"
    echo "2) minor (new features)"
    echo "3) major (breaking changes)"
    echo "4) prerelease (beta/alpha)"
    read -p "Enter choice (1-4): " choice
    case $choice in
        1) RELEASE_TYPE="patch" ;;
        2) RELEASE_TYPE="minor" ;;
        3) RELEASE_TYPE="major" ;;
        4) RELEASE_TYPE="prerelease" ;;
        *) echo -e "${RED}Invalid choice${NC}"; exit 1 ;;
    esac
fi

# Run Nx release
echo -e "${BLUE}📦 Running Nx release for chrome-extension...${NC}"
if [ "$RELEASE_TYPE" = "prerelease" ]; then
    pnpm nx release version --projects=chrome-extension --preid=beta
else
    pnpm nx release version --projects=chrome-extension --specifier=$RELEASE_TYPE
fi

# Get the new version
NEW_VERSION=$(node -p "require('./apps/chrome-extension/package.json').version")
echo -e "${GREEN}✅ Version bumped to: $NEW_VERSION${NC}"

# Build the extension
echo -e "${BLUE}🔨 Building chrome-extension...${NC}"
pnpm build:extension

# Create the release package
echo -e "${BLUE}📦 Creating release package...${NC}"
mkdir -p releases
cd dist/apps/chrome-extension
zip -r "../../../releases/chrome-extension-v${NEW_VERSION}.zip" . \
    -x "*.map" \
    -x "*.DS_Store" \
    -x "*/.git/*" \
    -x "*/node_modules/*"
cd ../../..

echo -e "${GREEN}✅ Release package created: releases/chrome-extension-v${NEW_VERSION}.zip${NC}"

# Generate changelog
echo -e "${BLUE}📝 Generating changelog...${NC}"
pnpm nx release changelog --projects=chrome-extension --version=$NEW_VERSION

# Commit and tag
echo -e "${BLUE}📌 Creating git commit and tag...${NC}"
git add .
git commit -m "chore(release): chrome-extension v${NEW_VERSION} [skip ci]" --no-verify
git tag -a "chrome-extension-v${NEW_VERSION}" -m "Release chrome-extension v${NEW_VERSION}"

# Push to remote
echo -e "${BLUE}🚀 Pushing to remote...${NC}"
git push origin main
git push origin "chrome-extension-v${NEW_VERSION}"

# Create GitHub release
if command -v gh &> /dev/null; then
    echo -e "${BLUE}🎉 Creating GitHub release...${NC}"
    
    # Extract changelog for this version
    CHANGELOG_FILE="apps/chrome-extension/CHANGELOG.md"
    if [ -f "$CHANGELOG_FILE" ]; then
        # Extract the changelog content for this version
        RELEASE_NOTES=$(awk "/^## ${NEW_VERSION}/, /^## [0-9]/" "$CHANGELOG_FILE" | head -n -1)
    else
        RELEASE_NOTES="Release chrome-extension v${NEW_VERSION}"
    fi
    
    gh release create "chrome-extension-v${NEW_VERSION}" \
        "./releases/chrome-extension-v${NEW_VERSION}.zip" \
        --title "Chrome Extension v${NEW_VERSION}" \
        --notes "$RELEASE_NOTES" \
        --target main
    
    echo -e "${GREEN}✅ GitHub release created successfully!${NC}"
else
    echo -e "${YELLOW}⚠️  GitHub CLI not installed. Please create the release manually on GitHub.${NC}"
    echo -e "${YELLOW}   Upload file: releases/chrome-extension-v${NEW_VERSION}.zip${NC}"
fi

echo -e "${GREEN}🎉 Release process completed successfully!${NC}"
echo -e "${GREEN}📦 Extension package: releases/chrome-extension-v${NEW_VERSION}.zip${NC}"
echo -e "${GREEN}🏷️  Version tag: chrome-extension-v${NEW_VERSION}${NC}"
echo ""
echo -e "${BLUE}Next steps:${NC}"
echo "1. Upload the extension to Chrome Web Store"
echo "2. Update the website with the new version information"
echo "3. Announce the release"