<script setup lang="ts">
  const props = defineProps<{
    name: string
    description: string | null
    url: string
    language: string | null
    stars: number
  }>()

  const { t } = useI18n()

  // Colours updated to match official brand themes where possible
  const languageColors: Record<string, string> = {
    'JavaScript': '#f7df1e', // Official JS yellow
    'TypeScript': '#3178c6', // Official TS blue
    'Python': '#3776AB', // Official Python blue
    'C#': '#68217A', // Official C# purple
    'C++': '#00599C', // Official C++ blue
    'C': '#555555',
    'Go': '#00ADD8', // Official Go blue
    'Rust': '#000000', // Official Rust black
    'Java': '#007396', // Official Java blue
    'Kotlin': '#7F52FF', // Official Kotlin purple
    'Swift': '#FA7343', // Official Swift orange
    'HTML': '#e34c26', // Official HTML orange
    'CSS': '#1572B6', // Official CSS blue
    'Shell': '#89e051',
    'Vue': '#42b883', // Official Vue green
    'PHP': '#777BB4', // Official PHP purple
    'Ruby': '#CC342D', // Official Ruby red
  }

  const langColor = computed(() =>
    props.language ? (languageColors[props.language] ?? '#8b949e') : null,
  )

  const displayDescription = computed(() => props.description || t('projects.no_description'))
</script>

<template>
  <a
    :href="url"
    target="_blank"
    rel="noopener noreferrer"
    class="card group w-full max-w-72 min-h-[11rem] shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] p-5 gap-3"
  >
    <!-- Row 1: Name -->
    <h3 class="text-base font-semibold text-white group-hover:text-sky-300 transition truncate leading-snug">
      {{ name }}
    </h3>

    <!-- Row 2: Description -->
    <p class="text-sm text-neutral-400 flex-1 leading-relaxed line-clamp-3">
      {{ displayDescription }}
    </p>

    <!-- Row 3: Language + stars -->
    <div class="flex items-center justify-between text-sm text-neutral-400 mt-auto">
      <span
        v-if="language"
        class="flex items-center gap-1.5"
      >
        <span
          class="inline-block w-2.5 h-2.5 rounded-full shrink-0 ring-1 ring-white/30"
          :style="{ backgroundColor: langColor ?? undefined }"
        ></span>
        {{ language }}
      </span>
      <span v-else></span>
      <span
        v-if="stars > 0"
        class="flex items-center gap-1"
      >
        &#9733; {{ stars }}
      </span>
    </div>
  </a>
</template>
