import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

const strokeProps: SVGProps<SVGSVGElement> = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
}

function baseProps(props: IconProps): IconProps {
  return { width: '1em', height: '1em', 'aria-hidden': true, viewBox: '0 0 24 24', ...strokeProps, ...props }
}

export function IconStar(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 3.2l2.5 5.8 6.3.5-4.8 4.2 1.5 6.2L12 16.6 6.5 19.9l1.5-6.2L3.2 9.5l6.3-.5z" />
    </svg>
  )
}

export function IconLock(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" />
      <path d="M8.2 10.5V8.2a3.8 3.8 0 017.6 0v2.3" />
      <circle cx="12" cy="15.2" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function IconClose(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function IconArrowRight(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M4.5 12h14M13.5 6.5L19 12l-5.5 5.5" />
    </svg>
  )
}

export function IconArrowLeft(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M19.5 12h-14M10.5 6.5L5 12l5.5 5.5" />
    </svg>
  )
}

export function IconCheck(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M5 12.5l4.2 4.2L19 6.8" />
    </svg>
  )
}

export function IconDownload(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 4v10.5M7.5 10.5L12 15l4.5-4.5" />
      <path d="M4.5 17.5v1.2a1.8 1.8 0 001.8 1.8h11.4a1.8 1.8 0 001.8-1.8v-1.2" />
    </svg>
  )
}

export function IconMusic(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M9 18V6.5l10-1.8v10.8" />
      <circle cx="6.4" cy="18.2" r="2.4" />
      <circle cx="16.4" cy="16" r="2.4" />
    </svg>
  )
}

export function IconMusicOff(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M9 18V6.5l10-1.8v7" />
      <circle cx="6.4" cy="18.2" r="2.4" />
      <path d="M4 4l16 16" />
    </svg>
  )
}

export function IconSparkle(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 4l1.6 4.5L18 10l-4.4 1.5L12 16l-1.6-4.5L6 10l4.4-1.5z" />
      <path d="M18.5 16.5l.7 1.9 1.8.6-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.6z" />
    </svg>
  )
}

export function IconUser(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <circle cx="12" cy="8.2" r="3.4" />
      <path d="M5.2 20c.5-3.6 3.3-5.6 6.8-5.6s6.3 2 6.8 5.6" />
    </svg>
  )
}

export function IconHeart(props: IconProps) {
  return (
    <svg {...baseProps(props)}>
      <path d="M12 20s-7.5-4.6-7.5-9.4A4.1 4.1 0 0112 8a4.1 4.1 0 017.5 2.6C19.5 15.4 12 20 12 20z" />
    </svg>
  )
}
