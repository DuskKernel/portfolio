import { describe, expect, it } from 'vitest'
import { parseResumeLanguage, resumePdfPath } from '../../server/utils/resume'
import { isResumeRenderPath, resolveResumeRenderToken } from '../../server/utils/resume-render-auth'

describe('resume utilities', () => {
  it('accepts only supported locales', () => {
    expect(parseResumeLanguage('en')).toBe('en')
    expect(parseResumeLanguage('sv')).toBe('sv')
    expect(parseResumeLanguage('de')).toBeNull()
    expect(parseResumeLanguage(['en'])).toBeNull()
  })

  it('recognizes every internal render path variant', () => {
    expect(isResumeRenderPath('/resume')).toBe(true)
    expect(isResumeRenderPath('/resume/')).toBe(true)
    expect(isResumeRenderPath('/sv/resume')).toBe(true)
    expect(isResumeRenderPath('/sv/resume/')).toBe(true)
    expect(isResumeRenderPath('/Resume')).toBe(true)
    expect(isResumeRenderPath('/SV/Resume/')).toBe(true)
    expect(isResumeRenderPath('/resume.pdf')).toBe(false)
  })

  it('maps each language to its build-time PDF', () => {
    expect(resumePdfPath('en')).toBe('/downloads/resume-en.pdf')
    expect(resumePdfPath('sv')).toBe('/downloads/resume-sv.pdf')
  })

  it('uses a supplied render token only when it is long enough', () => {
    const supplied = 'a'.repeat(64)
    expect(resolveResumeRenderToken(supplied)).toBe(supplied)
    expect(resolveResumeRenderToken('short')).not.toBe('short')
    expect(resolveResumeRenderToken(undefined)).toMatch(/^[0-9a-f]{64}$/)
    expect(resolveResumeRenderToken(undefined)).not.toBe(resolveResumeRenderToken(undefined))
  })
})
