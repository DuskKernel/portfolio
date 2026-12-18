import { randomBytes } from 'node:crypto'

const RESUME_RENDER_PATH = /^\/(?:[a-z]{2}\/)?resume\/?$/i
const MIN_TOKEN_LENGTH = 32

/**
 * Token that unlocks the print view of the resume (`/resume?pdf=1`).
 *
 * The resume PDFs are rendered at build time by scripts/render-resume-pdfs.ts,
 * which starts the built server with RESUME_RENDER_TOKEN set. In production the
 * variable is unset, so the token is random and the print view stays closed.
 */
export function resolveResumeRenderToken(value: string | undefined): string {
  if (value && value.length >= MIN_TOKEN_LENGTH) return value
  return randomBytes(32).toString('hex')
}

export const resumeRenderToken = resolveResumeRenderToken(process.env.RESUME_RENDER_TOKEN)

export function isResumeRenderPath(pathname: string): boolean {
  return RESUME_RENDER_PATH.test(pathname)
}
