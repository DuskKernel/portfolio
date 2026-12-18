// https://nuxt.com/docs/api/configuration/nuxt-config
/// <reference types="node" />
import { readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'

const __dirname = dirname(fileURLToPath(import.meta.url))
const localesDir = resolve(__dirname, 'i18n/locales')
const locales = readdirSync(localesDir)
  .filter((f) => f.endsWith('.json'))
  .map((file) => {
    const code = file.replace('.json', '')
    const raw = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code
    return { code, language: code, name: raw.charAt(0).toUpperCase() + raw.slice(1), file }
  })

// Unused locals and parameters fail `npm run typecheck` (prefix a parameter with _
// to keep it). Applied to every part of the project: app, server, shared and node.
const strictUnused = { compilerOptions: { noUnusedLocals: true, noUnusedParameters: true } }

export default defineNuxtConfig({

  modules: ['@nuxt/image', '@nuxt/fonts', '@nuxt/content', '@nuxtjs/i18n', '@nuxtjs/sitemap'],
  devtools: { enabled: process.env.NODE_ENV !== 'production' },

  app: {
    head: {
      charset: 'utf-8',
      title: 'Pontus Göth — Portfolio',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'author', content: 'Pontus Göth' },
        { name: 'theme-color', content: '#0f172a' },
      ],
      link: [
        { rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' },
      ],
    },
  },

  css: ['~/assets/css/main.css'],

  site: {
    url: 'https://portfolio.kosuiroom.com',
    name: 'Pontus Göth — Portfolio',
  },

  content: {
    experimental: {
      // Node's built-in node:sqlite: no native better-sqlite3 build needed.
      sqliteConnector: 'native',
    },
  },

  routeRules: {
    '/**': {
      headers: {
        'permissions-policy': 'camera=(), geolocation=(), microphone=()',
        'referrer-policy': 'strict-origin-when-cross-origin',
        'x-content-type-options': 'nosniff',
        'x-frame-options': 'DENY',
      },
    },
    // Resume PDFs rendered at build time by scripts/render-resume-pdfs.ts.
    '/downloads/**': {
      headers: {
        'cache-control': 'public, max-age=3600',
        'content-disposition': 'attachment',
      },
    },
  },

  sourcemap: { server: false, client: false },
  compatibilityDate: '2025-07-15',

  // Standalone Node.js server in .output; Nitro traces only the runtime
  // dependencies it needs into .output/server/node_modules.
  nitro: {
    preset: 'node-server',
    typescript: { tsConfig: strictUnused },
  },

  vite: {
    plugins: [tailwindcss()],
  },

  typescript: {
    tsConfig: strictUnused,
    sharedTsConfig: strictUnused,
    nodeTsConfig: strictUnused,
  },
  telemetry: false,

  hooks: {
    // Nuxt 4.7 still sets Vite's deprecated `css.devSourcemap`, which makes Vite 8 warn.
    // Sourcemaps are disabled above, so dropping it keeps Vite's default (off).
    'vite:extendConfig'(config) {
      delete config.css?.devSourcemap
    },
  },

  fonts: {
    families: [
      { name: 'Geist', provider: 'google' },
      { name: 'Geist Mono', provider: 'google' },
    ],
  },

  i18n: {
    strategy: 'prefix_except_default',
    defaultLocale: 'en',
    langDir: 'locales',
    locales,
    baseUrl: 'https://portfolio.kosuiroom.com',
  },

  sitemap: {
    exclude: ['/resume', '/sv/resume'],
    zeroRuntime: true,
  },
})
