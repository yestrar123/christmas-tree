import { useState } from 'react'
import { IconStar } from './Icons'

const SEEN_KEY = 'christmas-tree-celebration-seen'

const CONFETTI = Array.from({ length: 26 }, (_, index) => {
  const random = (seed: number) => {
    const value = Math.sin((index + 5) * seed * 9.31) * 43758.5453
    return value - Math.floor(value)
  }
  return {
    left: 2 + random(1.1) * 96,
    top: 2 + random(2.2) * 80,
    size: 3 + random(3.3) * 5,
    delay: random(4.4) * -6,
    duration: 3 + random(5.5) * 4,
    color: ['#E5C36C', '#F5EDDC', '#8E2F43', '#7FB69A'][index % 4],
  }
})

interface CelebrationProps {
  variant: 'guest' | 'recipient'
}

export function Celebration({ variant }: CelebrationProps) {
  const [visible, setVisible] = useState(() => {
    try {
      return window.sessionStorage.getItem(SEEN_KEY) !== '1'
    } catch {
      return true
    }
  })

  if (!visible) return null

  const dismiss = () => {
    setVisible(false)
    try {
      window.sessionStorage.setItem(SEEN_KEY, '1')
    } catch {
      // 忽略隐私模式存储失败
    }
  }

  return (
    <div className="fixed inset-0 z-[45] flex items-center justify-center overflow-hidden bg-night/70 px-6 backdrop-blur-sm">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {CONFETTI.map((piece, index) => (
          <span
            key={index}
            className="absolute rounded-full animate-twinkle"
            style={{
              left: `${piece.left}%`,
              top: `${piece.top}%`,
              width: `${piece.size}px`,
              height: `${piece.size}px`,
              backgroundColor: piece.color,
              animationDelay: `${piece.delay}s`,
              animationDuration: `${piece.duration}s`,
            }}
          />
        ))}
      </div>

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="celebration-title"
        className="relative w-full max-w-sm rounded-3xl border border-gold-500/40 bg-[linear-gradient(165deg,#102C1F_0%,#081712_70%)] px-7 py-9 text-center shadow-2xl animate-rise"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold-500/40 bg-gold-500/10">
          <IconStar className="h-7 w-7 text-gold-300 animate-glow" />
        </span>
        <h2 id="celebration-title" className="mt-5 font-serif text-3xl text-gold-200 text-glow-gold">
          圣诞快乐
        </h2>
        <p className="mt-3 text-sm leading-6 text-cream-100/65">
          {variant === 'recipient'
            ? '零点到了，树上的灯都亮起来了。现在可以慢慢拆开每一份祝福。'
            : '今天的这棵树，终于可以打开啦。祝你和收件人，圣诞快乐。'}
        </p>
        <button type="button" onClick={dismiss} className="btn-gold mt-7 w-full">
          {variant === 'recipient' ? '去拆祝福' : '看看这棵树'}
        </button>
      </div>
    </div>
  )
}
