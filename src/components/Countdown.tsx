import { Fragment } from 'react'
import { pad2, type Remaining } from '../lib/time'

interface CountdownProps {
  remaining: Remaining | null
  unlocked: boolean
  title?: string
  className?: string
}

export function Countdown({ remaining, unlocked, title, className = '' }: CountdownProps) {
  if (unlocked) {
    return (
      <div className={className}>
        <p className="font-serif text-lg text-gold-300">圣诞快乐</p>
        <p className="mt-1 text-xs text-cream-100/50">今天的灯，都为你亮着。</p>
      </div>
    )
  }

  if (!remaining) return null

  const cells = [
    { label: '天', value: remaining.days },
    { label: '时', value: remaining.hours },
    { label: '分', value: remaining.minutes },
    { label: '秒', value: remaining.seconds },
  ]

  return (
    <div className={className}>
      {title && (
        <p className="mb-2 text-[11px] tracking-[0.3em] text-cream-100/45">{title}</p>
      )}
      <div className="flex items-start justify-center gap-1.5 sm:gap-2" role="timer" aria-live="off">
        {cells.map((cell, index) => (
          <Fragment key={cell.label}>
            {index > 0 && <span className="mt-2 text-gold-500/40">:</span>}
            <div className="flex min-w-[52px] flex-col items-center rounded-2xl border border-cream-100/10 bg-white/[0.03] px-2 py-2 backdrop-blur-sm">
              <span className="font-serif text-2xl tabular-nums text-cream-50 sm:text-3xl">
                {String(cell.value).padStart(2, '0')}
              </span>
              <span className="mt-1 text-[10px] tracking-[0.25em] text-cream-100/40">{cell.label}</span>
            </div>
          </Fragment>
        ))}
      </div>
      <span className="sr-only">
        距离解锁还有 {remaining.days} 天 {pad2(remaining.hours)} 小时 {pad2(remaining.minutes)} 分钟
      </span>
    </div>
  )
}
