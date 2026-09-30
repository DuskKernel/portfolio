<script setup lang="ts">
  const { t } = useI18n()
  const route = useRoute()

  const siteUrl = 'https://portfolio.kosuiroom.ovh'
  const pageUrl = computed(() => route.path === '/' ? siteUrl : `${siteUrl}${route.path}`)

  useSeoMeta({
    title: () => t('home.seo_title'),
    description: () => t('home.seo_description'),
    ogTitle: () => t('home.seo_title'),
    ogDescription: () => t('home.seo_description'),
    ogImage: `${siteUrl}/og-image.jpg`,
    ogImageAlt: () => t('home.og_image_alt'),
    ogUrl: pageUrl,
    ogType: 'website',
    ogSiteName: 'Pontus Göth — Portfolio',
    twitterCard: 'summary_large_image',
    twitterTitle: () => t('home.seo_title'),
    twitterDescription: () => t('home.seo_description'),
    twitterImage: `${siteUrl}/og-image.jpg`,
    twitterImageAlt: () => t('home.og_image_alt'),
  })

  // Person structured data (JSON-LD)
  useHead({
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Person',
          'name': 'Pontus Göth',
          'url': siteUrl,
          'jobTitle': 'Developer',
          'sameAs': [
            'https://www.linkedin.com/in/pontusgoeth',
            'https://github.com/redines',
          ],
          'image': `${siteUrl}/profile.jpg`,
        }),
      },
    ],
  })

  // Fetched server-side; token stays in the server runtime config.
  const { data: repos, error: reposError } = await useFetch('/api/github-repos')
</script>

<template>
  <div class="py-10 lg:py-20 space-y-16 lg:space-y-24">
    <!-- Hero: stacked on mobile, side-by-side on large screens -->
    <div class="flex flex-col items-center lg:flex-row lg:items-center lg:gap-20">
      <!-- Profile photo -->
      <div
        class="shrink-0 bg-gradient-to-b from-blue-700 to-blue-400 rounded-full w-44 h-44 sm:w-56 sm:h-56 lg:w-80 lg:h-80 relative overflow-hidden"
      >
        <NuxtImg
          src="/profile.jpg"
          :alt="t('home.alt_profile')"
          class="w-full h-full object-cover"
          loading="eager"
          fetchpriority="high"
          densities="1x 2x"
          sizes="176px sm:224px lg:320px"
          width="320"
          height="320"
        />
      </div>

      <!-- Name and bio -->
      <div class="mt-8 lg:mt-0 flex flex-col items-center lg:items-start">
        <h1
          class="text-4xl sm:text-5xl lg:text-6xl font-bold text-center lg:text-left"
        >
          Pontus Göth
        </h1>
        <div class="mt-5 space-y-4 text-lg sm:text-xl lg:text-xl text-center lg:text-left max-w-xl lg:max-w-2xl text-neutral-300 leading-relaxed">
          <p>{{ t("home.bio_hi") }}</p>
          <p>{{ t("home.bio_line1") }}</p>
          <p>{{ t("home.bio_line2") }}</p>
        </div>
      </div>
    </div>

    <!-- Projects -->
    <div class="w-full">
      <h2 class="text-2xl sm:text-3xl font-semibold mb-6 text-center">
        {{ t("home.projects") }}
      </h2>
      <p
        v-if="reposError"
        class="text-center text-neutral-400 text-sm"
        role="status"
      >
        {{ t('home.repos_unavailable') }}
      </p>
      <ProjectSlider
        v-else-if="repos?.length"
        :repos="repos"
      />
      <p
        v-else
        class="text-center text-neutral-400 text-sm"
      >
        {{ t('home.no_repos') }}
      </p>
    </div>

    <!-- Get in touch -->
    <GetInTouch />
  </div>
</template>
