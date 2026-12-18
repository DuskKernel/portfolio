export type SupportedLang = 'en' | 'sv'

export const SUPPORTED_LANGS: readonly SupportedLang[] = ['en', 'sv']

const ALLOWED_LANGS = new Set<SupportedLang>(SUPPORTED_LANGS)

export function parseResumeLanguage(value: unknown): SupportedLang | null {
  if (typeof value !== 'string') return null
  return ALLOWED_LANGS.has(value as SupportedLang) ? value as SupportedLang : null
}

/** Public path of the PDF that scripts/render-resume-pdfs.ts writes for a language. */
export function resumePdfPath(lang: SupportedLang): string {
  return `/downloads/resume-${lang}.pdf`
}
