// https://nuxt.com/docs/api/configuration/nuxt-config
/// <reference types="node" />
import { readdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const localesDir = resolve(__dirname, 'i18n/locales')
const locales = readdirSync(localesDir)
  .filter((f) => f.endsWith('.json'))
  .map((file) => {
    const code = file.replace('.json', '')
    const raw = new Intl.DisplayNames([code], { type: 'language' }).of(code) ?? code
    return { code, language: code, name: raw.charAt(0).toUpperCase() + raw.slice(1), file }
  })

export default defineNuxtConfig({

  modules: ['@nuxt/eslint', '@nuxtjs/tailwindcss', '@nuxt/image', '@nuxt/fonts', '@nuxt/content', '@nuxtjs/i18n', '@nuxtjs/sitemap'],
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
    url: 'https://portfolio.kosuiroom.ovh',
    name: 'Pontus Göth — Portfolio',
  },

  content: {
    experimental: {
      sqliteConnector: 'bun',
    },
  },

  runtimeConfig: {
    // Server-only — never exposed to the browser.
    // Override via env vars: NUXT_GITHUB_TOKEN, NUXT_GITHUB_USERNAME
    githubToken: '',
    githubUsername: 'redines',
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
  },

  sourcemap: { server: false, client: false },
  compatibilityDate: '2025-07-15',

  eslint: {
    config: {
      stylistic: true,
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
    baseUrl: 'https://portfolio.kosuiroom.ovh',
  },

  sitemap: {
    exclude: ['/resume', '/sv/resume'],
    zeroRuntime: true,
  },
})
