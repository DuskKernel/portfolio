import type { RepoSummary } from '../../shared/domain/github'

export interface GitHubRepository {
  id: number
  name: string
  html_url: string
  description?: string | null
  language?: string | null
  stargazers_count?: number | null
  forks_count?: number | null
  updated_at?: string | null
  fork?: boolean
  archived?: boolean
}

export function summarizeRepositories(
  repositories: GitHubRepository[],
  username: string,
  limit = 30,
): RepoSummary[] {
  const normalizedUsername = username.toLowerCase()

  return repositories
    .filter((repository) =>
      !repository.fork
      && !repository.archived
      && repository.name.toLowerCase() !== normalizedUsername,
    )
    .slice(0, Math.max(0, limit))
    .map((repository) => ({
      id: repository.id,
      name: repository.name,
      url: repository.html_url,
      description: repository.description ?? null,
      language: repository.language ?? null,
      stars: repository.stargazers_count ?? 0,
      forks: repository.forks_count ?? 0,
      updatedAt: repository.updated_at ?? '',
    }))
}
