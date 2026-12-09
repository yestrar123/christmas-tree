import { formatDateTime } from '../lib/time'
import type { SpecialLetter } from '../types'
import { IconStar } from './Icons'
import { Modal } from './Modal'

interface LetterModalProps {
  letter: SpecialLetter | null
  timezone: string
  onClose: () => void
}

const SPARKLES = Array.from({ length: 16 }, (_, index) => {
  const random = (seed: number) => {
    const value = Math.sin((index + 3) * seed * 7.77) * 43758.5453
    return value - Math.floor(value)
  }
  return {
    left: 4 + random(1.7) * 92,
    top: 4 + random(2.3) * 92,
    size: 1.4 + random(3.1) * 2.4,
    delay: random(4.4) * -5,
  }
})

export function LetterModal({ letter, timezone, onClose }: LetterModalProps) {
  return (
    <Modal
      open={letter !== null}
      onClose={onClose}
      labelledBy="letter-title"
      panelClassName="border border-gold-500/40 bg-[linear-gradient(160deg,#0C2218_0%,#081712_55%,#111A2A_100%)] text-cream-100"
    >
      {letter && (
        <div className="relative overflow-hidden px-6 py-9 sm:px-10">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {SPARKLES.map((sparkle, index) => (
              <span
                key={index}
                className="absolute rounded-full bg-gold-300 animate-twinkle"
                style={{
                  left: `${sparkle.left}%`,
                  top: `${sparkle.top}%`,
                  width: `${sparkle.size}px`,
                  height: `${sparkle.size}px`,
                  animationDelay: `${sparkle.delay}s`,
                }}
              />
            ))}
          </div>

          <div className="relative">
            <div className="flex flex-col items-center text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold-500/40 bg-gold-500/10">
                <IconStar className="h-6 w-6 text-gold-300" />
              </span>
              <p className="mt-4 text-[10px] tracking-[0.4em] text-gold-400/70">THE STAR ON TOP</p>
              <h2 id="letter-title" className="mt-2 font-serif text-2xl text-cream-50">
                树顶的星星
              </h2>
              <p className="mt-1 text-[11px] text-cream-100/40">只属于你的一封信</p>
            </div>

            <div className="my-6 h-px w-full bg-gradient-to-r from-transparent via-gold-500/40 to-transparent" />

            <p className="whitespace-pre-wrap break-words font-serif text-[16px] leading-8 text-cream-100/90">
              {letter.content}
            </p>

            <p className="mt-7 text-center text-[11px] text-cream-100/35">
              写于 {formatDateTime(letter.createdAt, timezone)}
            </p>
          </div>
        </div>
      )}
    </Modal>
  )
}
