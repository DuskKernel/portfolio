<script setup lang="ts">
  import { formatDate } from '#shared/utils/date'

  const { t, locale } = useI18n()
  const localePath = useLocalePath()
  const route = useRoute()

  const siteUrl = 'https://portfolio.kosuiroom.com'
  const slug = String(route.params.slug)
  const { data: post, error: postError } = await useFetch(`/api/blog/${encodeURIComponent(slug)}`)

  if (postError.value || !post.value) {
    const upstreamStatus = postError.value?.statusCode
    const statusCode = upstreamStatus === 400 ? 400 : upstreamStatus === 404 || !postError.value ? 404 : 503
    throw createError({
      statusCode,
      statusMessage: statusCode === 400 ? 'Bad Request' : statusCode === 404 ? 'Not Found' : 'Service Unavailable',
      message: statusCode === 503 ? t('blog.unavailable') : t('blog.not_found'),
    })
  }

  const postTitle = computed(() => post.value ? `${post.value.title} | Pontus Göth` : 'Blog | Pontus Göth')
  const postDescription = computed(() => post.value?.description ?? '')
  const postUrl = computed(() => `${siteUrl}${route.path}`)
  const postImage = computed(() => post.value?.image ? `${siteUrl}${post.value.image}` : `${siteUrl}/og-image.jpg`)

  useSeoMeta({
    title: postTitle,
    description: postDescription,
    ogTitle: postTitle,
    ogDescription: postDescription,
    ogImage: postImage,
    ogUrl: postUrl,
    ogType: 'article',
    ogSiteName: 'Pontus Göth — Portfolio',
    twitterCard: 'summary_large_image',
    twitterTitle: postTitle,
    twitterDescription: postDescription,
    twitterImage: postImage,
  })

  // BlogPosting structured data (JSON-LD)
  if (post.value) {
    useHead({
      script: [
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BlogPosting',
            'headline': post.value.title,
            'description': post.value.description,
            'datePublished': post.value.date,
            'url': `${siteUrl}${route.path}`,
            'image': post.value.image ? `${siteUrl}${post.value.image}` : `${siteUrl}/og-image.jpg`,
            'author': {
              '@type': 'Person',
              'name': 'Pontus Göth',
              'url': siteUrl,
            },
            'publisher': {
              '@type': 'Person',
              'name': 'Pontus Göth',
              'url': siteUrl,
            },
          }),
        },
      ],
    })
  }
</script>

<template>
  <article class="max-w-2xl mx-auto py-16">
    <NuxtLink
      :to="localePath('/blog')"
      class="text-sm text-sky-500 hover:text-sky-400 transition mb-8 inline-block"
    >
      &larr; {{ t('blog.back') }}
    </NuxtLink>
    <time
      v-if="post?.date"
      :datetime="post.date"
      class="block text-xs text-slate-400 mt-4 mb-2"
    >
      {{ formatDate(post.date, locale) }}
    </time>
    <h1 class="text-4xl font-bold mb-8">
      {{ post?.title }}
    </h1>
    <div class="prose prose-invert prose-sky max-w-none">
      <ContentRenderer
        v-if="post"
        :value="post"
      />
    </div>
  </article>
</template>
