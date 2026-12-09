import { demoEnabled, hasSupabase } from '../lib/env'
import { ApiError } from '../lib/errors'
import { demoApi } from './demo'
import { realApi } from './real'
import type { TreeApi } from './types'

const unconfiguredApi: TreeApi = {
  async loadHome() {
    throw new ApiError('not_configured')
  },
  async submitMessage() {
    throw new ApiError('not_configured')
  },
  async signIn() {
    throw new ApiError('not_configured')
  },
  async signOut() {
    // 无配置时无需处理
  },
  async hasSession() {
    return false
  },
  async loadInbox() {
    throw new ApiError('not_configured')
  },
  async markRead() {
    throw new ApiError('not_configured')
  },
  async loadSpecialLetter() {
    throw new ApiError('not_configured')
  },
}

export const isDemo = demoEnabled
export const isSupabaseConfigured = hasSupabase
export const api: TreeApi = hasSupabase ? realApi : demoEnabled ? demoApi : unconfiguredApi
