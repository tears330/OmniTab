/**
 * HTTP client service for making API requests
 */

import ky from 'ky'

/**
 * Base HTTP client configuration
 */
const httpClient = ky.create({
  timeout: 5000,
  retry: {
    limit: 2,
    methods: ['get'],
  },
  headers: {
    Accept: 'application/json',
  },
})

export { httpClient }
