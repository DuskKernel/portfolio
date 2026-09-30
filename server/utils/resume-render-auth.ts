import { randomBytes } from 'node:crypto'

const RESUME_RENDER_PATH = /^\/(?:[a-z]{2}\/)?resume\/?$/i

export const resumeRenderToken = randomBytes(32).toString('hex')

export function isResumeRenderPath(pathname: string): boolean {
  return RESUME_RENDER_PATH.test(pathname)
}
