<script setup lang="ts">
  import type { KeenSliderInstance } from 'keen-slider'
  import { useKeenSlider } from 'keen-slider/vue'
  import 'keen-slider/keen-slider.min.css'
  import type { RepoSummary } from '#shared/domain/github'

  const props = defineProps<{
    repos: RepoSummary[]
  }>()

  const { t } = useI18n()
  const currentSlide = ref(0)
  const visibleSlides = ref(new Set<number>())

  function syncSliderState(slider: KeenSliderInstance) {
    currentSlide.value = slider.track.details.rel
    visibleSlides.value = new Set(
      slider.track.details.slides
        .map((slide, index) => slide.portion > 0 ? index : -1)
        .filter((index) => index >= 0),
    )
  }

  const [sliderRef, instanceRef] = useKeenSlider({
    slides: { perView: 'auto', spacing: 16 },
    loop: props.repos.length > 1,
    mode: 'snap',
    created: syncSliderState,
    detailsChanged: syncSliderState,
  })
</script>

<template>
  <section
    role="region"
    :aria-label="t('projects.carousel_label')"
  >
    <div
      class="relative overflow-hidden w-full"
      style="mask-image: linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%); -webkit-mask-image: linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%);"
    >
      <div
        ref="sliderRef"
        class="keen-slider"
      >
        <div
          v-for="(repo, index) in repos"
          :key="repo.id"
          :inert="!visibleSlides.has(index)"
          :aria-hidden="!visibleSlides.has(index)"
          class="keen-slider__slide !min-w-full !max-w-full sm:!min-w-72 sm:!max-w-72 flex justify-center px-2 py-2"
        >
          <ProjectCard
            :name="repo.name"
            :description="repo.description"
            :url="repo.url"
            :language="repo.language"
            :stars="repo.stars"
          />
        </div>
      </div>
    </div>

    <div class="mt-3 flex items-center justify-center gap-3">
      <button
        type="button"
        class="flex items-center justify-center bg-slate-800 text-white rounded-full w-10 h-10 shadow hover:bg-slate-700 transition focus-visible:ring-2 focus-visible:ring-sky-400"
        :aria-label="t('projects.previous')"
        @click="instanceRef?.prev()"
      >
        &#8592;
      </button>
      <span
        class="sr-only"
        aria-live="polite"
      >
        {{ t('projects.slide_status', { current: currentSlide + 1, total: repos.length }) }}
      </span>
      <button
        type="button"
        class="flex items-center justify-center bg-slate-800 text-white rounded-full w-10 h-10 shadow hover:bg-slate-700 transition focus-visible:ring-2 focus-visible:ring-sky-400"
        :aria-label="t('projects.next')"
        @click="instanceRef?.next()"
      >
        &#8594;
      </button>
    </div>
  </section>
</template>
