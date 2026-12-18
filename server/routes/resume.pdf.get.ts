import { parseResumeLanguage, resumePdfPath } from '../utils/resume'

// The resume PDFs are rendered at build time (scripts/render-resume-pdfs.ts) and
// served as static files. This route keeps the public /resume.pdf?lang=… URL working.
export default defineEventHandler((event) => {
  const lang = parseResumeLanguage(getQuery(event).lang ?? 'en')

  if (!lang) {
    throw createError({ statusCode: 400, statusMessage: 'Unsupported resume language' })
  }

  return sendRedirect(event, resumePdfPath(lang), 302)
})
