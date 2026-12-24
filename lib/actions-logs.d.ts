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
export interface ActionLogsFetchOptions {
    readonly maxRedirects?: number;
    readonly maxTailLines?: number;
    readonly signal?: AbortSignal;
}
export interface ActionLogsFetchResult {
    readonly status: number;
    readonly redirectedCrossOrigin: boolean;
    readonly authorizationStripped: boolean;
    readonly text: string;
    readonly tail: string;
}
/** Extract the last `maxLines` lines from a job log, prioritizing failed job markers. */
export declare function tailFailedJobLogs(logText: string, maxLines?: number): string;
/**
 * Fetch GitHub Actions job logs safely: follows redirects manually and strips
 * the `Authorization` header whenever the redirect target crosses origins.
 */
export declare function fetchActionLogsSafe(initialUrl: string, token: string, fetchImpl?: typeof fetch, options?: ActionLogsFetchOptions): Promise<ActionLogsFetchResult>;
/** Build REST conditional headers (`If-Modified-Since`) for polling endpoints. */
export declare function buildRestConditionalHeaders(ifModifiedSince?: string): Record<string, string>;
/** Compute a stable SHA-256 cache key for `(repo, pr, headSha, queryHash)`. */
export declare function graphqlCacheKey(repo: string, pr: number, headSha: string, query: string): string;
/** Local bounded TTL cache for GitHub GraphQL queries keyed by `(repo, pr, headSha, queryHash)`. */
export declare class GraphqlQueryCache<T = unknown> {
    private readonly ttlMs;
    private readonly maxEntries;
    private readonly store;
    constructor(ttlMs?: number, maxEntries?: number);
    get(repo: string, pr: number, headSha: string, query: string, now?: number): T | undefined;
    set(repo: string, pr: number, headSha: string, query: string, value: T, now?: number): void;
    clear(): void;
}
/** Detect GitHub Secondary Rate Limit responses (403/429 abuse or retry-after). */
export declare function isSecondaryRateLimitResponse(status: number, headers: Headers, bodyText?: string): {
    limited: boolean;
    retryAfterMs: number | null;
};
//# sourceMappingURL=actions-logs.d.ts.map