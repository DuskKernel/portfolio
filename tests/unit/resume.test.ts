import { describe, expect, it } from 'bun:test'
import { getInternalBase, parseResumeLanguage } from '../../server/utils/resume'
import { isResumeRenderPath } from '../../server/utils/resume-render-auth'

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

  it('prefers NITRO_PORT and validates the port', () => {
    expect(getInternalBase({ NITRO_PORT: '4000', PORT: '5000' })).toBe('http://127.0.0.1:4000')
    expect(getInternalBase({ PORT: '5000' })).toBe('http://127.0.0.1:5000')
    expect(getInternalBase({ NITRO_PORT: '80' })).toBe('http://127.0.0.1')
    expect(() => getInternalBase({ NITRO_PORT: '0' })).toThrow('Invalid internal server port')
    expect(() => getInternalBase({ NITRO_PORT: 'invalid' })).toThrow('Invalid internal server port')
  })
})
