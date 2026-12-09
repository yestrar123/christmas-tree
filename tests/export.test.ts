import { describe, expect, it } from 'vitest'
import { messagesToCsv, messagesToJson } from '../src/lib/export'
import type { InboxMessage } from '../src/types'

const message: InboxMessage = {
  id: 'm1',
  ornamentType: 'heart',
  slot: 0,
  isRead: false,
  createdAt: '2026-12-10T10:00:00+08:00',
  senderName: '小"满"',
  content: '第一行\n第二行 "引用"',
  isAnonymous: false,
}

const anonymous: InboxMessage = {
  ...message,
  id: 'm2',
  senderName: null,
  isAnonymous: true,
  slot: 1,
}

describe('祝福导出', () => {
  it('CSV 带 BOM、转义引号、保留换行', () => {
    const csv = messagesToCsv([message, anonymous], 'Asia/Shanghai')
    expect(csv.startsWith('﻿')).toBe(true)
    expect(csv).toContain('"小""满"""')
    expect(csv).toContain('"第一行\n第二行 ""引用"""')
    expect(csv).toContain('"匿名朋友"')
    const lines = csv.split('\r\n')
    expect(lines[0]).toContain('留言者')
  })

  it('JSON 隐藏匿名昵称并包含元信息', () => {
    const parsed = JSON.parse(messagesToJson('亲爱的', [message, anonymous], new Date('2026-12-09T00:00:00Z')))
    expect(parsed.recipient).toBe('亲爱的')
    expect(parsed.count).toBe(2)
    expect(parsed.messages[1].senderName).toBeNull()
    expect(parsed.messages[1].isAnonymous).toBe(true)
    expect(parsed.exportedAt).toBe('2026-12-09T00:00:00.000Z')
  })
})
