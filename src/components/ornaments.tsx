import { useId } from 'react'
import type { OrnamentType } from '../types'

/** 五角星路径：外接圆 14，内接圆 5.8 */
const STAR_PATH =
  'M0 -14 L3.35 -4.33 L13.32 -4.33 L5.24 1.55 L8.23 11.33 L0 5.5 L-8.23 11.33 L-5.24 1.55 L-13.32 -4.33 L-3.35 -4.33 Z'

function useSafeId(): string {
  return useId().replace(/[^a-zA-Z0-9_-]/g, '')
}

function StarOrnament({ uid }: { uid: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`star-${uid}`} x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#FBF1D2" />
          <stop offset="0.55" stopColor="#E5C36C" />
          <stop offset="1" stopColor="#B98A1B" />
        </linearGradient>
      </defs>
      <path d={STAR_PATH} fill={`url(#star-${uid})`} stroke="#A9861C" strokeWidth="0.7" strokeLinejoin="round" />
      <path d="M0 -8.6 L2 -2.9 L8 -2.5 L3.4 0.8 L4.9 6.6 L0 3.4 L-4.9 6.6 L-3.4 0.8 L-8 -2.5 L-2 -2.9 Z" fill="#FBF1D2" opacity="0.3" />
    </g>
  )
}

function RedBall({ uid }: { uid: string }) {
  return (
    <g>
      <defs>
        <radialGradient id={`ball-${uid}`} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#D4605A" />
          <stop offset="0.55" stopColor="#9E2A35" />
          <stop offset="1" stopColor="#5E1F2A" />
        </radialGradient>
      </defs>
      <circle cy="-13.4" r="2.2" fill="none" stroke="#C9A227" strokeWidth="1.1" />
      <rect x="-2.4" y="-12.6" width="4.8" height="3.4" rx="1" fill="#C9A227" />
      <circle r="10.8" fill={`url(#ball-${uid})`} />
      <path
        d="M-7.4 -3.4 C-4.4 2 0 5.4 5.4 6.4"
        stroke="#F3B8A8"
        strokeWidth="1"
        strokeOpacity="0.5"
        fill="none"
        strokeLinecap="round"
      />
      <ellipse cx="-3.6" cy="-4.4" rx="3" ry="1.8" fill="#fff" opacity="0.35" transform="rotate(-35 -3.6 -4.4)" />
    </g>
  )
}

function Bell({ uid }: { uid: string }) {
  return (
    <g>
      <defs>
        <linearGradient id={`bell-${uid}`} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0" stopColor="#F7EBC6" />
          <stop offset="0.5" stopColor="#E5C36C" />
          <stop offset="1" stopColor="#B98A1B" />
        </linearGradient>
      </defs>
      <circle cy="-13" r="2" fill="none" stroke="#C9A227" strokeWidth="1.1" />
      <path
        d="M-8.5 6 C-8.5 -1 -5.5 -6.5 0 -6.5 C5.5 -6.5 8.5 -1 8.5 6 L10.5 8.5 L-10.5 8.5 Z"
        fill={`url(#bell-${uid})`}
        stroke="#A9861C"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <rect x="-11" y="8.4" width="22" height="1.8" rx="0.9" fill="#B98A1B" />
      <circle cy="12" r="2.4" fill="#C9A227" />
      <ellipse cx="-3.2" cy="-1" rx="1.5" ry="4" fill="#fff" opacity="0.3" />
    </g>
  )
}

function Stocking() {
  return (
    <g>
      <path
        d="M-7 -12 H5.5 V0 C5.5 4 6.5 6 9.5 7.5 C12 8.8 12.5 12 10 13.2 C7.5 14.4 4.5 13.5 2 12 L-4.5 8.5 C-6.2 7.6 -7 6.2 -7 4.5 Z"
        fill="#7A2435"
        stroke="#461620"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path d="M-8.5 -12.5 H7 V-6.5 H-8.5 Z" fill="#F5EDDC" stroke="#DCCBAB" strokeWidth="0.5" />
      <path d="M-5.4 3.8 L2 8.4" stroke="#E5C36C" strokeWidth="1.1" strokeLinecap="round" />
      <circle cx="8.6" cy="10.8" r="1.1" fill="#F5EDDC" opacity="0.7" />
    </g>
  )
}

function Gift() {
  return (
    <g>
      <rect x="-10" y="-4" width="20" height="15" rx="1.6" fill="#7A2435" stroke="#461620" strokeWidth="0.7" />
      <rect x="-11.2" y="-8" width="22.4" height="5" rx="1.2" fill="#8E2F43" />
      <rect x="-1.5" y="-8" width="3" height="19" fill="#E5C36C" />
      <path d="M0 -8 C-7 -17 -13 -12 -9.5 -6.5" fill="none" stroke="#E5C36C" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M0 -8 C7 -17 13 -12 9.5 -6.5" fill="none" stroke="#E5C36C" strokeWidth="2.2" strokeLinecap="round" />
      <circle cy="-8" r="2.2" fill="#F1DFA7" />
    </g>
  )
}

function Bow() {
  return (
    <g>
      <path d="M-1 0 C-8 -8 -15 -4 -11 2 C-8 6 -3 5 0 1 Z" fill="#8E2F43" stroke="#5E1F2A" strokeWidth="0.7" />
      <path d="M1 0 C8 -8 15 -4 11 2 C8 6 3 5 0 1 Z" fill="#8E2F43" stroke="#5E1F2A" strokeWidth="0.7" />
      <circle r="2.6" fill="#C9A227" />
      <path d="M-1 3 C-4 8 -6 11 -6 14" stroke="#7A2435" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M1 3 C4 8 6 11 6 14" stroke="#7A2435" strokeWidth="2.6" strokeLinecap="round" />
    </g>
  )
}

