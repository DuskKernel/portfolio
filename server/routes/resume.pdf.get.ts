import { chromium } from 'playwright'
import { getInternalBase, parseResumeLanguage, type SupportedLang } from '../utils/resume'
import { resumeRenderToken } from '../utils/resume-render-auth'

const PDF_CACHE_TTL_MS = 60 * 60 * 1_000
const FAILURE_COOLDOWN_MS = 30 * 1_000
const OPERATION_TIMEOUT_MS = 15_000

interface CachedPdf {
  data: Buffer
  expiresAt: number
}

const pdfCache = new Map<SupportedLang, CachedPdf>()
const pendingPdfs = new Map<SupportedLang, Promise<Buffer>>()
const retryAfterByLang = new Map<SupportedLang, number>()
let generationQueue: Promise<void> = Promise.resolve()

class PdfCooldownError extends Error {
  constructor(readonly retryAt: number) {
    super('PDF generation is cooling down after a failure')
  }
}

async function generatePdf(lang: SupportedLang): Promise<Buffer> {
  const internalBase = getInternalBase()
  const localePath = lang === 'en' ? '' : `/${lang}`
  const resumePath = `${localePath}/resume`
  const url = `${internalBase}${resumePath}?pdf=1`
  const executablePath = process.env.CHROMIUM_PATH || undefined

  const browser = await chromium.launch({
    executablePath,
    timeout: OPERATION_TIMEOUT_MS,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
  })

  try {
    const page = await browser.newPage({
      extraHTTPHeaders: { 'x-resume-render-token': resumeRenderToken },
    })

    await page.route('**/*', async(route) => {
      const requestUrl = route.request().url()

      if (requestUrl.startsWith('data:') || requestUrl.startsWith('blob:')) {
        await route.continue()
        return
      }

      try {
        if (new URL(requestUrl).origin === internalBase) {
          await route.continue()
          return
        }
      }
      catch {
        // Invalid and external resource URLs are blocked below.
      }

      await route.abort('blockedbyclient')
    })

    const response = await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: OPERATION_TIMEOUT_MS,
    })

    if (!response?.ok()) {
      throw new Error(`Resume page returned HTTP ${response?.status() ?? 'unknown'}`)
    }

    const finalUrl = new URL(page.url())
    if (finalUrl.origin !== internalBase || finalUrl.pathname !== resumePath) {
      throw new Error(`Resume page redirected unexpectedly to ${finalUrl.pathname}`)
    }

    await page.waitForSelector('[data-pdf-ready]', {
      state: 'visible',
      timeout: OPERATION_TIMEOUT_MS,
    })
    await page.emulateMedia({ media: 'print' })

    await Promise.race([
      page.evaluate('document.fonts.ready'),
      new Promise((resolve) => setTimeout(resolve, 5_000)),
    ])

    return await Promise.race([
      page.pdf({
        format: 'A4',
        printBackground: true,
        margin: { top: '1.5cm', bottom: '1.5cm', left: '1.5cm', right: '1.5cm' },
      }),
      new Promise<never>((_resolve, reject) =>
        setTimeout(() => reject(new Error('PDF rendering timed out')), OPERATION_TIMEOUT_MS),
      ),
    ])
  }
  finally {
    await browser.close()
  }
}

async function getPdf(lang: SupportedLang): Promise<Buffer> {
  const cached = pdfCache.get(lang)
  if (cached && cached.expiresAt > Date.now()) return cached.data

  const pending = pendingPdfs.get(lang)
  if (pending) return pending

  const retryAt = retryAfterByLang.get(lang) ?? 0
  if (retryAt > Date.now()) throw new PdfCooldownError(retryAt)

  const generation = generationQueue.then(() => generatePdf(lang))
  generationQueue = generation.then(() => undefined, () => undefined)
  pendingPdfs.set(lang, generation)

  try {
    const data = await generation
    retryAfterByLang.delete(lang)
    pdfCache.set(lang, { data, expiresAt: Date.now() + PDF_CACHE_TTL_MS })
    return data
  }
  catch(error) {
    retryAfterByLang.set(lang, Date.now() + FAILURE_COOLDOWN_MS)
    throw error
  }
  finally {
    pendingPdfs.delete(lang)
  }
}

export default defineEventHandler(async(event) => {
  const query = getQuery(event)
  const lang = parseResumeLanguage(query.lang ?? 'en')

  if (!lang) {
    throw createError({ statusCode: 400, statusMessage: 'Unsupported resume language' })
  }

  let pdf: Buffer
  try {
    pdf = await getPdf(lang)
  }
  catch(error) {
    const message = error instanceof Error ? error.message : String(error)
    const retryAfter = error instanceof PdfCooldownError
      ? Math.max(1, Math.ceil((error.retryAt - Date.now()) / 1_000))
      : FAILURE_COOLDOWN_MS / 1_000
    console.error(`Resume PDF generation failed: ${message}`)
    setResponseHeader(event, 'Retry-After', retryAfter)
    throw createError({
      statusCode: 503,
      statusMessage: 'Resume PDF is temporarily unavailable',
    })
  }

  setResponseHeaders(event, {
    'Cache-Control': 'private, max-age=3600',
    'Content-Disposition': `attachment; filename="resume-${lang}.pdf"`,
    'Content-Type': 'application/pdf',
  })

  return pdf
})
