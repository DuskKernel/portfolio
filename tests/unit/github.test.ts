import { describe, expect, it } from 'bun:test'
import { summarizeRepositories, type GitHubRepository } from '../../server/utils/github'

function repository(overrides: Partial<GitHubRepository> = {}): GitHubRepository {
  return {
    id: 1,
    name: 'project',
    html_url: 'https://github.com/example/project',
    description: null,
    language: null,
    stargazers_count: null,
    forks_count: null,
    updated_at: null,
    fork: false,
    archived: false,
    ...overrides,
  }
}

describe('summarizeRepositories', () => {
  it('filters forks, archives, and the profile repository', () => {
    const result = summarizeRepositories([
      repository({ id: 1, name: 'example' }),
      repository({ id: 2, name: 'fork', fork: true }),
      repository({ id: 3, name: 'archive', archived: true }),
      repository({ id: 4, name: 'kept' }),
    ], 'Example')

    expect(result).toHaveLength(1)
    expect(result[0]?.name).toBe('kept')
  })

  it('normalizes nullable GitHub values and applies the limit', () => {
    const result = summarizeRepositories([
      repository({ id: 1, name: 'first' }),
      repository({ id: 2, name: 'second', stargazers_count: 3, forks_count: 2 }),
    ], 'example', 1)

    expect(result).toEqual([{
      id: 1,
      name: 'first',
      url: 'https://github.com/example/project',
      description: null,
      language: null,
      stars: 0,
      forks: 0,
      updatedAt: '',
    }])
  })
})
