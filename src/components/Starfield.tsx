const STARS = Array.from({ length: 46 }, (_, index) => {
  const random = (seed: number) => {
    const value = Math.sin((index + 1) * seed * 12.9898) * 43758.5453
    return value - Math.floor(value)
  }
  return {
    left: random(1.3) * 100,
    top: random(2.7) * 58,
    size: 1 + random(3.1) * 2.1,
    delay: random(4.2) * -8,
    duration: 3 + random(5.5) * 4.5,
    opacity: 0.2 + random(6.6) * 0.5,
  }
})

export function Starfield() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_-10%,#16382a_0%,#0B2017_42%,#071310_78%)]" />
      <div className="absolute -top-24 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-gold-500/[0.07] blur-3xl" />
      <div className="absolute bottom-0 left-0 h-64 w-72 rounded-full bg-wine-700/10 blur-3xl" />
      <div className="absolute bottom-10 right-0 h-56 w-64 rounded-full bg-pine-600/10 blur-3xl" />
      {STARS.map((star, index) => (
        <span
          key={index}
          className="absolute rounded-full bg-cream-100 animate-twinkle"
          style={{
            left: `${star.left}%`,
            top: `${star.top}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            opacity: star.opacity,
            animationDelay: `${star.delay}s`,
            animationDuration: `${star.duration}s`,
          }}
        />
      ))}
    </div>
  )
}
