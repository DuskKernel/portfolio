import { queryCollection } from '@nuxt/content/server'

export default defineEventHandler(async(event) => {
  const posts = await queryCollection(event, 'blog')
    .select('path', 'title', 'description', 'date', 'image')
    .order('date', 'DESC')
    .all()

  setResponseHeader(event, 'Cache-Control', 'public, max-age=300, stale-while-revalidate=3600')
  return posts
})
