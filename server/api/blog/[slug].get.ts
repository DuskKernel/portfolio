import { queryCollection } from '@nuxt/content/server'

const VALID_SLUG = /^[a-z0-9_-]+$/i

export default defineEventHandler(async(event) => {
  const slug = getRouterParam(event, 'slug')
  if (!slug || !VALID_SLUG.test(slug)) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid blog post slug' })
  }

  const post = await queryCollection(event, 'blog').path(`/blog/${slug}`).first()
  if (!post) {
    throw createError({ statusCode: 404, statusMessage: 'Blog post not found' })
  }

  setResponseHeader(event, 'Cache-Control', 'public, max-age=300, stale-while-revalidate=3600')
  return post
})
