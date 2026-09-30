<script setup lang="ts">
  const route = useRoute()
  const transitionName = ref('slide-left')
  const localeHead = useLocaleHead()

  useHead(() => ({
    htmlAttrs: localeHead.value.htmlAttrs,
    link: localeHead.value.link,
    meta: localeHead.value.meta,
  }))

  function getDepth(routeName: unknown) {
    const name = String(routeName)
    if (name.startsWith('blog-slug')) return 2
    if (name.startsWith('blog')) return 1
    if (name.startsWith('resume')) return 1
    return 0
  }

  let prevDepth = getDepth(route.name)

  watch(() => route.name, (newName) => {
    const newDepth = getDepth(newName)
    transitionName.value = newDepth >= prevDepth ? 'slide-left' : 'slide-right'
    prevDepth = newDepth
  })
</script>

<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage :transition="{ name: transitionName, mode: 'out-in' }" />
  </NuxtLayout>
</template>
