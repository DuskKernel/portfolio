<script setup lang="ts">
  import type { RepoSummary } from '#shared/domain/github'

  const props = defineProps<{
    repos: RepoSummary[]
  }>()

  const CARD_WIDTH = 288 // w-72
  const CARD_GAP = 16 // keen-slider spacing

  const containerRef = ref<HTMLElement | null>(null)
  const canScroll = ref(false)

  function checkOverflow() {
    if (!containerRef.value || !props.repos.length) {
      canScroll.value = false
      return
    }
    const totalWidth = props.repos.length * CARD_WIDTH + (props.repos.length - 1) * CARD_GAP
    canScroll.value = totalWidth > containerRef.value.offsetWidth
  }

  let ro: ResizeObserver | null = null

  onMounted(() => {
    checkOverflow()
    ro = new ResizeObserver(checkOverflow)
    if (containerRef.value) ro.observe(containerRef.value)
  })

  watch(() => props.repos.length, async() => {
    await nextTick()
    checkOverflow()
  })

  onUnmounted(() => ro?.disconnect())
</script>

<template>
  <div
    ref="containerRef"
    class="w-full"
  >
    <!-- Mount the carousel only after overflow is known so Keen receives a live element ref. -->
    <ProjectCarousel
      v-if="canScroll"
      :repos="repos"
    />

    <!-- This also provides server-rendered project content before client enhancement. -->
    <div
      v-else
      class="flex flex-wrap justify-center gap-4 py-2"
    >
      <ProjectCard
        v-for="repo in repos"
        :key="repo.id"
        :name="repo.name"
        :description="repo.description"
        :url="repo.url"
        :language="repo.language"
        :stars="repo.stars"
      />
    </div>
  </div>
</template>
