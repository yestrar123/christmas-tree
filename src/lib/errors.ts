export type ApiErrorCode =
  | 'invalid_invitation'
  | 'invitation_expired'
  | 'max_uses_reached'
  | 'rate_limited'
  | 'duplicate_submission'
  | 'tree_full'
  | 'invalid_content'
  | 'unauthorized'
  | 'locked'
  | 'not_found'
  | 'not_configured'
  | 'network'
  | 'unknown'

export const ERROR_TEXT: Record<ApiErrorCode, string> = {
  invalid_invitation: '邀请链接无效，或已被更换。请向邀请你的人确认链接。',
  invitation_expired: '这份邀请已经过期了。',
  max_uses_reached: '这份邀请链接已达到使用上限。',
  rate_limited: '提交有点太频繁啦，请稍后再试。',
  duplicate_submission: '好像刚刚已经提交过这条祝福啦。',
  tree_full: '树上的位置已经挂满啦，谢谢你这份心意。',
  invalid_content: '祝福内容不符合要求，请检查后再试。',
  unauthorized: '请先以收件人身份登录。',
  locked: '这份祝福还没有到开启时间。',
  not_found: '没有找到这份内容。',
  not_configured: '网站还没有完成数据库配置，暂时无法提交或读取祝福。',
  network: '网络不太稳定，请稍后再试。',
  unknown: '出了点小状况，请稍后再试。',
}

export class ApiError extends Error {
  readonly code: ApiErrorCode

  constructor(code: ApiErrorCode, message?: string) {
    super(message ?? ERROR_TEXT[code])
    this.name = 'ApiError'
    this.code = code
  }
}

const KNOWN_CODES: ApiErrorCode[] = [
  'invalid_invitation',
  'invitation_expired',
  'max_uses_reached',
  'rate_limited',
  'duplicate_submission',
  'tree_full',
  'invalid_content',
  'unauthorized',
  'locked',
  'not_found',
  'not_configured',
]

/**
 * 把 Supabase / 网络错误转换成带中文提示的 ApiError。
 * 数据库函数通过 raise exception 'xxx' 返回的错误码会出现在 message 中。
 */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  const message =
    error instanceof Error
      ? error.message
      : typeof error === 'object' &&
          error !== null &&
          typeof (error as { message?: unknown }).message === 'string'
        ? (error as { message: string }).message
        : String(error ?? '')

  const code = KNOWN_CODES.find((item) => message.includes(item))
  if (code) return new ApiError(code)

  if (/failed to fetch|networkerror|load failed|fetch failed|network request failed|timed? ?out/i.test(message)) {
    return new ApiError('network')
  }

  if (message) console.warn('[api]', message)
  return new ApiError('unknown')
}
