<script setup lang="ts">
  const { t } = useI18n()
</script>

<template>
  <div class="antialiased min-h-screen bg-slate-950 text-white flex flex-col">
    <a
      href="#main-content"
      class="sr-only focus:not-sr-only fixed top-3 left-3 z-[60] rounded bg-slate-100 px-4 py-2 text-slate-950 focus-visible:ring-2 focus-visible:ring-sky-400"
    >
      {{ t('nav.skip_to_content') }}
    </a>
    <AppHeader />
    <main
      id="main-content"
      tabindex="-1"
      class="flex-1 overflow-x-hidden"
    >
      <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <slot></slot>
      </div>
    </main>
    <AppFooter />
  </div>
</template>
