import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { env, hasSupabase } from './env'

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!hasSupabase) throw new Error('supabase_not_configured')
  if (!client) {
    client = createClient(env.supabaseUrl, env.supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        // 使用 Hash 路由，关闭 Supabase 对 URL 的自动解析，避免与邀请 token 冲突
        detectSessionInUrl: false,
      },
    })
  }
  return client
}
