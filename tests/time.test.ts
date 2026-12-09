import { describe, expect, it } from 'vitest'
import {
  formatDateTime,
  isChristmasDay,
  pad2,
  remainingMs,
  splitRemaining,
} from '../src/lib/time'

describe('倒计时与解锁时间', () => {
  const unlock = '2026-12-25T00:00:00+08:00'

  it('计算剩余毫秒并处理客户端时钟偏移', () => {
    const now = Date.parse('2026-12-24T23:59:00+08:00')
    expect(remainingMs(unlock, 0, now)).toBe(60_000)
    // 客户端时间慢 30 秒时，serverNow - clientNow = +30s，修正后只剩 30 秒
    expect(remainingMs(unlock, 30_000, now)).toBe(30_000)
    // 已解锁时不为负数
    expect(remainingMs(unlock, 0, Date.parse('2026-12-25T00:00:01+08:00'))).toBe(0)
  })

  it('拆分天/时/分/秒', () => {
    expect(splitRemaining(90_061_000)).toEqual({
      days: 1,
      hours: 1,
      minutes: 1,
      seconds: 1,
      totalMs: 90_061_000,
    })
    expect(pad2(3)).toBe('03')
  })

  it('按树配置的时区判断圣诞当天', () => {
    expect(isChristmasDay('2026-12-25T00:30:00+08:00', 'Asia/Shanghai')).toBe(true)
    expect(isChristmasDay('2026-12-24T23:30:00+08:00', 'Asia/Shanghai')).toBe(false)
    expect(isChristmasDay('2026-12-25T00:30:00Z', 'Asia/Shanghai')).toBe(true)
    expect(isChristmasDay('not-a-date', 'Asia/Shanghai')).toBe(false)
  })

  it('格式化时间且遇到非法时区时降级', () => {
    expect(formatDateTime('2026-12-25T00:00:00+08:00', 'Asia/Shanghai')).toContain('2026')
    expect(formatDateTime('2026-12-25T00:00:00+08:00', 'Invalid/Zone')).not.toBe('')
  })
})
