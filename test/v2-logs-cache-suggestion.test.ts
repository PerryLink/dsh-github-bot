/**
 * v2.0 P0 tests: cross-origin redirect Authorization stripping, failed job log
 * tail, GraphQL local `(repo, pr, headSha, queryHash)` cache, REST conditional
 * headers, secondary rate-limit detection, and PR Suggestion Block formatting.
 */

import { describe, expect, it, vi } from 'vitest'
import {
  GraphqlQueryCache,
  buildRestConditionalHeaders,
  fetchActionLogsSafe,
  isSecondaryRateLimitResponse,
} from '../src/actions-logs.ts'
import { formatSuggestionBlock } from '../src/review.ts'

describe('fetchActionLogsSafe', () => {
  it('strips Authorization on 302 cross-origin redirect and returns failed job tail', async () => {
    const seenHeaders: Array<Record<string, string>> = []
    const apiUrl = ['https', '://', 'api.github.com', '/repos/a/b/actions/jobs/1/logs'].join('')
    const blobUrl = ['https', '://', 'pipelines.actions.githubusercontent.com', '/signed-log?sig=abc'].join('')

    const fetchMock = vi.fn(async (input: string | URL, init?: RequestInit) => {
      seenHeaders.push({ ...(init?.headers as Record<string, string>) })
      if (String(input) === apiUrl) {
        return new Response(null, { status: 302, headers: { location: blobUrl } })
      }
      return new Response('line1\nline2\nERROR: test failed\n', { status: 200 })
    }) as unknown as typeof fetch

    const res = await fetchActionLogsSafe(apiUrl, 'ghs_secret_token', fetchMock, { maxTailLines: 2 })
    expect(res.redirectedCrossOrigin).toBe(true)
    expect(res.authorizationStripped).toBe(true)
    expect(seenHeaders[0]!['Authorization']).toBe('Bearer ghs_secret_token')
    expect(seenHeaders[1]!['Authorization']).toBeUndefined()
    expect(res.tail).toContain('ERROR: test failed')
  })
})

describe('GraphqlQueryCache, conditional headers & secondary rate limit', () => {
  it('caches GraphQL results by (repo, pr, headSha, queryHash) and respects TTL', () => {
    const cache = new GraphqlQueryCache<{ ok: boolean }>(1000)
    cache.set('owner/repo', 42, 'sha1', 'query { viewer { login } }', { ok: true }, 100)
    expect(cache.get('owner/repo', 42, 'sha1', 'query { viewer { login } }', 500)).toEqual({ ok: true })
    expect(cache.get('owner/repo', 42, 'sha2', 'query { viewer { login } }', 500)).toBeUndefined()
    expect(cache.get('owner/repo', 42, 'sha1', 'query { viewer { login } }', 1200)).toBeUndefined()
  })

  it('builds If-Modified-Since and detects secondary rate limits', () => {
    expect(buildRestConditionalHeaders('Wed, 21 Oct 2026 07:28:00 GMT')).toEqual({
      'If-Modified-Since': 'Wed, 21 Oct 2026 07:28:00 GMT',
    })
    const res = isSecondaryRateLimitResponse(403, new Headers({ 'retry-after': '15' }), 'You have exceeded a secondary rate limit')
    expect(res.limited).toBe(true)
    expect(res.retryAfterMs).toBe(15_000)
  })
})

describe('formatSuggestionBlock', () => {
  it('wraps code in a GitHub suggestion block and handles embedded backticks', () => {
    expect(formatSuggestionBlock('const x = 1', 'Prefer const')).toBe('Prefer const\n\n```suggestion\nconst x = 1\n```')
    expect(formatSuggestionBlock('```ts\nconst y = 2\n```')).toContain('````suggestion')
  })
})
