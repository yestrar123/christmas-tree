export interface Remaining {
  days: number
  hours: number
  minutes: number
  seconds: number
  totalMs: number
}

export function remainingMs(unlockAtIso: string, offsetMs = 0, nowMs = Date.now()): number {
  const target = Date.parse(unlockAtIso)
  if (!Number.isFinite(target)) return 0
  return Math.max(0, target - (nowMs + offsetMs))
}

export function splitRemaining(totalMs: number): Remaining {
  const safe = Math.max(0, totalMs)
  const totalSeconds = Math.floor(safe / 1000)
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    totalMs: safe,
  }
}

export function pad2(value: number): string {
  return String(value).padStart(2, '0')
}

export function formatDateTime(iso: string, timezone: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  try {
    return new Intl.DateTimeFormat('zh-CN', {
      timeZone: timezone,
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date)
  } catch {
    return date.toLocaleString('zh-CN')
  }
}

export function isChristmasDay(iso: string, timezone: string): boolean {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return false
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: timezone,
      month: 'numeric',
      day: 'numeric',
    }).formatToParts(date)
    const month = Number(parts.find((part) => part.type === 'month')?.value)
    const day = Number(parts.find((part) => part.type === 'day')?.value)
    return month === 12 && day === 25
  } catch {
    return false
  }
}
