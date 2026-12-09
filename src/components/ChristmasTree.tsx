import { useId, type KeyboardEvent } from 'react'
import { APEX, STAR_POINT, VIEW_H, VIEW_W, slotPoint } from '../lib/treeLayout'
import { ORNAMENT_LABELS, type Ornament } from '../types'
import { OrnamentGlyph } from './ornaments'

interface ChristmasTreeProps {
  ornaments: Ornament[]
  interactive?: boolean
  hasSpecialLetter?: boolean
  specialOpenable?: boolean
  onOrnamentClick?: (ornament: Ornament) => void
  onStarClick?: () => void
  newOrnamentId?: string | null
  className?: string
}

interface Tier {
  top: number
  bottom: number
  half: number
}

const TIERS: Tier[] = [
  { top: 118, bottom: 270, half: 78 },
  { top: 194, bottom: 388, half: 121 },
  { top: 282, bottom: 494, half: 159 },
  { top: 380, bottom: 596, half: 197 },
]

function tierPath(tier: Tier, scallops: number): string {
  const apexX = APEX.x
  const right = apexX + tier.half
  let d = `M ${apexX} ${tier.top} L ${right} ${tier.bottom}`
  const step = (tier.half * 2) / scallops
  for (let index = 1; index <= scallops; index += 1) {
    const x = right - index * step
    const controlX = right - (index - 0.5) * step
    d += ` Q ${controlX} ${tier.bottom + 13} ${x} ${tier.bottom}`
  }
  return `${d} Z`
}

function scallopEdge(tier: Tier, scallops: number): string {
  const right = APEX.x + tier.half
  let d = `M ${right} ${tier.bottom}`
  const step = (tier.half * 2) / scallops
  for (let index = 1; index <= scallops; index += 1) {
    const x = right - index * step
    const controlX = right - (index - 0.5) * step
    d += ` Q ${controlX} ${tier.bottom + 13} ${x} ${tier.bottom}`
  }
  return d
}

function lightsForTier(tier: Tier, tierIndex: number) {
  const count = 7 + tierIndex + (tierIndex === 3 ? 2 : 0)
  return Array.from({ length: count }, (_, index) => {
    const t = (index + 0.5) / count
    const x = APEX.x - tier.half * 0.82 + t * tier.half * 1.64
    const y = tier.bottom - 12 + Math.sin(index * 1.9 + tierIndex) * 5
    const colors = ['#F3D27A', '#FBF1D2', '#D96A5F']
    const color = colors[(index + tierIndex) % colors.length]
    return (
      <circle
        key={`${tierIndex}-${index}`}
        cx={Number(x.toFixed(1))}
        cy={Number(y.toFixed(1))}
        r={index % 3 === 0 ? 2.6 : 2.1}
        fill={color}
        className="animate-twinkle"
        style={{ animationDelay: `${-((index * 0.7 + tierIndex) % 3)}s` }}
      />
    )
  })
}

function Gifts() {
  return (
    <g aria-hidden="true">
      {/* 左侧酒红礼物 */}
      <ellipse cx="159" cy="646" rx="42" ry="7" fill="#04100B" opacity="0.55" />
      <rect x="126" y="596" width="64" height="46" rx="3" fill="#5E1F2A" />
      <rect x="121" y="588" width="74" height="13" rx="2" fill="#7A2435" />
      <rect x="153" y="588" width="10" height="54" fill="#C9A227" />
      <path d="M158 588 C148 578 138 586 148 592" fill="none" stroke="#E5C36C" strokeWidth="2" strokeLinecap="round" />
      <path d="M158 588 C168 578 178 586 168 592" fill="none" stroke="#E5C36C" strokeWidth="2" strokeLinecap="round" />

      {/* 中间米白礼物 */}
      <ellipse cx="274" cy="656" rx="50" ry="7" fill="#04100B" opacity="0.55" />
      <rect x="236" y="612" width="78" height="42" rx="3" fill="#F5EDDC" />
      <rect x="231" y="604" width="88" height="12" rx="2" fill="#FBF7EF" />
      <rect x="269" y="604" width="12" height="50" fill="#7A2435" />
      <path d="M275 604 C264 594 254 602 264 608" fill="none" stroke="#7A2435" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M275 604 C286 594 296 602 286 608" fill="none" stroke="#7A2435" strokeWidth="2.2" strokeLinecap="round" />

      {/* 右侧墨绿礼物 */}
      <ellipse cx="392" cy="647" rx="42" ry="7" fill="#04100B" opacity="0.55" />
      <rect x="356" y="598" width="64" height="44" rx="3" fill="#1A4430" />
      <rect x="351" y="590" width="74" height="12" rx="2" fill="#25593F" />
      <rect x="383" y="590" width="10" height="52" fill="#C9A227" />
      <path d="M388 590 C378 580 368 588 378 594" fill="none" stroke="#E5C36C" strokeWidth="2" strokeLinecap="round" />
      <path d="M388 590 C398 580 408 588 398 594" fill="none" stroke="#E5C36C" strokeWidth="2" strokeLinecap="round" />
    </g>
  )
}