function Heart() {
  return (
    <g>
      <path
        d="M0 12 C-9 5.5 -15.5 -1.5 -11.5 -6.5 C-8 -10.5 -2.5 -9.5 0 -5 C2.5 -9.5 8 -10.5 11.5 -6.5 C15.5 -1.5 9 5.5 0 12 Z"
        fill="#8E2F43"
        stroke="#5E1F2A"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <path
        d="M-6.5 -5.5 C-5 -7.5 -3 -7.8 -1.5 -6.5"
        stroke="#F3B8A8"
        strokeWidth="1.2"
        opacity="0.55"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  )
}

function Snowflake() {
  return (
    <g>
      <g stroke="#F1DFA7" strokeWidth="1.7" strokeLinecap="round" fill="none">
        {[0, 60, 120, 180, 240, 300].map((angle) => (
          <g key={angle} transform={`rotate(${angle})`}>
            <line x1="0" y1="-13" x2="0" y2="-4" />
            <line x1="0" y1="-10" x2="-3.2" y2="-12.8" />
            <line x1="0" y1="-10" x2="3.2" y2="-12.8" />
          </g>
        ))}
      </g>
      <circle r="2" fill="#F7EBC6" />
    </g>
  )
}

function Gingerbread() {
  return (
    <g>
      <circle cy="0" r="10.5" fill="#B97A45" stroke="#8A5527" strokeWidth="0.7" />
      <path d="M-4.6 -6.2 Q0 -9.2 4.6 -6.2" fill="none" stroke="#FBF7EF" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="-3.6" cy="-2" r="1.15" fill="#3B2A20" />
      <circle cx="3.6" cy="-2" r="1.15" fill="#3B2A20" />
      <path d="M-3.4 3.4 Q0 6 3.4 3.4" fill="none" stroke="#FBF7EF" strokeWidth="1.3" strokeLinecap="round" />
      <circle cx="-1.7" cy="8" r="0.9" fill="#7A2435" />
      <circle cx="1.7" cy="8" r="0.9" fill="#7A2435" />
    </g>
  )
}

function CandyCane() {
  const path =
    'M4.5 14 V0 C4.5 -6.5 -2.5 -8.5 -6.5 -4.5 C-9 -2 -8 2.5 -3.8 3.2'
  return (
    <g>
      <path d={path} fill="none" stroke="#A99A84" strokeWidth="6.2" strokeLinecap="round" strokeOpacity="0.75" />
      <path d={path} fill="none" stroke="#FBF7EF" strokeWidth="5.2" strokeLinecap="round" />
      <path
        d={path}
        fill="none"
        stroke="#B33A3A"
        strokeWidth="5.2"
        strokeDasharray="2.6 4.4"
        strokeLinecap="butt"
      />
      <path d={path} fill="none" stroke="#8A5527" strokeWidth="0.6" strokeOpacity="0.35" strokeLinecap="round" />
    </g>
  )
}

function Snowman() {
  return (
    <g>
      <circle cy="6.5" r="8" fill="#FBF7EF" stroke="#DCCBAB" strokeWidth="0.6" />
      <circle cy="-5" r="5.8" fill="#FBF7EF" stroke="#DCCBAB" strokeWidth="0.6" />
      <rect x="-6.4" y="-12.6" width="12.8" height="3" rx="1" fill="#5E1F2A" />
      <rect x="-4.2" y="-18" width="8.4" height="5.6" rx="1" fill="#5E1F2A" />
      <circle cx="-2" cy="-6" r="0.9" fill="#3B2A20" />
      <circle cx="2" cy="-6" r="0.9" fill="#3B2A20" />
      <path d="M0 -4.2 L3.6 -3 L0 -1.9 Z" fill="#E08A3C" />
      <path d="M-5.4 -0.6 Q0 2 5.4 -0.6 L5.8 2.2 Q0 4.8 -5.8 2.2 Z" fill="#7A2435" />
      <circle cy="5" r="0.9" fill="#3B2A20" />
      <circle cy="8.6" r="0.9" fill="#3B2A20" />
      <path d="M-7.4 4.4 L-4.4 5.4" stroke="#5E1F2A" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M7.4 4.4 L4.4 5.4" stroke="#5E1F2A" strokeWidth="1.2" strokeLinecap="round" />
    </g>
  )
}

function SantaHat() {
  return (
    <g>
      <path
        d="M-10.5 6 C-8.5 -5 1 -13 8.5 -13.5 C11.5 -13.7 12.5 -10.5 10 -9 C6 -6.5 3 0 4 6 Z"
        fill="#B33A3A"
        stroke="#7A1720"
        strokeWidth="0.8"
        strokeLinejoin="round"
      />
      <rect x="-11.5" y="4.5" width="23" height="5.4" rx="2.7" fill="#FBF7EF" stroke="#DCCBAB" strokeWidth="0.5" />
      <circle cx="10.2" cy="-11.4" r="3" fill="#FBF7EF" />
    </g>
  )
}

export function OrnamentGlyph({ type }: { type: OrnamentType }) {
  const uid = useSafeId()

  switch (type) {
    case 'star':
      return <StarOrnament uid={uid} />
    case 'red_ball':
      return <RedBall uid={uid} />
    case 'bell':
      return <Bell uid={uid} />
    case 'stocking':
      return <Stocking />
    case 'gift':
      return <Gift />
    case 'bow':
      return <Bow />
    case 'heart':
      return <Heart />
    case 'snowflake':
      return <Snowflake />
    case 'gingerbread':
      return <Gingerbread />
    case 'candy_cane':
      return <CandyCane />
    case 'snowman':
      return <Snowman />
    case 'santa_hat':
      return <SantaHat />
    default:
      return null
  }
}
