#!/usr/bin/env tsx
import { execSync } from 'node:child_process'
import * as fs from 'node:fs'
import * as path from 'node:path'
import { releaseVersion } from 'nx/release'
import * as semver from 'semver'
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'

interface ChangelogEntry {
  version: string
  date: string
  content: string
}

class ReleaseManager {
  private rootDir: string
  private changelogPath: string
  private websiteChangelogPath: string

  constructor() {
    this.rootDir = process.cwd()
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
      throw error
    }
  }

  private getCurrentVersion(): string {
    const packageJson = JSON.parse(
      fs.readFileSync(path.join(this.rootDir, 'package.json'), 'utf8'),
    )
    return packageJson.version
  }

  private calculateNewVersion(type: string): string {
    const currentVersion = this.getCurrentVersion()

    // If it's a specific version, return it
    if (semver.valid(type)) {
      return type
    }

    // Otherwise calculate based on type
    const newVersion = semver.inc(currentVersion, type as any)
    if (!newVersion) {
      throw new Error(`Invalid version type: ${type}`)
    }

    return newVersion
  }

  private generateChangelog(
    version: string,
    previousVersion: string,
    _dryRun = false,
    includeHeader = true,
  ): string {
    console.log('📝 Generating changelog...')

    // Get commits since last version - use a delimiter that won't appear in commit messages
    let gitLog = ''
    try {
      gitLog = this.exec(
        `git log v${previousVersion}..HEAD --pretty=format:"%H<<DELIM>>%s<<DELIM>>%b<<END>>" --no-merges`,
        false,
      )
    }
    catch (_error) {
      console.log(`⚠️ Could not get commits since v${previousVersion}, trying without v prefix...`)
      try {
        gitLog = this.exec(
          `git log ${previousVersion}..HEAD --pretty=format:"%H<<DELIM>>%s<<DELIM>>%b<<END>>" --no-merges`,
          false,
        )
      }
      catch {
        console.log('⚠️ No previous commits found, generating empty changelog')
        if (includeHeader) {
          return `## v${version}\n*${new Date().toISOString().split('T')[0]}*\n\nInitial release\n`
        }
        return 'Initial release\n'
      }
    }

    if (!gitLog) {
      if (includeHeader) {
        return `## v${version}\n*${new Date().toISOString().split('T')[0]}*\n\nNo changes in this release\n`
      }
      return 'No changes in this release\n'
    }

    const commits = gitLog
      .split('<<END>>')
      .filter(Boolean)
      .map((entry) => {
        const parts = entry.split('<<DELIM>>')
        return {
          hash: (parts[0] || '').trim(),
          subject: (parts[1] || '').trim(),
          body: (parts[2] || '').trim(),
        }
      })
      .filter(commit => commit.hash && commit.subject) // Filter out invalid commits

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

    // If no valid commits, return a basic changelog
    if (commits.length === 0) {
      if (includeHeader) {
        return `## v${version}\n*${new Date().toISOString().split('T')[0]}*\n\nMinor updates and improvements\n`
      }
      return 'Minor updates and improvements\n'
    }

    commits.forEach((commit) => {
      if (!commit.subject)
        return // Skip if no subject

      const match = commit.subject.match(typeRegex)
      if (match) {
        const [, type, scope, description] = match
        const change = {
          scope,
          subject: description,
          hash: commit.hash.substring(0, 7),
        }

        if (commit.body && commit.body.includes('BREAKING CHANGE')) {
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

    if (includeHeader) {
      sections.push(`## v${version}`)
      sections.push(`*${date}*\n`)
    }

    if (changes.breaking.length > 0) {
      sections.push('### ⚠️ Breaking Changes\n')
      changes.breaking.forEach((change) => {
        sections.push(
          `- ${change.subject} ([${change.hash}](https://github.com/tears330/OmniTab/commit/${change.hash}))`,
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
      'apps/website/package.json',
      'libs/extensions/package.json',
      'CHANGELOG.md',
      'apps/website/public/changelog.json',
    ]

    // Filter out files that don't exist
    const existingFiles = files.filter(file =>
      fs.existsSync(path.join(this.rootDir, file)),
    )

    if (existingFiles.length === 0) {
      console.log('⚠️ No files to commit')
      return
    }

    try {
      this.exec(`git add ${existingFiles.join(' ')}`, dryRun)
      this.exec(`git commit -m "chore(release): v${version}"`, dryRun)
      console.log(`✅ Created release commit for v${version}`)
    }
    catch (_error) {
      console.log('⚠️ No changes to commit or already committed')
    }
  }

  private createGitTag(version: string, dryRun = false): void {
    try {
      this.exec(`git tag -a v${version} -m "Release v${version}"`, dryRun)
      console.log(`✅ Created git tag v${version}`)
    }
    catch (_error) {
      console.log(`⚠️ Tag v${version} might already exist`)
    }
  }

  private async pushToRemote(version: string, dryRun = false): Promise<void> {
    if (dryRun) {
      console.log('[DRY RUN] Would push to remote repository')
      return
    }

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

    return new Promise((resolve) => {
      readline.question('Continue? (y/N): ', (answer: string) => {
        if (answer.toLowerCase() === 'y') {
          try {
            this.exec('git push origin HEAD:main', false)
            this.exec('git push origin --tags', false)
            console.log('✅ Pushed to remote repository')
            console.log(`\n🎉 Release v${version} completed successfully!`)
            console.log(
              'GitHub Actions will now build and publish the release.',
            )
          }
          catch (_error) {
            console.error('❌ Failed to push to remote:', _error)
          }
        }
        else {
          console.log('\n⚠️ Release prepared but not pushed.')
          console.log('You can manually push with:')
          console.log('  git push origin HEAD:main')
          console.log('  git push origin --tags')
        }
        readline.close()
        resolve()
      })
    })
  }

  public async release(options: {
    version: string
    dryRun: boolean
    verbose: boolean
  }): Promise<void> {
    console.log('🚀 Starting release process...\n')

    // Check for uncommitted changes
    if (!options.dryRun) {
      const gitStatus = this.exec('git status --porcelain', false)
      if (gitStatus) {
        console.error(
          '❌ You have uncommitted changes. Please commit or stash them first.',
        )
        process.exit(1)
      }
    }

    try {
      // Calculate the new version
      const newVersion = this.calculateNewVersion(options.version)
      const currentVersion = this.getCurrentVersion()

      console.log(`📦 Current version: ${currentVersion}`)
      console.log(`📦 New version: ${newVersion}\n`)

      // Get the previous release tag
      let previousTag = `v${currentVersion}`
      try {
        const tags = this.exec(
          'git tag -l "v*" --sort=-version:refname',
          false,
        )
        const tagList = tags.split('\n').filter(Boolean)
        if (tagList.length > 0) {
          previousTag = tagList[0]
        }
      }
      catch {
        console.log('⚠️ No previous tags found, using current version')
      }

      // Step 1: Update versions using Nx releaseVersion only
      console.log('📦 Updating versions with Nx...')
      const { workspaceVersion } = await releaseVersion({
        specifier: newVersion,
        dryRun: options.dryRun,
        verbose: options.verbose,
        gitCommit: false,
        gitTag: false,
        stageChanges: false,
      })

      // Ensure we have a valid version
      const finalVersion = workspaceVersion || newVersion
      console.log(`✅ Versions updated to: ${finalVersion}\n`)

      // Step 2: Generate our custom changelog
      const changelogEntry = this.generateChangelog(
        finalVersion,
        previousTag.replace('v', ''),
        options.dryRun,
        true, // Include header for CHANGELOG.md
      )

      // Generate content without header for website JSON
      const changelogContent = this.generateChangelog(
        finalVersion,
        previousTag.replace('v', ''),
        options.dryRun,
        false, // No header for JSON content
      )

      // Step 3: Update changelog files
      this.updateChangelogFile(changelogEntry, options.dryRun)
      this.updateWebsiteChangelog(finalVersion, changelogContent, options.dryRun)

      // Step 4: Commit all changes
      this.commitChanges(finalVersion, options.dryRun)

      // Step 5: Create git tag
      this.createGitTag(finalVersion, options.dryRun)

      // Step 6: Push to remote
      await this.pushToRemote(finalVersion, options.dryRun)

      if (options.dryRun) {
        console.log('\n✅ [DRY RUN] Release process completed')
        console.log(`Would have released version ${finalVersion}`)
      }
    }
    catch (_error) {
      console.error('❌ Release failed:', _error)
      process.exit(1)
    }
  }
}

// CLI
(async () => {
  const options = await yargs(hideBin(process.argv))
    .version(false) // Disable yargs built-in version
    .option('release', {
      description: 'Version type (patch, minor, major) or specific version',
      type: 'string',
      alias: 'r',
      default: 'patch',
    })
    .option('dry-run', {
      alias: 'd',
      description: 'Perform a dry-run of the release process',
      type: 'boolean',
      default: false,
    })
    .option('verbose', {
      description: 'Enable verbose logging',
      type: 'boolean',
      default: false,
    })
    .help()
    .alias('help', 'h')
    .parseAsync()

  const manager = new ReleaseManager()
  await manager.release({
    version: options.release,
    dryRun: options['dry-run'],
    verbose: options.verbose,
  })
})()
