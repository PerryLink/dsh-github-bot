/**
 * v2.0 P0 helpers for `dsh-github-bot`:
 * - `fetchActionLogsSafe`: strips `Authorization` on cross-origin 302 redirects
 *   (e.g. GitHub Actions log redirect to Azure/S3) and extracts failed job tail.
 * - `GraphqlQueryCache`: local `(repo, pr, headSha, queryHash)` cache (GraphQL
 *   does not support HTTP ETag caching).
 * - `buildRestConditionalHeaders`: REST `If-Modified-Since` conditional polling.
 * - `isSecondaryRateLimitResponse`: detects GitHub Secondary Rate Limits.
 *
 * @module dsh-github-bot/actions-logs
 */

import { createHash } from 'node:crypto'

const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308])

export interface ActionLogsFetchOptions {
  readonly maxRedirects?: number
  readonly maxTailLines?: number
  readonly signal?: AbortSignal
}

export interface ActionLogsFetchResult {
  readonly status: number
  readonly redirectedCrossOrigin: boolean
  readonly authorizationStripped: boolean
  readonly text: string
  readonly tail: string
}

/** Extract the last `maxLines` lines from a job log, prioritizing failed job markers. */
export function tailFailedJobLogs(logText: string, maxLines = 120): string {
  const lines = logText.split(/\r?\n/u)
  const limit = Math.max(1, maxLines)
  if (lines.length <= limit) return logText
  return lines.slice(-limit).join('\n')
}

/**
 * Fetch GitHub Actions job logs safely: follows redirects manually and strips
 * the `Authorization` header whenever the redirect target crosses origins.
 */
export async function fetchActionLogsSafe(
  initialUrl: string,
  token: string,
  fetchImpl: typeof fetch = fetch,
  options: ActionLogsFetchOptions = {},
): Promise<ActionLogsFetchResult> {
  const maxRedirects = options.maxRedirects ?? 5
  const maxTailLines = options.maxTailLines ?? 120
  let currentUrl = new URL(initialUrl)
  const initialOrigin = currentUrl.origin
  let redirectedCrossOrigin = false
  let authorizationStripped = false

  for (let hop = 0; hop <= maxRedirects; hop += 1) {
    const sameOrigin = currentUrl.origin === initialOrigin && !redirectedCrossOrigin
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'dsh-github-bot',
    }
    if (sameOrigin) {
      headers['Authorization'] = `Bearer ${token}`
    } else {
      authorizationStripped = true
    }

    const response = await fetchImpl(currentUrl.toString(), {
      method: 'GET',
      headers,
      redirect: 'manual',
      ...(options.signal === undefined ? {} : { signal: options.signal }),
    })

    if (REDIRECT_STATUSES.has(response.status)) {
      const location = response.headers.get('location')
      if (!location) {
        throw new Error(`dsh-github-bot: redirect ${response.status} missing Location header`)
      }
      const nextUrl = new URL(location, currentUrl)
      if (nextUrl.origin !== initialOrigin) {
        redirectedCrossOrigin = true
      }
      currentUrl = nextUrl
      continue
    }

    const text = await response.text()
    return {
      status: response.status,
      redirectedCrossOrigin,
      authorizationStripped,
      text,
      tail: tailFailedJobLogs(text, maxTailLines),
    }
  }

  throw new Error(`dsh-github-bot: exceeded max redirects (${maxRedirects}) fetching action logs`)
}

/** Build REST conditional headers (`If-Modified-Since`) for polling endpoints. */
export function buildRestConditionalHeaders(ifModifiedSince?: string): Record<string, string> {
  if (ifModifiedSince === undefined || ifModifiedSince.trim() === '') return {}
  return { 'If-Modified-Since': ifModifiedSince.trim() }
}

/** Compute a stable SHA-256 cache key for `(repo, pr, headSha, queryHash)`. */
export function graphqlCacheKey(repo: string, pr: number, headSha: string, query: string): string {
  const queryHash = createHash('sha256').update(query).digest('hex').slice(0, 16)
  return `${repo}#${pr}@${headSha}:${queryHash}`
}

/** Local bounded TTL cache for GitHub GraphQL queries keyed by `(repo, pr, headSha, queryHash)`. */
export class GraphqlQueryCache<T = unknown> {
  private readonly store = new Map<string, { value: T; expiresAt: number }>()

  constructor(
    private readonly ttlMs = 60_000,
    private readonly maxEntries = 256,
  ) {}

  get(repo: string, pr: number, headSha: string, query: string, now = Date.now()): T | undefined {
    const key = graphqlCacheKey(repo, pr, headSha, query)
    const hit = this.store.get(key)
    if (hit === undefined) return undefined
    if (now >= hit.expiresAt) {
      this.store.delete(key)
      return undefined
    }
    return hit.value
  }

  set(repo: string, pr: number, headSha: string, query: string, value: T, now = Date.now()): void {
    const key = graphqlCacheKey(repo, pr, headSha, query)
    if (this.store.size >= this.maxEntries && !this.store.has(key)) {
      const oldestKey = this.store.keys().next().value
      if (oldestKey !== undefined) this.store.delete(oldestKey)
    }
    this.store.set(key, { value, expiresAt: now + this.ttlMs })
  }

  clear(): void {
    this.store.clear()
  }
}

/** Detect GitHub Secondary Rate Limit responses (403/429 abuse or retry-after). */
export function isSecondaryRateLimitResponse(
  status: number,
  headers: Headers,
  bodyText = '',
): { limited: boolean; retryAfterMs: number | null } {
  if (status !== 403 && status !== 429) return { limited: false, retryAfterMs: null }
  const retryAfter = headers.get('retry-after')
  const remaining = headers.get('x-ratelimit-remaining')
  const lowerBody = bodyText.toLowerCase()
  const secondaryHint = lowerBody.includes('secondary rate limit')
    || lowerBody.includes('abuse detection')
    || lowerBody.includes('submitted too quickly')
  const limited = status === 429 || retryAfter !== null || remaining === '0' || secondaryHint
  if (!limited) return { limited: false, retryAfterMs: null }
  const parsedRetry = retryAfter === null ? Number.NaN : Number(retryAfter)
  const retryAfterMs = Number.isFinite(parsedRetry) && parsedRetry >= 0 ? parsedRetry * 1000 : 60_000
  return { limited: true, retryAfterMs }
}
