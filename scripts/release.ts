#!/usr/bin/env tsx
import { execSync } from 'node:child_process'
import * as fs from 'node:fs'
import * as path from 'node:path'
import * as semver from 'semver'

interface ReleaseOptions {
  type: 'patch' | 'minor' | 'major' | 'prerelease'
  preid?: string
  dryRun?: boolean
}

interface ChangelogEntry {
  version: string
  date: string
  content: string
}

class ReleaseManager {
  private rootDir: string
  private packageJsonPath: string
  private changelogPath: string
  private websiteChangelogPath: string

  constructor() {
    this.rootDir = process.cwd()
    this.packageJsonPath = path.join(this.rootDir, 'package.json')
    this.changelogPath = path.join(this.rootDir, 'CHANGELOG.md')
    this.websiteChangelogPath = path.join(
      this.rootDir,
      'apps/website/public/changelog.json',
    )
  }

  private exec(command: string, dryRun = false): string {
    console.log(`📝 ${dryRun ? '[DRY RUN] ' : ''}Executing: ${command}`)
    if (dryRun) {
      return ''
    }
    try {
      return execSync(command, { cwd: this.rootDir, encoding: 'utf8' })
    }
    catch (error: any) {
      console.error(`❌ Command failed: ${command}`)
      console.error(error.message)
      process.exit(1)
    }
  }

  private getCurrentVersion(): string {
    const packageJson = JSON.parse(
      fs.readFileSync(this.packageJsonPath, 'utf8'),
    )
    return packageJson.version
  }

  private updatePackageVersion(newVersion: string, dryRun = false): void {
    if (dryRun) {
      console.log(
        `📦 [DRY RUN] Would update package.json version to ${newVersion}`,
      )
      return
    }

    const packageJson = JSON.parse(
      fs.readFileSync(this.packageJsonPath, 'utf8'),
    )
    packageJson.version = newVersion

    // Update chrome extension manifest
    const extensionPackagePath = path.join(
      this.rootDir,
      'apps/chrome-extension/package.json',
    )
    const extensionPackage = JSON.parse(
      fs.readFileSync(extensionPackagePath, 'utf8'),
    )
    extensionPackage.version = newVersion

    fs.writeFileSync(
      this.packageJsonPath,
      `${JSON.stringify(packageJson, null, 2)}\n`,
    )
    fs.writeFileSync(
      extensionPackagePath,
      `${JSON.stringify(extensionPackage, null, 2)}\n`,
    )

    console.log(`✅ Updated package versions to ${newVersion}`)
  }

