import { useEffect, useState, type FormEvent } from 'react'
import { toApiError } from '../lib/errors'
import { navigate } from '../lib/route'
import { api, isDemo } from '../services/api'
import { IconArrowLeft, IconLock } from '../components/Icons'
import { SiteHeader } from '../components/SiteHeader'
import { Snowfall } from '../components/Snowfall'
import { Starfield } from '../components/Starfield'

export function RecipientLoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    api
      .hasSession()
      .then((has) => {
        if (!cancelled && has) navigate('/inbox')
      })
      .catch(() => {
        // 未配置时停留在登录页
      })
    return () => {
      cancelled = true
    }
  }, [])

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (pending) return
    setPending(true)
    setError('')
    try {
      await api.signIn(email.trim(), password)
      navigate('/inbox')
    } catch (err) {
      setError(toApiError(err).message)
    } finally {
      setPending(false)
    }
  }

  const fillDemo = () => {
    setEmail('demo@example.com')
    setPassword('demo1234')
  }

  return (
    <div className="relative min-h-[100dvh] overflow-hidden">
      <Starfield />
      <Snowfall />
      <SiteHeader
        right={
          <a href="#/" className="btn-ghost !px-3 !py-1.5 text-[11px]">
            <IconArrowLeft className="h-3.5 w-3.5" />
            回到树
          </a>
        }
      />

      <main id="main" className="relative z-10 mx-auto flex min-h-[100dvh] max-w-md flex-col items-center justify-center px-5 py-24">
        <div className="w-full rounded-3xl border border-cream-100/10 bg-pine-900/55 p-7 shadow-2xl backdrop-blur-md sm:p-8">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-500/30 bg-gold-500/10">
            <IconLock className="h-5 w-5 text-gold-300" />
          </span>
          <p className="mt-5 text-[10px] tracking-[0.4em] text-gold-400/70">FOR THE RECIPIENT</p>
          <h1 className="mt-2 font-serif text-2xl text-cream-50">收件人登录</h1>
          <p className="mt-2 text-xs leading-5 text-cream-100/45">
            只有收件人可以从这里拆开信封。本页面不提供注册。
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="mb-2 block text-[11px] tracking-[0.2em] text-cream-100/45">
                邮箱
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                inputMode="email"
                className="w-full rounded-xl border border-cream-100/15 bg-white/[0.04] px-4 py-3 text-base text-cream-50 outline-none transition placeholder:text-cream-100/25 focus:border-gold-400/70 focus:ring-2 focus:ring-gold-400/20"
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label htmlFor="login-password" className="mb-2 block text-[11px] tracking-[0.2em] text-cream-100/45">
                密码
              </label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="current-password"
                className="w-full rounded-xl border border-cream-100/15 bg-white/[0.04] px-4 py-3 text-base text-cream-50 outline-none transition placeholder:text-cream-100/25 focus:border-gold-400/70 focus:ring-2 focus:ring-gold-400/20"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-wine-400/25 bg-wine-500/10 px-4 py-3 text-xs leading-5 text-cream-100/75">
                {error}
              </p>
            )}

            <button type="submit" disabled={pending} className="btn-gold w-full">
              {pending ? '正在登录…' : '登录'}
            </button>
          </form>

          {isDemo && (
            <div className="mt-5 rounded-xl border border-gold-500/20 bg-gold-500/[0.06] p-4">
              <p className="text-[11px] leading-5 text-cream-100/55">
                演示账号：demo@example.com / demo1234
              </p>
              <button
                type="button"
                onClick={fillDemo}
                className="mt-2 text-[11px] text-gold-300 underline underline-offset-4"
              >
                填入演示账号
              </button>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-[10px] leading-5 text-cream-100/25">
          忘记密码？请让项目发起人在 Supabase 后台重置。
        </p>
      </main>
    </div>
  )
}
