import { useState } from 'react'
import { isDemoPreviewUnlocked, setDemoUnlockedPreview } from '../services/demo'

export function DemoBanner() {
  const [visible, setVisible] = useState(true)
  const [unlocked, setUnlocked] = useState(() => isDemoPreviewUnlocked())

  if (!visible) return null

  const toggle = () => {
    const next = !unlocked
    setUnlocked(next)
    setDemoUnlockedPreview(next)
    window.location.reload()
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gold-500/30 bg-[#0C2218]/95 backdrop-blur">
      <div className="mx-auto flex max-w-3xl items-center gap-2 px-3 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom,0px))] text-[11px] text-cream-100/70">
        <span className="shrink-0 rounded-full bg-gold-500 px-2 py-0.5 text-[10px] font-semibold text-pine-950">
          演示模式
        </span>
        <span className="hidden sm:inline">数据只保存在当前页面，刷新后会重置。</span>
        <span className="sm:hidden">数据不会保存</span>
        <button
          type="button"
          onClick={toggle}
          className="ml-auto shrink-0 rounded-full border border-cream-100/20 px-2.5 py-1 transition hover:border-gold-400/60 hover:text-gold-300"
        >
          {unlocked ? '恢复未解锁' : '预览解锁效果'}
        </button>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="关闭演示提示"
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-cream-100/40 transition hover:text-cream-100"
        >
          ×
        </button>
      </div>
    </div>
  )
}
