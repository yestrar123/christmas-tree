import type { ReactNode } from 'react'
import { IconStar } from './Icons'

export function SiteHeader({ right }: { right?: ReactNode }) {
  return (
    <header className="absolute inset-x-0 top-0 z-20 flex items-center justify-between px-4 pb-3 pt-[calc(env(safe-area-inset-top,0px)+0.85rem)] sm:px-6">
      <a
        href="#/"
        className="flex items-center gap-2 text-cream-100/80 transition hover:text-gold-300"
      >
        <IconStar className="h-4 w-4 text-gold-400" />
        <span className="font-serif text-[13px] tracking-[0.18em]">属于你的圣诞树</span>
      </a>
      {right && <div className="flex items-center gap-2">{right}</div>}
    </header>
  )
}
