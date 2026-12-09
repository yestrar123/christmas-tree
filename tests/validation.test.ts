import { describe, expect, it } from 'vitest'
import {
  charCount,
  LIMITS,
  normalizeContent,
  normalizeName,
  validateDraft,
} from '../src/lib/validation'

describe('留言校验', () => {
  it('按 Unicode 码点计数（emoji 算 1 个字）', () => {
    expect(charCount('圣诞快乐')).toBe(4)
    expect(charCount('🎄')).toBe(1)
    expect(charCount('🎄🎁')).toBe(2)
  })

  it('拒绝空白昵称与空白内容', () => {
    expect(validateDraft({ senderName: '   ', content: '圣诞快乐', isAnonymous: false })).toBe(
      '请留下你的名字或昵称',
    )
    expect(validateDraft({ senderName: '小满', content: '   \n  ', isAnonymous: false })).toBe(
      '祝福内容不能为空',
    )
  })

  it('匿名时可以不填昵称', () => {
    expect(validateDraft({ senderName: '', content: '圣诞快乐', isAnonymous: true })).toBeNull()
  })

  it('限制昵称 30 字、正文 1000 字', () => {
    const name = 'a'.repeat(LIMITS.NAME + 1)
    const content = '祝'.repeat(LIMITS.CONTENT + 1)
    expect(validateDraft({ senderName: name, content: '好', isAnonymous: false })).toContain('30')
    expect(validateDraft({ senderName: 'a', content, isAnonymous: false })).toContain('1000')
    expect(
      validateDraft({
        senderName: 'a'.repeat(LIMITS.NAME),
        content: '祝'.repeat(LIMITS.CONTENT),
        isAnonymous: false,
      }),
    ).toBeNull()
  })

  it('规范化输入：压缩昵称空格、统一换行并去除首尾空白', () => {
    expect(normalizeName('  小   满  ')).toBe('小 满')
    expect(normalizeContent('\r\n  你好\r\n世界  \r\n')).toBe('你好\n世界')
  })
})
