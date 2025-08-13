/**
 * HTTP client service for making API requests in the extensions library
 */

import ky from 'ky'

/**
 * Base HTTP client configuration
 */
export const httpClient = ky.create({
  timeout: 5000,
  retry: {
    limit: 2,
    methods: ['get'],
  },
  headers: {
    Accept: 'application/json',
  },
})
