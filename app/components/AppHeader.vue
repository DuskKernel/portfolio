<script setup lang="ts">
  import { faGlobe } from '@fortawesome/free-solid-svg-icons'

  const { t, locale, locales, setLocale } = useI18n()
  const route = useRoute()
  const localePath = useLocalePath()

  const isLangOpen = ref(false)
  const languageButtonRef = ref<HTMLButtonElement | null>(null)

  const sortedLocales = computed(() =>
    [...locales.value].sort((a, b) =>
      a.code === locale.value ? -1 : b.code === locale.value ? 1 : 0,
    ),
  )

  const isDev = import.meta.dev

  const isHome = computed(() => String(route.name).startsWith('index'))
  const isBlog = computed(() => String(route.name).startsWith('blog'))
  const isResume = computed(() => String(route.name).startsWith('resume'))

  function closeLanguageMenu(restoreFocus = false) {
    isLangOpen.value = false
    if (restoreFocus) languageButtonRef.value?.focus()
  }

  function toggleLanguageMenu() {
    isLangOpen.value = !isLangOpen.value
  }

  async function selectLocale(code: Parameters<typeof setLocale>[0]) {
    closeLanguageMenu()
    await setLocale(code)
  }

  watch(() => route.fullPath, () => closeLanguageMenu())
</script>

<template>
  <nav
    class="w-full sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md"
    style="min-height: 64px;"
    :aria-label="t('nav.primary')"
  >
    <div class="max-w-6xl mx-auto flex items-center w-full justify-between px-4 sm:px-6 lg:px-8 py-3">
      <!-- Left: mobile back + lang selector + social icons -->
      <div class="flex items-center gap-2 sm:gap-3">
        <!-- Mobile back button (visible on xs when on blog or resume) -->
        <NuxtLink
          v-if="!isHome"
          :to="localePath('/')"
          class="sm:hidden p-2 rounded-sm text-slate-300 hover:text-white focus-visible:ring-2 focus-visible:ring-sky-400"
          :aria-label="t('nav.home')"
        >
          <svg
            class="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 19l-7-7 7-7"
            />
          </svg>
          <span class="sr-only">{{ t('nav.home') }}</span>
        </NuxtLink>

        <!-- Language selector -->
        <div
          class="relative"
          @keydown.esc.stop="closeLanguageMenu(true)"
        >
          <button
            id="language-menu-button"
            ref="languageButtonRef"
            type="button"
            class="flex items-center gap-1.5 rounded-sm text-slate-400 hover:text-sky-400 transition focus-visible:ring-2 focus-visible:ring-sky-400"
            :aria-label="t('nav.language')"
            aria-controls="language-menu"
            :aria-expanded="isLangOpen"
            @click="toggleLanguageMenu"
          >
            <font-awesome-icon
              :icon="faGlobe"
              class="text-base"
            />
            <span class="text-xs font-medium uppercase tracking-wide">{{ locale }}</span>
          </button>

          <!-- Backdrop -->
          <div
            v-if="isLangOpen"
            class="fixed inset-0 z-40"
            @click="closeLanguageMenu()"
          ></div>

          <!-- Dropdown -->
          <Transition
            enter-active-class="transition duration-100 ease-out"
            enter-from-class="opacity-0 scale-95"
            enter-to-class="opacity-100 scale-100"
            leave-active-class="transition duration-75 ease-in"
            leave-from-class="opacity-100 scale-100"
            leave-to-class="opacity-0 scale-95"
          >
            <div
              v-show="isLangOpen"
              id="language-menu"
              role="group"
              aria-labelledby="language-menu-button"
              class="absolute left-0 top-full mt-2 bg-slate-800 border border-slate-700 rounded-lg shadow-xl py-1 min-w-[140px] z-50 origin-top-left"
            >
              <button
                v-for="loc in sortedLocales"
                :key="loc.code"
                type="button"
                class="w-full text-left px-4 py-2 text-sm hover:bg-slate-700 transition focus-visible:outline-hidden focus-visible:bg-slate-700"
                :class="locale === loc.code ? 'text-sky-400 font-medium' : 'text-slate-300'"
                :aria-current="locale === loc.code ? 'true' : undefined"
                @click="selectLocale(loc.code as Parameters<typeof setLocale>[0])"
              >
                {{ loc.name }}
              </button>
            </div>
          </Transition>
        </div>
      </div>

      <!-- Right: nav links + Resume CTA (desktop) + mobile toggle -->
      <div class="flex items-center gap-4 sm:gap-6">
        <!-- Nav links -->
        <div class="flex items-center gap-6">
          <NuxtLink
            :to="localePath('/')"
            :class="isHome ? 'nav-link-active' : 'nav-link'"
            :aria-current="isHome ? 'page' : undefined"
          >
            {{ t('nav.home') }}
          </NuxtLink>
          <NuxtLink
            :to="localePath('/blog')"
            :class="isBlog ? 'nav-link-active' : 'nav-link'"
            :aria-current="isBlog ? 'page' : undefined"
          >
            {{ t('nav.blog') }}
          </NuxtLink>
          <NuxtLink
            v-if="isDev"
            :to="localePath('/resume')"
            :class="isResume ? 'nav-link-active' : 'nav-link'"
            :aria-current="isResume ? 'page' : undefined"
          >
            {{ t('nav.resume') }}
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Bottom gradient fade into page content -->
    <div
      class="absolute left-0 right-0 top-full h-8 bg-linear-to-b from-slate-950/60 to-transparent pointer-events-none"
      aria-hidden="true"
    ></div>
  </nav>
</template>
