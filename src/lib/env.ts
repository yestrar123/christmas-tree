const rawUrl = (import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const rawKey = (import.meta.env.VITE_SUPABASE_ANON_KEY ?? '').trim()

/**
 * 只有合法的 Supabase 项目地址 + 足够长的公开 key 才算「已配置」。
 * 这里的 key 只能是 anon public key / publishable key，绝不能是 secret。
 */
export const hasSupabase =
  /^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(rawUrl) && rawKey.length >= 20

/**
 * Demo 模式：未配置 Supabase 时，开发环境自动开启；
 * 生产构建默认关闭，除非显式设置 VITE_DEMO_MODE=true。
 */
export const demoEnabled =
  !hasSupabase && (import.meta.env.DEV || String(import.meta.env.VITE_DEMO_MODE).toLowerCase() === 'true')

export const env = {
  supabaseUrl: rawUrl,
  supabaseAnonKey: rawKey,
  musicUrl: (import.meta.env.VITE_MUSIC_URL ?? '').trim(),
}
