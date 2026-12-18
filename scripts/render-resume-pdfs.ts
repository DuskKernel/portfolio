// Renders the resume PDFs into .output/public after `nuxt build`, so the
// production image needs no browser. Run with: npm run render:resume
//
// It starts the built server on a free local port, opens the print view of the
// resume in Chromium (Playwright) for each language, and writes
// .output/public/downloads/resume-<lang>.pdf. Set CHROMIUM_PATH to use a system
// Chromium instead of the one installed by `npm run setup:browsers`.
import { spawn } from 'node:child_process'
import { randomBytes } from 'node:crypto'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'
import { resumePdfPath, SUPPORTED_LANGS, type SupportedLang } from '../server/utils/resume.ts'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const SERVER_ENTRY = join(ROOT, '.output/server/index.mjs')
const PUBLIC_DIR = join(ROOT, '.output/public')
const STARTUP_TIMEOUT_MS = 30_000
const OPERATION_TIMEOUT_MS = 30_000

function freePort(): Promise<number> {
  return new Promise((resolvePort, reject) => {
    const server = createServer()
    server.once('error', reject)
    server.listen(0, '127.0.0.1', () => {
      const address = server.address()
      server.close(() => {
        if (address && typeof address === 'object') resolvePort(address.port)
        else reject(new Error('Could not allocate a local port'))
      })
    })
  })
}

async function waitForHealth(base: string): Promise<void> {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS
  while (Date.now() < deadline) {
    try {
      const response = await fetch(`${base}/health`)
      if (response.ok) return
    }
    catch {
      // Not listening yet.
    }
    await new Promise((resolveDelay) => setTimeout(resolveDelay, 250))
  }
  throw new Error(`Server did not become healthy within ${STARTUP_TIMEOUT_MS / 1_000}s`)
}

async function renderPdf(
  browser: import('playwright').Browser,
  base: string,
  token: string,
  lang: SupportedLang,
): Promise<Buffer> {
  const resumePath = `${lang === 'en' ? '' : `/${lang}`}/resume`
  const page = await browser.newPage({ extraHTTPHeaders: { 'x-resume-render-token': token } })

  try {
    // Only the local server may be reached: the PDF must not depend on the network.
    await page.route('**/*', async(route) => {
      const url = route.request().url()
      const local = url.startsWith('data:') || url.startsWith('blob:') || URL.parse(url)?.origin === base
      await (local ? route.continue() : route.abort('blockedbyclient'))
    })

    const response = await page.goto(`${base}${resumePath}?pdf=1`, {
      waitUntil: 'domcontentloaded',
      timeout: OPERATION_TIMEOUT_MS,
    })
    if (!response?.ok()) {
      throw new Error(`${resumePath} returned HTTP ${response?.status() ?? 'unknown'}`)
    }

    const finalPath = new URL(page.url()).pathname
    if (finalPath !== resumePath) {
      throw new Error(`${resumePath} redirected unexpectedly to ${finalPath}`)
    }

    await page.waitForSelector('[data-pdf-ready]', { state: 'visible', timeout: OPERATION_TIMEOUT_MS })
    await page.emulateMedia({ media: 'print' })
    await page.evaluate('document.fonts.ready')

    return await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '1.5cm', bottom: '1.5cm', left: '1.5cm', right: '1.5cm' },
    })
  }
  finally {
    await page.close()
  }
}

async function main(): Promise<void> {
  const port = await freePort()
  const base = `http://127.0.0.1:${port}`
  const token = randomBytes(32).toString('hex')
  // Nuxt Content writes its SQLite database to the working directory.
  const workDir = await mkdtemp(join(tmpdir(), 'resume-pdf-'))

  const server = spawn(process.execPath, [SERVER_ENTRY], {
    cwd: workDir,
    env: {
      ...process.env,
      NODE_ENV: 'production',
      NITRO_HOST: '127.0.0.1',
      NITRO_PORT: String(port),
      RESUME_RENDER_TOKEN: token,
    },
    stdio: ['ignore', 'inherit', 'inherit'],
  })
  const serverExited = new Promise<never>((_resolve, reject) => {
    server.once('exit', (code) => reject(new Error(`Server exited early with code ${code}`)))
  })

  let browser: import('playwright').Browser | undefined
  try {
    await Promise.race([waitForHealth(base), serverExited])

    browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH || undefined,
      args: ['--disable-dev-shm-usage'],
    })

    for (const lang of SUPPORTED_LANGS) {
      const pdf = await renderPdf(browser, base, token, lang)
      if (pdf.subarray(0, 5).toString('latin1') !== '%PDF-') {
        throw new Error(`Rendered ${lang} resume is not a PDF`)
      }
      const target = join(PUBLIC_DIR, resumePdfPath(lang))
      await mkdir(dirname(target), { recursive: true })
      await writeFile(target, pdf)
      console.log(`Rendered ${resumePdfPath(lang)} (${Math.round(pdf.length / 1_024)} KB)`)
    }
  }
  finally {
    await browser?.close()
    server.removeAllListeners('exit')
    if (server.exitCode === null) {
      const exited = new Promise((resolveExit) => server.once('exit', resolveExit))
      server.kill()
      await exited
    }
    await rm(workDir, { recursive: true, force: true })
  }
}

main().catch((error: unknown) => {
  console.error(`Resume PDF rendering failed: ${error instanceof Error ? error.message : String(error)}`)
  process.exit(1)
})
