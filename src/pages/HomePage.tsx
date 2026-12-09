import { useEffect, useState } from 'react'
import { ApiError, toApiError } from '../lib/errors'
import { isChristmasDay } from '../lib/time'
import { navigate } from '../lib/route'
import { useCountdown } from '../hooks/useCountdown'
import { api, isDemo, isSupabaseConfigured } from '../services/api'
import type { OrnamentType, SubmitResult, TreeHome } from '../types'
import { Celebration } from '../components/Celebration'
import { ChristmasTree } from '../components/ChristmasTree'
import { Composer } from '../components/Composer'
import { Countdown } from '../components/Countdown'
import { IconLock, IconSparkle, IconStar } from '../components/Icons'
import { Modal } from '../components/Modal'
import { MusicToggle } from '../components/MusicToggle'
import { SiteHeader } from '../components/SiteHeader'
import { Snowfall } from '../components/Snowfall'
import { Starfield } from '../components/Starfield'

interface HomePageProps {
  token: string | null
  rawToken: string | null
}

type HomeState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'ready'; home: TreeHome }
  | { status: 'error'; error: ApiError }

type Notice = 'locked' | 'recipient' | null

export function HomePage({ token, rawToken }: HomePageProps) {
  const [state, setState] = useState<HomeState>({ status: token ? 'loading' : 'idle' })
  const [reloadKey, setReloadKey] = useState(0)
  const [composerOpen, setComposerOpen] = useState(false)
  const [notice, setNotice] = useState<Notice>(null)
  const [newOrnamentId, setNewOrnamentId] = useState<string | null>(null)

  useEffect(() => {
    if (!token) {
      setState({ status: 'idle' })
      return
    }
    let cancelled = false
    setState({ status: 'loading' })

    api
      .loadHome(token)
      .then((home) => {
        if (!cancelled) setState({ status: 'ready', home })
      })
      .catch((error: unknown) => {
        if (!cancelled) setState({ status: 'error', error: toApiError(error) })
      })

    return () => {
      cancelled = true
    }
  }, [token, reloadKey])

  const home = state.status === 'ready' ? state.home : null
  const offset = home ? Date.parse(home.serverNow) - Date.now() : 0
  const remaining = useCountdown(home?.unlockAt, offset)

  const handleOrnamentClick = (): void => {
    if (!home) return
    setNotice(home.isUnlocked ? 'recipient' : 'locked')
  }

  const handleSubmitted = (result: SubmitResult, type: OrnamentType): void => {
    setNewOrnamentId(result.id)
    setState((current) =>
      current.status === 'ready'
        ? {
            status: 'ready',
            home: {
              ...current.home,
              messageCount: current.home.messageCount + 1,
              ornaments: [
                ...current.home.ornaments,
                { id: result.id, type, slot: result.slot },
              ],
            },
          }
        : current,
    )
  }

  const headerRight = (
    <>
      <MusicToggle />
      <a
        href="#/recipient"
        className="rounded-full border border-cream-100/15 px-3 py-1.5 text-[11px] text-cream-100/60 transition hover:border-gold-400/50 hover:text-gold-300"
      >
        收件人
      </a>
    </>
  )

  const renderBody = () => {
    if (state.status === 'loading') {
      return (
        <main id="main" className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center gap-6 px-6 text-center">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-gold-500/10 blur-2xl" />
            <svg viewBox="0 0 120 150" className="relative h-44 w-36 animate-pulse" aria-hidden="true">
              <path d="M60 8 L104 78 L84 78 L112 130 L8 130 L36 78 L16 78 Z" fill="#123123" />
              <rect x="52" y="126" width="16" height="20" fill="#3A2417" rx="2" />
            </svg>
          </div>
          <p className="text-sm tracking-[0.3em] text-cream-100/45">正在点亮这棵树…</p>
        </main>
      )
    }

    if (state.status === 'error') {
      return (
        <main id="main" className="relative z-10 mx-auto flex min-h-[100dvh] max-w-md flex-col items-center justify-center px-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold-500/30 bg-gold-500/10">
            <IconLock className="h-6 w-6 text-gold-300" />
          </span>
          <h1 className="mt-6 font-serif text-2xl text-cream-50">这棵树暂时没有为你打开</h1>
          <p className="mt-3 text-sm leading-6 text-cream-100/55">{state.error.message}</p>
          <div className="mt-8 flex gap-3">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setReloadKey((value) => value + 1)}
            >
              重新加载
            </button>
            <a href="#/recipient" className="btn-ghost">
              我是收件人
            </a>
          </div>
        </main>
      )
    }

    if (!token) {
      const invalid = Boolean(rawToken)
      return (
        <main id="main" className="relative z-10 mx-auto flex min-h-[100dvh] max-w-md flex-col items-center justify-center px-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold-500/30 bg-gold-500/10">
            <IconLock className="h-6 w-6 text-gold-300" />
          </span>

          {invalid ? (
            <>
              <h1 className="mt-6 font-serif text-2xl text-cream-50">邀请链接好像不完整</h1>
              <p className="mt-3 text-sm leading-6 text-cream-100/55">
                链接格式不正确，请向邀请你的人确认完整链接，或者让对方重新生成一条。
              </p>
            </>
          ) : (
            <>
              <p className="mt-6 text-[10px] tracking-[0.5em] text-gold-400/70">
                PRIVATE INVITATION
              </p>
              <h1 className="mt-4 font-serif text-3xl leading-snug text-cream-50 text-glow-gold">
                这是一棵
                <br />
                只为一个人点亮的圣诞树
              </h1>
              <p className="mt-4 text-sm leading-6 text-cream-100/55">
                请使用朋友发来的私人邀请链接进入。如果你就是收件人，可以直接登录，看看树顶有没有留给你的星星。
              </p>

              {isDemo && (
                <div className="mt-8 w-full rounded-2xl border border-gold-500/25 bg-gold-500/[0.06] p-5">
                  <p className="text-xs text-gold-300">当前是演示模式，没有连接数据库。</p>
                  <button
                    type="button"
                    className="btn-gold mt-4 w-full"
                    onClick={() => navigate('/i/demo-christmas-tree-2026')}
                  >
                    <IconStar className="h-4 w-4" />
                    进入演示圣诞树
                  </button>
                  <p className="mt-2 text-[10px] text-cream-100/35">
                    演示收件人账号：demo@example.com / demo1234
                  </p>
                </div>
              )}

              {!isDemo && !isSupabaseConfigured && (
                <div className="mt-8 w-full rounded-2xl border border-cream-100/10 bg-white/[0.03] p-5">
                  <p className="text-xs leading-6 text-cream-100/55">
                    网站还没有完成数据库配置。请按照 SETUP.md 填写 Supabase 配置后重新构建。
                  </p>
                </div>
              )}
            </>
          )}

          <div className="mt-7 flex items-center gap-3 text-xs">
            <a href="#/recipient" className="text-cream-100/45 underline-offset-4 transition hover:text-gold-300 hover:underline">
              收件人入口
            </a>
          </div>
          <p className="mt-10 text-[10px] text-cream-100/25">仅凭邀请进入 · 请勿公开转发</p>
        </main>
      )
    }

    if (state.status === 'idle') {
      // 有 token 时不会进入这里，保留兜底
      return <main id="main" className="min-h-[100dvh]" />
    }

    const current = state.status === 'ready' ? state.home : null
    if (!current) return null

    const full = current.messageCount >= current.maxMessages
    const celebrate =
      current.isUnlocked && isChristmasDay(current.serverNow, current.timezone)

    return (
      <>
        <main id="main" className="relative z-10 pb-28">
          <section className="mx-auto flex w-full max-w-xl flex-col items-center px-5 pt-24 text-center sm:pt-28">
            <p className="text-[10px] tracking-[0.5em] text-gold-400/70">
              2026 · 冬 · FOR YOU
            </p>
            <h1 className="mt-4 font-serif text-[42px] leading-none text-cream-50 text-glow-gold sm:text-5xl">
              {current.recipientName}
            </h1>
            <p className="mt-5 text-sm text-cream-100/70">{current.description}</p>
            <p className="mt-1.5 text-xs text-cream-100/40">{current.subtitle}</p>

            <div className="mt-5 flex items-center gap-2.5 rounded-full border border-cream-100/10 bg-white/[0.03] px-4 py-1.5 text-[11px] text-cream-100/55">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
              已收到 {current.messageCount} 份祝福
              <span className="text-cream-100/20">·</span>
              <span>{current.maxMessages - current.messageCount} 个空位</span>
            </div>
          </section>

          <section className="mx-auto mt-2 w-full max-w-[560px] px-2">
            <ChristmasTree
              ornaments={current.ornaments}
              newOrnamentId={newOrnamentId}
              hasSpecialLetter={current.hasSpecialLetter}
              onOrnamentClick={handleOrnamentClick}
              onStarClick={handleOrnamentClick}
              className="tree-shadow w-full"
            />
          </section>

          <section className="mx-auto w-full max-w-md px-6 text-center">
            <Countdown
              remaining={remaining}
              unlocked={current.isUnlocked}
              title={current.isUnlocked ? undefined : '距离拆开祝福还有'}
              className="mb-7"
            />

            <button
              type="button"
              onClick={() => setComposerOpen(true)}
              disabled={full}
              className="btn-gold w-full sm:w-auto sm:px-12"
            >
              <IconSparkle className="h-4 w-4" />
              {full ? '树上的位置已经满啦' : '写下祝福'}
            </button>
            <p className="mt-3 text-[11px] leading-5 text-cream-100/35">
              最多 1000 字 · 提交后立即挂上树 · 内容圣诞节开启
            </p>

            <footer className="mt-12 flex flex-col items-center gap-2 text-[10px] text-cream-100/30">
              <div className="flex items-center gap-3">
                <a href="#/recipient" className="transition hover:text-gold-300">
                  收件人入口
                </a>
                <span className="h-1 w-1 rounded-full bg-cream-100/20" />
                <span>仅凭邀请进入 · 请勿公开转发</span>
              </div>
              <span>属于你的圣诞树 · 2026</span>
            </footer>
          </section>
        </main>

        {current && (
          <Composer
            open={composerOpen}
            token={token}
            recipientName={current.recipientName}
            onClose={() => setComposerOpen(false)}
            onSubmitted={handleSubmitted}
          />
        )}

        <Modal
          open={notice !== null}
          onClose={() => setNotice(null)}
          labelledBy="ornament-notice-title"
          panelClassName="paper"
        >
          <div className="px-7 py-9 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-gold-500/30 bg-gold-500/10">
              <IconLock className="h-5 w-5 text-gold-300" />
            </span>
            <h2 id="ornament-notice-title" className="mt-5 font-serif text-xl leading-8 text-pine-950">
              {notice === 'locked'
                ? '这份祝福还没有到开启时间。'
                : '这份祝福由收件人亲自打开'}
            </h2>
            <p className="mt-3 text-sm leading-6 text-pine-900/55">
              {notice === 'locked'
                ? '等到圣诞节，整棵树会一起亮起来。'
                : '树上的每一封信，都留给同一个她。'}
            </p>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="btn-paper-primary mt-6 w-full"
            >
              好的
            </button>
          </div>
        </Modal>

        {celebrate && <Celebration variant="guest" />}
      </>
    )
  }

  return (
    <div className="relative min-h-[100dvh] overflow-hidden">
      <Starfield />
      <Snowfall />
      <SiteHeader right={headerRight} />
      {renderBody()}
    </div>
  )
}
