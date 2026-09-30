import { Octokit } from '@octokit/rest'
import type { H3Event } from 'h3'
import type { RepoSummary } from '#shared/domain/github'
import { summarizeRepositories } from '../utils/github'

const REQUEST_TIMEOUT_MS = 5_000
const FRESH_CACHE_MS = 10 * 60 * 1_000
const STALE_CACHE_MS = 60 * 60 * 1_000
const FAILURE_COOLDOWN_MS = 60 * 1_000

interface RepositoryCache {
  data: RepoSummary[]
  freshUntil: number
  staleUntil: number
}

let repositoryCache: RepositoryCache | null = null
let pendingRefresh: Promise<RepoSummary[]> | null = null
let retryAfter = 0

async function fetchRepositories(): Promise<RepoSummary[]> {
  const config = useRuntimeConfig()
  const username = config.githubUsername || 'redines'
  const octokit = new Octokit({
    auth: config.githubToken || undefined,
    userAgent: 'portfolio-nuxt',
  })

  const { data: repositories } = await octokit.repos.listForUser({
    username,
    type: 'owner',
    sort: 'updated',
    per_page: 100,
    request: { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) },
  })

  return summarizeRepositories(repositories, username)
}

function startRefresh(): Promise<RepoSummary[]> {
  if (pendingRefresh) return pendingRefresh

  pendingRefresh = fetchRepositories()
    .then((data) => {
      const now = Date.now()
      repositoryCache = {
        data,
        freshUntil: now + FRESH_CACHE_MS,
        staleUntil: now + STALE_CACHE_MS,
      }
      retryAfter = 0
      return data
    })
    .catch((error) => {
      retryAfter = Date.now() + FAILURE_COOLDOWN_MS
      throw error
    })
    .finally(() => {
      pendingRefresh = null
    })

  return pendingRefresh
}

function logRefreshError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`GitHub repositories request failed: ${message}`)
}

function setFreshCacheHeader(event: H3Event, freshUntil: number) {
  const maxAge = Math.max(0, Math.ceil((freshUntil - Date.now()) / 1_000))
  setResponseHeader(event, 'Cache-Control', `public, max-age=${maxAge}`)
}

export default defineEventHandler(async(event): Promise<RepoSummary[]> => {
  const now = Date.now()
  const cache = repositoryCache

  if (cache && cache.freshUntil > now) {
    setFreshCacheHeader(event, cache.freshUntil)
    return cache.data
  }

  if (cache && cache.staleUntil > now) {
    setResponseHeader(event, 'Cache-Control', 'no-cache')
    setResponseHeader(event, 'Warning', '110 - "Response is stale"')
    if (now >= retryAfter && !pendingRefresh) {
      void startRefresh().catch(logRefreshError)
    }
    return cache.data
  }

  if (retryAfter > now) {
    setResponseHeader(event, 'Cache-Control', 'no-store')
    setResponseHeader(event, 'Retry-After', Math.ceil((retryAfter - now) / 1_000))
    throw createError({
      statusCode: 503,
      statusMessage: 'GitHub repositories are temporarily unavailable',
    })
  }

  try {
    const data = await startRefresh()
    setFreshCacheHeader(event, repositoryCache?.freshUntil ?? Date.now())
    return data
  }
  catch(error) {
    logRefreshError(error)
    setResponseHeader(event, 'Cache-Control', 'no-store')
    setResponseHeader(event, 'Retry-After', FAILURE_COOLDOWN_MS / 1_000)
    throw createError({
      statusCode: 502,
      statusMessage: 'GitHub repositories are temporarily unavailable',
    })
  }
})
