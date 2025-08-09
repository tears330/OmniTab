/**
 * Tests for improved fuzzy search behavior
 */

import { performDynamicFuzzySearch } from '../searchUtils'

describe('improved Fuzzy Search', () => {
  describe('acronym Matching', () => {
    it('should not match "RFC" with "performance"', () => {
      const items = [
        { title: 'Performance Optimization', url: 'https://example.com/perf' },
        {
          title: 'RFC 2616 - HTTP/1.1',
          url: 'https://tools.ietf.org/html/rfc2616',
        },
        { title: 'Request for Comments', url: 'https://www.rfc-editor.org/' },
      ]

      const results = performDynamicFuzzySearch('RFC', items, ['title', 'url'])
      const titles = results.map(r => r.item.title)

      // Should match RFC-related items but not "Performance"
      expect(titles).toContain('RFC 2616 - HTTP/1.1')
      expect(titles).toContain('Request for Comments')
      expect(titles).not.toContain('Performance Optimization')
    })

    it('should not match "Jira" with "JavaScript Standard Style"', () => {
      const items = [
        { title: 'JavaScript Standard Style', url: 'https://standardjs.com' },
        {
          title: 'Jira Software',
          url: 'https://www.atlassian.com/software/jira',
        },
        {
          title: 'Project Management with Jira',
          url: 'https://example.com/jira',
        },
      ]

      const results = performDynamicFuzzySearch('Jira', items, [
        'title',
        'url',
      ])
      const titles = results.map(r => r.item.title)

      // Should match Jira-related items but not "JavaScript Standard Style"
      expect(titles).toContain('Jira Software')
      expect(titles).toContain('Project Management with Jira')
      expect(titles).not.toContain('JavaScript Standard Style')
    })

    it('should match acronyms correctly', () => {
      const items = [
        {
          title: 'Application Programming Interface',
          url: 'https://example.com/api',
        },
        { title: 'Artificial Intelligence', url: 'https://example.com/ai' },
        { title: 'User Interface', url: 'https://example.com/ui' },
      ]

      // Test API acronym
      const apiResults = performDynamicFuzzySearch('API', items, ['title'])
      expect(apiResults[0].item.title).toBe(
        'Application Programming Interface',
      )

      // Test AI acronym
      const aiResults = performDynamicFuzzySearch('AI', items, ['title'])
      expect(aiResults[0].item.title).toBe('Artificial Intelligence')

      // Test UI acronym
      const uiResults = performDynamicFuzzySearch('UI', items, ['title'])
      expect(uiResults[0].item.title).toBe('User Interface')
    })
  })

  describe('word Start Matching', () => {
    it('should prioritize word-start matches', () => {
      const items = [
        { title: 'GitHub Actions', url: 'https://github.com/features/actions' },
        { title: 'Actionable Insights', url: 'https://example.com/insights' },
        { title: 'React Actions', url: 'https://example.com/react-actions' },
      ]

      const results = performDynamicFuzzySearch('Action', items, ['title'])
      const titles = results.map(r => r.item.title)

      // "Actionable" starts with "Action", should be first
      expect(titles[0]).toBe('Actionable Insights')
      // Others contain "Actions" but not at word start
      expect(titles).toContain('GitHub Actions')
      expect(titles).toContain('React Actions')
    })

    it('should match at word boundaries', () => {
      const items = [
        { title: 'Visual Studio Code', url: 'https://code.visualstudio.com' },
        { title: 'Codebase Review', url: 'https://example.com/review' },
        { title: 'Source Code Management', url: 'https://example.com/scm' },
      ]

      const results = performDynamicFuzzySearch('Code', items, ['title'])
      const titles = results.map(r => r.item.title)

      // All should match as "Code" appears at word boundaries
      expect(titles).toContain('Visual Studio Code')
      expect(titles).toContain('Codebase Review')
      expect(titles).toContain('Source Code Management')
    })
  })

  describe('exact Matching', () => {
    it('should prioritize exact matches', () => {
      const items = [
        { title: 'React Documentation', url: 'https://reactjs.org/docs' },
        { title: 'React', url: 'https://reactjs.org' },
        { title: 'Preact - React Alternative', url: 'https://preactjs.com' },
      ]

      const results = performDynamicFuzzySearch('React', items, ['title'])

      // Exact match should be first
      expect(results[0].item.title).toBe('React')
      expect(results[0].score).toBe(0) // Perfect score for exact match
    })

    it('should handle case-insensitive exact matching', () => {
      const items = [
        { title: 'GitHub', url: 'https://github.com' },
        { title: 'GitLab', url: 'https://gitlab.com' },
        { title: 'Bitbucket', url: 'https://bitbucket.org' },
      ]

      const results = performDynamicFuzzySearch('github', items, ['title'])

      // Should match "GitHub" despite case difference
      expect(results[0].item.title).toBe('GitHub')
      expect(results[0].score).toBe(0) // Perfect score for exact match
    })
  })

  describe('threshold Behavior', () => {
    it('should use strict matching for likely acronyms', () => {
      const items = [
        { title: 'Random Forest Classifier', url: 'https://example.com/rfc' },
        { title: 'Really Fun Content', url: 'https://example.com/fun' },
        { title: 'RFC 7231', url: 'https://tools.ietf.org/html/rfc7231' },
      ]

      const results = performDynamicFuzzySearch('RFC', items, ['title'])

      // With strict acronym matching, should match RFC items well
      expect(results.some(r => r.item.title === 'RFC 7231')).toBe(true)
      // Might match "Really Fun Content" as acronym
      const titles = results.map(r => r.item.title)
      if (titles.includes('Really Fun Content')) {
        // If matched, should have good score due to acronym match
        const rfcResult = results.find(
          r => r.item.title === 'Really Fun Content',
        )
        expect(rfcResult?.score ?? 1).toBeLessThan(0.3)
      }
    })

    it('should filter out poor matches for acronyms', () => {
      const items = [
        { title: 'Performance Metrics', url: 'https://example.com/perf' },
        { title: 'Database Performance', url: 'https://example.com/db-perf' },
        { title: 'API Documentation', url: 'https://example.com/api' },
      ]

      const results = performDynamicFuzzySearch('API', items, ['title'])
      const titles = results.map(r => r.item.title)

      // Should only match API Documentation
      expect(titles).toContain('API Documentation')
      // Should not match Performance items
      expect(titles).not.toContain('Performance Metrics')
      expect(titles).not.toContain('Database Performance')
    })
  })
})
