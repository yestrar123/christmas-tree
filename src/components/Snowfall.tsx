import { useEffect, useRef } from 'react'

interface Flake {
  x: number
  y: number
  r: number
  vy: number
  vx: number
  alpha: number
  phase: number
}

export function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    let width = 0
    let height = 0
    let raf = 0
    let last = 0
    let flakes: Flake[] = []

    const build = () => {
      width = window.innerWidth
      height = window.innerHeight
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const count = width < 640 ? 36 : width < 1100 ? 58 : 80
      flakes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.8 + Math.random() * 1.9,
        vy: 0.25 + Math.random() * 0.6,
        vx: -0.15 + Math.random() * 0.3,
        alpha: 0.22 + Math.random() * 0.5,
        phase: Math.random() * Math.PI * 2,
      }))
    }

    const draw = (time: number) => {
      const dt = last ? Math.min(50, time - last) : 16
      last = time
      ctx.clearRect(0, 0, width, height)

      for (const flake of flakes) {
        if (!reduceMotion) {
          const drift = Math.sin(time / 2600 + flake.phase) * 0.35
          flake.y += flake.vy * dt * 0.06
          flake.x += (flake.vx + drift) * dt * 0.06
        }
        if (flake.y > height + 6) {
          flake.y = -6
          flake.x = Math.random() * width
        }
        if (flake.x < -8) flake.x = width + 8
        if (flake.x > width + 8) flake.x = -8

        ctx.beginPath()
        ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(246, 239, 227, ${flake.alpha})`
        ctx.fill()
      }

      if (!reduceMotion) raf = requestAnimationFrame(draw)
    }

    build()
    raf = requestAnimationFrame(draw)

    const handleResize = () => {
      cancelAnimationFrame(raf)
      build()
      raf = requestAnimationFrame(draw)
    }

    const handleVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf)
      } else {
        last = 0
        raf = requestAnimationFrame(draw)
      }
    }

    window.addEventListener('resize', handleResize)
    document.addEventListener('visibilitychange', handleVisibility)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', handleResize)
      document.removeEventListener('visibilitychange', handleVisibility)
    }
  }, [])

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0" aria-hidden="true" />
}
