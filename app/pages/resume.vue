<script setup lang="ts">
  const { t, locale } = useI18n()
  const route = useRoute()

  const isPdf = computed(() => route.query.pdf === '1')

  useSeoMeta({
    title: () => t('resume.seo_title'),
    description: () => t('resume.seo_description'),
    robots: () => isPdf.value ? 'noindex, nofollow' : 'noindex',
  })
</script>

<template>
  <div :class="isPdf ? 'p-10' : 'py-10'">
    <!-- Download button — web view only -->
    <div
      v-if="!isPdf"
      class="flex justify-end mb-4"
    >
      <a
        :href="`/resume.pdf?lang=${locale}`"
        download="resume.pdf"
        class="btn-outline"
      >
        {{ t("resume.download") }}
      </a>
    </div>

    <!-- Resume document -->
    <div
      data-pdf-ready
      :class="isPdf
        ? 'bg-white text-slate-900'
        : 'bg-slate-800/50 border border-slate-700 rounded-xl shadow-2xl'"
      class="p-8 md:p-10"
    >
      <!-- Header -->
      <div
        :class="isPdf ? 'border-slate-200' : 'border-slate-600'"
        class="mb-6 pb-6 border-b"
      >
        <h1
          :class="isPdf ? 'text-slate-900' : 'text-white'"
          class="text-3xl font-bold"
        >
          Pontus Göth
        </h1>
        <p
          :class="isPdf ? 'text-sky-700' : 'text-sky-400'"
          class="text-lg font-medium mt-1"
        >
          {{ t("resume.title") }}
        </p>
        <div
          :class="isPdf ? 'text-slate-600' : 'text-slate-400'"
          class="flex flex-wrap gap-x-5 gap-y-1 mt-3 text-sm"
        >
          <span>pontus.goth@outlook.com</span>
        </div>
      </div>

      <!-- Summary -->
      <section class="mb-6">
        <h2
          :class="isPdf ? 'text-sky-700' : 'text-sky-400'"
          class="text-xs font-bold uppercase tracking-widest mb-2"
        >
          {{ t("resume.summary_heading") }}
        </h2>
        <p
          :class="isPdf ? 'text-slate-700' : 'text-slate-300'"
          class="text-sm leading-relaxed"
        >
          {{ t("resume.summary_text") }}
        </p>
      </section>

      <!-- Experience -->
      <section class="mb-6">
        <h2
          :class="isPdf ? 'text-sky-700' : 'text-sky-400'"
          class="text-xs font-bold uppercase tracking-widest mb-3"
        >
          {{ t("resume.experience_heading") }}
        </h2>
        <div class="space-y-5">
          <div>
            <div class="flex justify-between items-baseline gap-4">
              <div>
                <h3
                  :class="isPdf ? 'text-slate-900' : 'text-white'"
                  class="font-semibold"
                >
                  {{ t("resume.job1_title") }}
                </h3>
                <p
                  :class="isPdf ? 'text-slate-500' : 'text-slate-400'"
                  class="text-sm"
                >
                  {{ t("resume.job1_company") }}
                </p>
              </div>
              <span
                :class="isPdf ? 'text-slate-600' : 'text-slate-400'"
                class="text-sm whitespace-nowrap shrink-0"
              >{{ t("resume.job1_period") }}</span>
            </div>
            <ul
              :class="isPdf ? 'text-slate-700' : 'text-slate-300'"
              class="mt-2 text-sm list-disc list-inside space-y-1"
            >
              <li>{{ t("resume.job1_bullet1") }}</li>
              <li>{{ t("resume.job1_bullet2") }}</li>
            </ul>
          </div>

          <div>
            <div class="flex justify-between items-baseline gap-4">
              <div>
                <h3
                  :class="isPdf ? 'text-slate-900' : 'text-white'"
                  class="font-semibold"
                >
                  {{ t("resume.job2_title") }}
                </h3>
                <p
                  :class="isPdf ? 'text-slate-500' : 'text-slate-400'"
                  class="text-sm"
                >
                  {{ t("resume.job2_company") }}
                </p>
              </div>
              <span
                :class="isPdf ? 'text-slate-600' : 'text-slate-400'"
                class="text-sm whitespace-nowrap shrink-0"
              >{{ t("resume.job2_period") }}</span>
            </div>
            <ul
              :class="isPdf ? 'text-slate-700' : 'text-slate-300'"
              class="mt-2 text-sm list-disc list-inside space-y-1"
            >
              <li>{{ t("resume.job2_bullet1") }}</li>
              <li>{{ t("resume.job2_bullet2") }}</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- Education -->
      <section class="mb-6">
        <h2
          :class="isPdf ? 'text-sky-700' : 'text-sky-400'"
          class="text-xs font-bold uppercase tracking-widest mb-3"
        >
          {{ t("resume.education_heading") }}
        </h2>
        <div class="flex justify-between items-baseline gap-4">
          <div>
            <h3
              :class="isPdf ? 'text-slate-900' : 'text-white'"
              class="font-semibold"
            >
              {{ t("resume.edu1_degree") }}
            </h3>
            <p
              :class="isPdf ? 'text-slate-500' : 'text-slate-400'"
              class="text-sm"
            >
              {{ t("resume.edu1_institution") }}
            </p>
          </div>
          <span
            :class="isPdf ? 'text-slate-600' : 'text-slate-400'"
            class="text-sm whitespace-nowrap shrink-0"
          >{{ t("resume.edu1_period") }}</span>
        </div>
      </section>

      <!-- Skills -->
      <section>
        <h2
          :class="isPdf ? 'text-sky-700' : 'text-sky-400'"
          class="text-xs font-bold uppercase tracking-widest mb-3"
        >
          {{ t("resume.skills_heading") }}
        </h2>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="skill in ['JavaScript', 'TypeScript', 'Node.js', 'Vue', 'Nuxt', 'Docker', 'Linux', 'Python', 'C#']"
            :key="skill"
            :class="isPdf ? 'bg-slate-100 text-slate-700' : 'bg-slate-700 text-slate-200'"
            class="px-2.5 py-0.5 text-sm rounded-full"
          >
            {{ skill }}
          </span>
        </div>
      </section>
    </div>
  </div>
</template>
