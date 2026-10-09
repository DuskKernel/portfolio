export type SupportedLang = 'en' | 'sv'

const ALLOWED_LANGS = new Set<SupportedLang>(['en', 'sv'])

export function parseResumeLanguage(value: unknown): SupportedLang | null {
  if (typeof value !== 'string') return null
  return ALLOWED_LANGS.has(value as SupportedLang) ? value as SupportedLang : null
}

export function getInternalBase(
  environment: { NITRO_PORT?: string, PORT?: string } = {
    NITRO_PORT: process.env.NITRO_PORT,
    PORT: process.env.PORT,
  },
): string {
  const rawPort = environment.NITRO_PORT || environment.PORT || '3000'
  const port = Number(rawPort)

  if (!Number.isInteger(port) || port < 1 || port > 65_535) {
    throw new Error(`Invalid internal server port: ${rawPort}`)
  }

  return new URL(`http://127.0.0.1:${port}`).origin
}
