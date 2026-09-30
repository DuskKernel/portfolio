export default defineNuxtRouteMiddleware((to) => {
  if (!String(to.name).startsWith('resume')) return

  const isPdf = to.query.pdf === '1'
  to.meta.layout = isPdf ? 'print' : 'default'

  if (!import.meta.dev && !isPdf) {
    const firstSegment = to.path.slice(1).split('/')[0]?.toLowerCase()
    return navigateTo(firstSegment === 'sv' ? '/sv' : '/')
  }
})