export function ChristmasTree({
  ornaments,
  interactive = true,
  hasSpecialLetter = false,
  specialOpenable = false,
  onOrnamentClick,
  onStarClick,
  newOrnamentId = null,
  className = '',
}: ChristmasTreeProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '')
  const gradientId = (name: string) => `${name}-${uid}`

  const handleOrnamentKey = (event: KeyboardEvent<SVGGElement>, ornament: Ornament) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onOrnamentClick?.(ornament)
    }
  }

  const handleStarKey = (event: KeyboardEvent<SVGGElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onStarClick?.()
    }
  }

  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className={className}
      role="img"
      aria-label="挂满祝福的圣诞树"
    >
      <defs>
        <linearGradient id={gradientId('pine')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3A7D5A" />
          <stop offset="0.38" stopColor="#1E5238" />
          <stop offset="1" stopColor="#0A2117" />
        </linearGradient>
        <linearGradient id={gradientId('pineBack')} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#2C6749" />
          <stop offset="0.5" stopColor="#173E2B" />
          <stop offset="1" stopColor="#0B2518" />
        </linearGradient>
        <radialGradient id={gradientId('starGlow')}>
          <stop offset="0" stopColor="#F7EBC6" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#E5C36C" stopOpacity="0.35" />
          <stop offset="1" stopColor="#C9A227" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 地面与阴影 */}
      <ellipse cx={300} cy={614} rx={208} ry={24} fill="#04100B" opacity="0.72" />
      <ellipse cx={300} cy={606} rx={184} ry={15} fill="#DDE7D8" opacity="0.06" />

      {/* 树干 */}
      <rect x="289" y="556" width="22" height="56" rx="4" fill="#4A2E1E" />

      {/* 四层树冠 */}
      {TIERS.map((tier, tierIndex) => (
        <g key={tierIndex}>
          <path
            d={tierPath(tier, 8)}
            fill={`url(#${tierIndex === 3 ? gradientId('pine') : gradientId('pineBack')})`}
            stroke="#06170F"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          {/* 左侧受光边缘 */}
          <path
            d={`M ${APEX.x} ${tier.top + 6} L ${APEX.x - tier.half} ${tier.bottom - 2}`}
            stroke="#9CCBAF"
            strokeOpacity="0.16"
            strokeWidth="2.4"
            strokeLinecap="round"
            fill="none"
          />
          {/* 底部积雪边缘 */}
          <path
            d={scallopEdge(tier, 8)}
            stroke="#DDEBD9"
            strokeOpacity="0.2"
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="none"
          />
          {/* 金色细灯串 */}
          <path
            d={`M ${APEX.x - tier.half * 0.76} ${tier.bottom - 28} Q ${APEX.x} ${tier.bottom - 14} ${APEX.x + tier.half * 0.76} ${tier.bottom - 28}`}
            stroke="#C9A227"
            strokeOpacity="0.28"
            strokeWidth="1.2"
            strokeDasharray="2 8"
            fill="none"
          />
          {lightsForTier(tier, tierIndex)}
        </g>
      ))}

      {/* 树底积雪 */}
      <path
        d="M132 596 Q180 606 232 598 Q270 610 300 602 Q336 610 372 599 Q420 607 468 596 L468 606 Q300 628 132 606 Z"
        fill="#DDE7D8"
        opacity="0.08"
      />

      <Gifts />

      {/* 挂饰 */}
      {ornaments.map((ornament) => {
        const point = slotPoint(ornament.slot)
        const isNew = ornament.id === newOrnamentId
        const delay = -(((ornament.slot * 37) % 100) / 100) * 6
        const duration = 5 + ((ornament.slot * 13) % 30) / 10

        return (
          <g
            key={ornament.id}
            transform={`translate(${point.x} ${point.y})`}
            className={`ornament-btn ${isNew ? 'animate-flyIn' : ''}`}
            role={onOrnamentClick ? 'button' : 'img'}
            tabIndex={interactive && onOrnamentClick ? 0 : -1}
            aria-label={`挂饰：${ORNAMENT_LABELS[ornament.type]}`}
            onClick={() => onOrnamentClick?.(ornament)}
            onKeyDown={(event) => handleOrnamentKey(event, ornament)}
          >
            <circle className="ornament-ring" r="19" fill="none" stroke="#F1DFA7" strokeWidth="1.4" opacity="0" />
            <line x1="0" y1="-20" x2="0" y2="-14" stroke="#C9A227" strokeOpacity="0.45" strokeWidth="1" />
            <g
              className="animate-sway"
              style={{
                transformBox: 'fill-box',
                transformOrigin: 'center top',
                animationDelay: `${delay}s`,
                animationDuration: `${duration}s`,
              }}
            >
              <g transform="scale(0.95)">
                <OrnamentGlyph type={ornament.type} />
              </g>
            </g>
          </g>
        )
      })}

      {/* 树顶星星 */}
      <g
        transform={`translate(${STAR_POINT.x} ${STAR_POINT.y})`}
        role={onStarClick ? 'button' : 'img'}
        tabIndex={onStarClick ? 0 : -1}
        aria-label={hasSpecialLetter ? '树顶的星星，藏着一封特别来信' : '树顶的星星'}
        className={onStarClick ? 'ornament-btn' : ''}
        onClick={onStarClick}
        onKeyDown={onStarClick ? handleStarKey : undefined}
      >
        <circle
          r={52}
          fill={`url(#${gradientId('starGlow')})`}
          className="animate-glow"
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />
        {specialOpenable && (
          <circle
            r={30}
            fill="none"
            stroke="#E5C36C"
            strokeOpacity="0.35"
            strokeWidth="0.8"
            className="animate-pulseRing"
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          />
        )}
        <g transform="scale(1.7)">
          <OrnamentGlyph type="star" />
        </g>
      </g>
    </svg>
  )
}
