export const LIMITS = {
  NAME: 30,
  CONTENT: 1000,
} as const

/** 按 Unicode 码点计数，与数据库 char_length 保持一致 */
export function charCount(text: string): number {
  return Array.from(text).length
}

export function normalizeName(input: string): string {
  return input.replace(/\s+/g, ' ').trim()
}

export function normalizeContent(input: string): string {
  return input.replace(/\r\n?/g, '\n').trim()
}

export interface DraftInput {
  senderName: string
  content: string
  isAnonymous: boolean
}

/** 返回中文错误提示；合法时返回 null */
export function validateDraft(input: DraftInput): string | null {
  const name = normalizeName(input.senderName)
  const content = normalizeContent(input.content)

  if (!input.isAnonymous) {
    if (!name) return '请留下你的名字或昵称'
    if (charCount(name) > LIMITS.NAME) return `昵称最多 ${LIMITS.NAME} 个字符`
  }

  if (!content) return '祝福内容不能为空'
  if (charCount(content) > LIMITS.CONTENT) return `祝福最多 ${LIMITS.CONTENT} 个字符`

  return null
}
