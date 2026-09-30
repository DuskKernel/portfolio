import { isResumeRenderPath, resumeRenderToken } from '../utils/resume-render-auth'

export default defineEventHandler((event) => {
  const url = getRequestURL(event)
  if (!isResumeRenderPath(url.pathname) || url.searchParams.get('pdf') !== '1') return

  if (getRequestHeader(event, 'x-resume-render-token') !== resumeRenderToken) {
    throw createError({ statusCode: 404, statusMessage: 'Page not found' })
  }
})
