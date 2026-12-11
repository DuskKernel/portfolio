<script setup lang="ts">
  import { formatDate } from '#shared/utils/date'

  const { t, locale } = useI18n()
  const route = useRoute()
  const localePath = useLocalePath()

  const siteUrl = 'https://portfolio.kosuiroom.com'
  const pageUrl = computed(() => `${siteUrl}${route.path}`)

  useSeoMeta({
    title: () => t('blog.seo_title'),
    description: () => t('blog.seo_description'),
    ogTitle: () => t('blog.seo_title'),
    ogDescription: () => t('blog.seo_description'),
    ogImage: `${siteUrl}/og-image.jpg`,
    ogUrl: pageUrl,
    ogType: 'website',
    ogSiteName: 'Pontus Göth — Portfolio',
    twitterCard: 'summary_large_image',
    twitterTitle: () => t('blog.seo_title'),
    twitterDescription: () => t('blog.seo_description'),
    twitterImage: `${siteUrl}/og-image.jpg`,
  })

  const { data: posts, error: postsError } = await useFetch('/api/blog')
</script>

<template>
  <div class="max-w-2xl mx-auto py-16">
    <h1 class="text-4xl font-bold mb-10">
      {{ t('blog.title') }}
    </h1>
    <p
      v-if="postsError"
      class="text-slate-400"
      role="status"
    >
      {{ t('blog.unavailable') }}
    </p>
    <ul
      v-else
      class="flex flex-col gap-6"
    >
      <li
        v-for="post in posts"
        :key="post.path"
      >
        <NuxtLink
          :to="localePath(post.path)"
          class="block p-6 rounded-xl border border-slate-800 hover:border-sky-500 transition group"
        >
          <time
            :datetime="post.date"
            class="text-xs text-slate-400 mb-1"
          >{{ formatDate(post.date, locale) }}</time>
          <h2 class="text-xl font-semibold group-hover:text-sky-400 transition mb-2">
            {{ post.title }}
          </h2>
          <p class="text-slate-400 text-sm leading-relaxed">{{ post.description }}</p>
        </NuxtLink>
      </li>
    </ul>
    <p
      v-if="!postsError && !posts?.length"
      class="text-slate-400"
    >
      {{ t('blog.no_posts') }}
    </p>
  </div>
</template>
