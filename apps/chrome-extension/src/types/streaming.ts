/**
 * Streaming search type definitions for RxJS-based progressive search
 */

import type { Observable } from 'rxjs'
import type { SearchResult } from './extension'

/**
 * Updated SearchResponse to support streaming with RxJS Observable
 */
export type SearchResponse = SearchResponsePromise | SearchResponseStream

export interface SearchResponsePromise {
  success: boolean
  data?: SearchResult[]
  error?: string
}

export interface SearchResponseStream {
  success: boolean
  stream: Observable<SearchResult[]>
  error?: string
}

/**
 * Type guards for SearchResponse variants
 */
export function isStreamResponse(response: SearchResponse): response is SearchResponseStream {
  return 'stream' in response && response.stream !== undefined
}

export function isPromiseResponse(response: SearchResponse): response is SearchResponsePromise {
  return !('stream' in response)
}

/**
 * Search configuration for streaming behavior
 */
export interface SearchConfig {
  debounceMs: number // Main typing debounce (default: 300ms)
  fastThreshold: number // Fast results window (default: 50ms)
  slowCutoff: number // Slow results timeout (default: 1000ms)
}

/**
 * Extension search result with metadata for time-windowing
 */
export interface ExtensionSearchResult {
  results: SearchResult[]
  extensionId: string
  duration: number
  receivedAt: number
}

/**
 * Default search configuration
 */
export const DEFAULT_SEARCH_CONFIG: SearchConfig = {
  debounceMs: 200,
  fastThreshold: 50,
  slowCutoff: 1500,
}

/**
 * Streaming search events for frontend communication
 */
export interface SearchProgressEvent {
  type: 'search-progress'
  query: string
  results: SearchResult[]
  isComplete: boolean
  timestamp: number
}

export interface SearchErrorEvent {
  type: 'search-error'
  query: string
  error: string
  timestamp: number
}

export type StreamingSearchEvent = SearchProgressEvent | SearchErrorEvent