  private generateChangelog(
    version: string,
    previousVersion: string,
    _dryRun = false,
  ): string {
    console.log('📝 Generating changelog...')

    // Get commits since last version
    const gitLog = this.exec(
      `git log v${previousVersion}..HEAD --pretty=format:"%H|%s|%b" --no-merges`,
      false,
    )

    const commits = gitLog
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const [hash, subject, body] = line.split('|')
        return { hash, subject, body: body || '' }
      })

    // Parse commits by type
    const changes: Record<
      string,
      Array<{ scope?: string, subject: string, hash: string }>
    > = {
      feat: [],
      fix: [],
      perf: [],
      enhance: [],
      refactor: [],
      docs: [],
      breaking: [],
    }

    const typeRegex = /^(\w+)(?:\(([^)]+)\))?:\s(.+)$/

    commits.forEach((commit) => {
      const match = commit.subject.match(typeRegex)
      if (match) {
        const [, type, scope, description] = match
        const change = {
          scope,
          subject: description,
          hash: commit.hash.substring(0, 7),
        }

        if (commit.body.includes('BREAKING CHANGE')) {
          changes.breaking.push(change)
        }
        else if (changes[type]) {
          changes[type].push(change)
        }
      }
    })

    // Format changelog in Raycast style
    const sections: string[] = []
    const date = new Date().toISOString().split('T')[0]

    sections.push(`## v${version}`)
    sections.push(`*${date}*\n`)

    if (changes.breaking.length > 0) {
      sections.push('### ⚠️ Breaking Changes\n')
      changes.breaking.forEach((change) => {
        sections.push(
          `- ${change.subject} ([${change.hash}](https://github.com/zhangzhongyuan/OmniTab/commit/${change.hash}))`,
        )
      })
      sections.push('')
    }

    if (changes.feat.length > 0) {
      sections.push('### ✨ New\n')
      changes.feat.forEach((change) => {
        const scope = change.scope ? `**${change.scope}**: ` : ''
        sections.push(`- ${scope}${change.subject}`)
      })
      sections.push('')
    }

    if (changes.fix.length > 0) {
      sections.push('### 🐞 Fixes\n')
      changes.fix.forEach((change) => {
        const scope = change.scope ? `**${change.scope}**: ` : ''
        sections.push(`- ${scope}${change.subject}`)
      })
      sections.push('')
    }

    const improvements = [
      ...changes.perf,
      ...changes.enhance,
      ...changes.refactor,
    ]
    if (improvements.length > 0) {
      sections.push('### 💎 Improvements\n')
      improvements.forEach((change) => {
        const scope = change.scope ? `**${change.scope}**: ` : ''
        sections.push(`- ${scope}${change.subject}`)
      })
      sections.push('')
    }

    if (changes.docs.length > 0) {
      sections.push('### 📚 Documentation\n')
      changes.docs.forEach((change) => {
        sections.push(`- ${change.subject}`)
      })
      sections.push('')
    }

    return sections.join('\n')
  }

  private updateChangelogFile(newEntry: string, dryRun = false): void {
    if (dryRun) {
      console.log('[DRY RUN] Would update CHANGELOG.md with:')
      console.log(newEntry)
      return
    }

    let existingChangelog = ''
    if (fs.existsSync(this.changelogPath)) {
      existingChangelog = fs.readFileSync(this.changelogPath, 'utf8')
    }
    else {
      // Create initial changelog structure
      existingChangelog
        = '# Changelog\n\nAll notable changes to OmniTab will be documented in this file.\n\n'
    }

    // Insert new entry after the header
    const lines = existingChangelog.split('\n')
    const headerEndIndex = lines.findIndex(line => line.startsWith('## '))

    if (headerEndIndex === -1) {
      // No existing versions, append to end
      existingChangelog += `\n${newEntry}`
    }
    else {
      // Insert before first version entry
      lines.splice(headerEndIndex, 0, newEntry, '')
      existingChangelog = lines.join('\n')
    }

    fs.writeFileSync(this.changelogPath, existingChangelog)
    console.log('✅ Updated CHANGELOG.md')
  }

  private updateWebsiteChangelog(
    version: string,
    content: string,
    dryRun = false,
  ): void {
    if (dryRun) {
      console.log('[DRY RUN] Would update website changelog')
      return
    }

    // Ensure directory exists
    const websiteContentDir = path.dirname(this.websiteChangelogPath)
    if (!fs.existsSync(websiteContentDir)) {
      fs.mkdirSync(websiteContentDir, { recursive: true })
    }

    let changelog: ChangelogEntry[] = []
    if (fs.existsSync(this.websiteChangelogPath)) {
      changelog = JSON.parse(
        fs.readFileSync(this.websiteChangelogPath, 'utf8'),
      )
    }

    // Add new entry at the beginning
    changelog.unshift({
      version,
      date: new Date().toISOString(),
      content,
    })

    // Keep only last 20 entries
    changelog = changelog.slice(0, 20)

    fs.writeFileSync(
      this.websiteChangelogPath,
      JSON.stringify(changelog, null, 2),
    )
    console.log('✅ Updated website changelog')
  }

  private commitChanges(version: string, dryRun = false): void {
    const files = [
      'package.json',
      'apps/chrome-extension/package.json',
      'CHANGELOG.md',
      'apps/website/public/changelog.json',
    ]

    this.exec(`git add ${files.join(' ')}`, dryRun)
    this.exec(`git commit -m "chore(release): v${version}"`, dryRun)
    console.log(`✅ Created release commit for v${version}`)
  }

  private createGitTag(version: string, dryRun = false): void {
    this.exec(`git tag -a v${version} -m "Release v${version}"`, dryRun)
    console.log(`✅ Created git tag v${version}`)
  }

  private pushToRemote(dryRun = false): void {
    this.exec('git push origin main', dryRun)
    this.exec('git push origin --tags', dryRun)
    console.log('✅ Pushed to remote repository')
  }

  public async release(options: ReleaseOptions): Promise<void> {
    console.log('🚀 Starting release process...\n')

    // Check for uncommitted changes
    const gitStatus = this.exec('git status --porcelain', false)
    if (gitStatus && !options.dryRun) {
      console.error(
        '❌ You have uncommitted changes. Please commit or stash them first.',
      )
      process.exit(1)
    }

    // Get current and new version
    const currentVersion = this.getCurrentVersion()
    const newVersion = semver.inc(
      currentVersion,
      options.type,
      options.preid,
    ) as string

    console.log(`📦 Current version: ${currentVersion}`)
    console.log(`📦 New version: ${newVersion}\n`)

    // Get the previous release tag
    let previousTag = `v${currentVersion}`
    try {
      const tags = this.exec('git tag -l "v*" --sort=-version:refname', false)
      const tagList = tags.split('\n').filter(Boolean)
      if (tagList.length > 0) {
        previousTag = tagList[0]
      }
    }
    catch {
      console.log('⚠️ No previous tags found, using current version')
    }

    // Update package versions
    this.updatePackageVersion(newVersion, options.dryRun)

    // Generate changelog
    const changelogEntry = this.generateChangelog(
      newVersion,
      previousTag.replace('v', ''),
      options.dryRun,
    )

    // Update changelog files
    this.updateChangelogFile(changelogEntry, options.dryRun)
    this.updateWebsiteChangelog(newVersion, changelogEntry, options.dryRun)

    // Commit changes
    this.commitChanges(newVersion, options.dryRun)

    // Create git tag
    this.createGitTag(newVersion, options.dryRun)

    // Push to remote (will trigger GitHub Actions)
    if (!options.dryRun) {
      console.log('\n📤 Ready to push to remote and trigger release workflow.')
      console.log('This will:')
      console.log('  1. Push the release commit to main branch')
      console.log('  2. Push the version tag')
      console.log('  3. Trigger GitHub Actions to create a release\n')

      const { createInterface } = await import('node:readline')
      const readline = createInterface({
        input: process.stdin,
        output: process.stdout,
      })

      readline.question('Continue? (y/N): ', (answer: string) => {
        if (answer.toLowerCase() === 'y') {
          this.pushToRemote(options.dryRun)
          console.log(`\n🎉 Release v${newVersion} completed successfully!`)
          console.log('GitHub Actions will now build and publish the release.')
        }
        else {
          console.log(
            '\n⚠️ Release prepared but not pushed. You can manually push with:',
          )
          console.log('  git push origin main')
          console.log(`  git push origin v${newVersion}`)
        }
        readline.close()
      })
    }
    else {
      console.log('\n✅ [DRY RUN] Release process completed')
      console.log(`Would have released version ${newVersion}`)
    }
  }
}

// CLI
const args = process.argv.slice(2)
const releaseType = (args[0] as ReleaseOptions['type']) || 'patch'
const dryRun = args.includes('--dry-run')

if (!['patch', 'minor', 'major', 'prerelease'].includes(releaseType)) {
  console.error(
    '❌ Invalid release type. Use: patch, minor, major, or prerelease',
  )
  process.exit(1)
}

const manager = new ReleaseManager()
manager.release({ type: releaseType, dryRun }).catch((error) => {
  console.error('❌ Release failed:', error)
  process.exit(1)
})
