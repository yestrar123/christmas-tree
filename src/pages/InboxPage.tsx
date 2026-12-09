import { useEffect, useState } from 'react'
import { ApiError, toApiError } from '../lib/errors'
import { downloadTextFile, messagesToCsv, messagesToJson } from '../lib/export'
import { navigate } from '../lib/route'
import { formatDateTime, isChristmasDay } from '../lib/time'
import { useCountdown } from '../hooks/useCountdown'
import { api } from '../services/api'
import type { Inbox, InboxMessage, Ornament, SpecialLetter } from '../types'
import { Celebration } from '../components/Celebration'
import { ChristmasTree } from '../components/ChristmasTree'
import { Countdown } from '../components/Countdown'
import { IconDownload, IconLock, IconStar } from '../components/Icons'
import { LetterModal } from '../components/LetterModal'
import { MessageCardModal } from '../components/MessageCardModal'
import { Modal } from '../components/Modal'
import { MusicToggle } from '../components/MusicToggle'
import { OrnamentGlyph } from '../components/ornaments'
import { SiteHeader } from '../components/SiteHeader'
import { Snowfall } from '../components/Snowfall'
import { Starfield } from '../components/Starfield'

export function InboxPage() {
  const [status, setStatus] = useState<'checking' | 'ready' | 'error'>('checking')
  const [error, setError] = useState<ApiError | null>(null)
  const [inbox, setInbox] = useState<Inbox | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [selected, setSelected] = useState<InboxMessage | null>(null)
  const [letter, setLetter] = useState<SpecialLetter | null>(null)
  const [letterLoading, setLetterLoading] = useState(false)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState(false)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    let cancelled = false
    setStatus('checking')
    setError(null)

    void (async () => {
      try {
        const signedIn = await api.hasSession()
        if (cancelled) return
        if (!signedIn) {
          navigate('/recipient')
          return
        }
        const data = await api.loadInbox()
        if (cancelled) return
        setInbox(data)
        setStatus('ready')
      } catch (err) {
        if (!cancelled) {
          setError(toApiError(err))
          setStatus('error')
        }
      }
    })()

    return () => {
      cancelled = true
    }
  }, [reloadKey])

  const offset = inbox ? Date.parse(inbox.serverNow) - Date.now() : 0
  const remaining = useCountdown(inbox?.unlockAt, offset)

  const messages = inbox
    ? [...inbox.messages].sort(
        (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
      )
    : []
  const unread = inbox ? inbox.messages.filter((message) => !message.isRead).length : 0
  const ornaments: Ornament[] = inbox
    ? inbox.messages.map((message) => ({
        id: message.id,
        type: message.ornamentType,
        slot: message.slot,
      }))
    : []

  const openMessage = (message: InboxMessage) => {
    if (!inbox) return
    if (inbox.locked) {
      setNotice(true)
      return
    }
    setSelected(message)
    if (!message.isRead) {
      api
        .markRead(message.id)
        .then(() => {
          setInbox((current) =>
            current
              ? {
                  ...current,
                  messages: current.messages.map((item) =>
                    item.id === message.id ? { ...item, isRead: true } : item,
                  ),
                }
              : current,
          )
        })
        .catch(() => {
          // 标记已读失败不影响阅读
        })
    }
  }

  const handleOrnament = (ornament: Ornament) => {
    if (!inbox) return
    if (inbox.locked) {
      setNotice(true)
      return
    }
    const target = inbox.messages.find((message) => message.slot === ornament.slot)
    if (target) openMessage(target)
  }

  const openLetter = async () => {
    if (!inbox || inbox.locked || letterLoading) return
    setLetterLoading(true)
    setActionError('')
    try {
      const data = await api.loadSpecialLetter()
      setLetter(data)
      setInbox((current) =>
        current && current.special
          ? { ...current, special: { ...current.special, isRead: true } }
          : current,
      )
    } catch (err) {
      setActionError(toApiError(err).message)
    } finally {
      setLetterLoading(false)
    }
  }

  const handleStar = () => {
    if (!inbox) return
    if (inbox.locked) {
      setNotice(true)
      return
    }
    if (inbox.special?.exists) void openLetter()
  }

  const handleExport = (format: 'json' | 'csv') => {
    if (!inbox || inbox.locked) return
    const stamp = new Date().toISOString().slice(0, 10)
    if (format === 'json') {
      downloadTextFile(
        `christmas-tree-messages-${stamp}.json`,
        messagesToJson(inbox.recipientName, messages),
        'application/json;charset=utf-8',
      )
    } else {
      downloadTextFile(
        `christmas-tree-messages-${stamp}.csv`,
        messagesToCsv(messages, inbox.timezone),
        'text/csv;charset=utf-8',
      )
    }
  }

  const handleSignOut = async () => {
    if (signingOut) return
    setSigningOut(true)
    try {
      await api.signOut()
    } finally {
      navigate('/recipient')
      setSigningOut(false)
    }
  }

  const headerRight = (
    <>
      <MusicToggle />
      <button
        type="button"
        onClick={handleSignOut}
        disabled={signingOut}
        className="rounded-full border border-cream-100/15 px-3 py-1.5 text-[11px] text-cream-100/60 transition hover:border-gold-400/50 hover:text-gold-300 disabled:opacity-50"
      >
        退出
      </button>
    </>
  )

  const renderBody = () => {
    if (status === 'checking') {
      return (
        <main id="main" className="relative z-10 flex min-h-[100dvh] flex-col items-center justify-center gap-4 px-6 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-500/30 bg-gold-500/10 animate-pulse">
            <IconStar className="h-5 w-5 text-gold-300" />
          </span>
          <p className="text-sm tracking-[0.3em] text-cream-100/45">正在核对收件人身份…</p>
        </main>
      )
    }

    if (status === 'error' || !inbox) {
      const unauthorized = error?.code === 'unauthorized' || error?.code === 'not_configured'
      return (
        <main id="main" className="relative z-10 mx-auto flex min-h-[100dvh] max-w-md flex-col items-center justify-center px-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full border border-gold-500/30 bg-gold-500/10">
            <IconLock className="h-6 w-6 text-gold-300" />
          </span>
          <h1 className="mt-6 font-serif text-2xl text-cream-50">
            {unauthorized ? '请先登录收件人账号' : '暂时没能打开收件箱'}
          </h1>
          <p className="mt-3 text-sm leading-6 text-cream-100/55">
            {error?.message ?? '请稍后重试。'}
          </p>
          <div className="mt-8 flex gap-3">
            <button type="button" className="btn-ghost" onClick={() => navigate('/recipient')}>
              去登录
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setReloadKey((value) => value + 1)}
            >
              重新加载
            </button>
          </div>
        </main>
      )
    }

    const locked = inbox.locked
    const celebrate = !locked && isChristmasDay(inbox.serverNow, inbox.timezone)

    return (
      <>
        <main id="main" className="relative z-10 mx-auto w-full max-w-3xl px-4 pb-28 pt-24 sm:px-6 sm:pt-28">
          <section className="text-center">
            <p className="text-[10px] tracking-[0.45em] text-gold-400/70">THE RECIPIENT'S TREE</p>
            <h1 className="mt-3 font-serif text-3xl text-cream-50 text-glow-gold">
              {inbox.title}
            </h1>
            <p className="mt-2 text-xs text-cream-100/45">
              {locked
                ? `收件人 · ${inbox.recipientName} · 祝福会在圣诞节零点由服务器统一开启`
                : `收件人 · ${inbox.recipientName} · 已收到 ${inbox.messages.length} 份祝福 · ${unread} 份还没拆开`}
            </p>

            {locked && (
              <div className="mt-6">
                <Countdown remaining={remaining} unlocked={false} title="距离开启还有" />
              </div>
            )}
          </section>

          <div className="mx-auto mt-6 w-full max-w-[520px]">
            <ChristmasTree
              ornaments={ornaments}
              specialOpenable={!locked && Boolean(inbox.special?.exists)}
              onOrnamentClick={handleOrnament}
              onStarClick={handleStar}
              className="tree-shadow w-full"
            />
          </div>

          {locked && (
            <div className="mx-auto mt-4 max-w-md rounded-2xl border border-cream-100/10 bg-white/[0.03] p-5 text-center">
              <p className="text-xs leading-6 text-cream-100/55">
                还没有到开启时间。所有留言都由数据库服务器统一解锁，修改手机时间或浏览器时间都无法提前查看。
              </p>
            </div>
          )}

          {inbox.special?.exists && (
            <button
              type="button"
              onClick={handleStar}
              disabled={locked || letterLoading}
              className="mx-auto mt-6 flex w-full max-w-xl items-center gap-4 rounded-2xl border border-gold-500/30 bg-gold-500/[0.06] p-4 text-left transition hover:border-gold-400/60 hover:bg-gold-500/[0.09] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold-500/35 bg-gold-500/10">
                <IconStar className="h-5 w-5 text-gold-300" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 font-serif text-base text-cream-50">
                  树顶的星星
                  {!locked && inbox.special && !inbox.special.isRead && (
                    <span className="rounded-full bg-gold-500 px-1.5 py-0.5 font-sans text-[9px] font-semibold text-pine-950">
                      未读
                    </span>
                  )}
                </span>
                <span className="mt-1 block text-[11px] text-cream-100/45">
                  只属于你的一封信{locked ? ' · 圣诞节开启' : ''}
                </span>
              </span>
              <span className="shrink-0 text-[11px] text-gold-300/80">
                {letterLoading ? '翻开中…' : locked ? '未开启' : '拆开'}
              </span>
            </button>
          )}

          {actionError && (
            <p role="alert" className="mx-auto mt-3 max-w-xl rounded-xl border border-wine-400/25 bg-wine-500/10 px-4 py-3 text-xs leading-5 text-cream-100/75">
              {actionError}
            </p>
          )}

          <section className="mt-10">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl text-cream-50">全部祝福</h2>
                <p className="mt-1 text-[11px] text-cream-100/40">
                  {inbox.messages.length} 份挂饰 · {unread} 份未拆开
                </p>
              </div>

              {!locked && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleExport('json')}
                    className="btn-ghost !px-3 !py-2 text-[11px]"
                  >
                    <IconDownload className="h-3.5 w-3.5" />
                    导出 JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => handleExport('csv')}
                    className="btn-ghost !px-3 !py-2 text-[11px]"
                  >
                    <IconDownload className="h-3.5 w-3.5" />
                    导出 CSV
                  </button>
                </div>
              )}
            </div>

            <div className="mt-4 space-y-2.5">
              {locked &&
                inbox.messages.map((message) => (
                  <div
                    key={message.id}
                    className="flex items-center gap-3 rounded-2xl border border-cream-100/[0.06] bg-white/[0.02] p-3.5 opacity-60"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cream-100/10 bg-white/[0.03]">
                      <svg viewBox="-16 -16 32 32" className="h-6 w-6" aria-hidden="true">
                        <OrnamentGlyph type={message.ornamentType} />
                      </svg>
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="h-2.5 w-24 rounded-full bg-cream-100/10" />
                      <div className="mt-2 h-2 w-full rounded-full bg-cream-100/[0.05]" />
                    </div>
                    <IconLock className="h-4 w-4 shrink-0 text-cream-100/25" />
                  </div>
                ))}

              {!locked &&
                messages.map((message) => (
                  <button
                    key={message.id}
                    type="button"
                    onClick={() => openMessage(message)}
                    className="flex w-full items-start gap-3 rounded-2xl border border-cream-100/[0.08] bg-white/[0.03] p-3.5 text-left transition hover:border-gold-400/30 hover:bg-white/[0.05]"
                  >
                    <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-500/25 bg-gold-500/10">
                      <svg viewBox="-16 -16 32 32" className="h-6 w-6" aria-hidden="true">
                        <OrnamentGlyph type={message.ornamentType} />
                      </svg>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="truncate text-sm text-cream-50">
                          {message.isAnonymous ? '匿名的朋友' : message.senderName}
                        </span>
                        {!message.isRead && (
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" aria-label="未读" />
                        )}
                        <span className="ml-auto shrink-0 text-[10px] text-cream-100/35">
                          {formatDateTime(message.createdAt, inbox.timezone)}
                        </span>
                      </span>
                      <span className="mt-1 line-clamp-2 block text-xs leading-5 text-cream-100/55">
                        {message.content}
                      </span>
                    </span>
                  </button>
                ))}

              {!locked && inbox.messages.length === 0 && (
                <p className="rounded-2xl border border-cream-100/10 bg-white/[0.02] p-6 text-center text-xs text-cream-100/40">
                  还没有收到祝福，等第一颗挂饰出现吧。
                </p>
              )}
            </div>
          </section>
        </main>

        <MessageCardModal
          message={selected}
          timezone={inbox.timezone}
          onClose={() => setSelected(null)}
        />

        <LetterModal
          letter={letter}
          timezone={inbox.timezone}
          onClose={() => setLetter(null)}
        />

        <Modal
          open={notice}
          onClose={() => setNotice(false)}
          labelledBy="inbox-notice-title"
          panelClassName="paper"
        >
          <div className="px-7 py-9 text-center">
            <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-gold-500/30 bg-gold-500/10">
              <IconLock className="h-5 w-5 text-gold-300" />
            </span>
            <h2 id="inbox-notice-title" className="mt-5 font-serif text-xl text-pine-950">
              这份祝福还没有到开启时间。
            </h2>
            <p className="mt-3 text-sm leading-6 text-pine-900/55">
              圣诞节零点之后，这里会自动解锁。
            </p>
            <button
              type="button"
              onClick={() => setNotice(false)}
              className="btn-paper-primary mt-6 w-full"
            >
              好的
            </button>
          </div>
        </Modal>

        {celebrate && <Celebration variant="recipient" />}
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
