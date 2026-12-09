import { describe, expect, it } from 'vitest'
import { ApiError, ERROR_TEXT, toApiError } from '../src/lib/errors'

describe('错误映射', () => {
  it('识别 Supabase PostgREST 的普通对象错误', () => {
    const error = toApiError({
      code: 'P0001',
      details: null,
      hint: null,
      message: 'invalid_invitation',
    })
    expect(error).toBeInstanceOf(ApiError)
    expect(error.code).toBe('invalid_invitation')
    expect(error.message).toBe(ERROR_TEXT.invalid_invitation)
  })

  it('识别 Error 实例中的业务错误码', () => {
    expect(toApiError(new Error('duplicate_submission')).code).toBe('duplicate_submission')
    expect(toApiError(new Error('permission denied for function recipient_inbox')).code).toBe('unknown')
  })

  it('识别网络错误并保留已转换错误', () => {
    expect(toApiError(new TypeError('Failed to fetch')).code).toBe('network')
    const existing = new ApiError('locked')
    expect(toApiError(existing)).toBe(existing)
  })
})
