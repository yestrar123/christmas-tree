import { ORNAMENT_LABELS, type InboxMessage } from '../types'
import { formatDateTime } from './time'

function csvCell(value: string): string {
  return `"${value.replace(/"/g, '""')}"`
}

export function messagesToCsv(messages: InboxMessage[], timezone: string): string {
  const header = ['留言者', '祝福内容', '挂饰', '提交时间', '阅读状态']
  const rows = messages.map((message) => [
    message.isAnonymous ? '匿名朋友' : (message.senderName ?? ''),
    message.content ?? '',
    ORNAMENT_LABELS[message.ornamentType],
    formatDateTime(message.createdAt, timezone),
    message.isRead ? '已读' : '未读',
  ])
  const all = [header, ...rows]
  // BOM 让 Excel 正确识别 UTF-8 中文
  return '﻿' + all.map((row) => row.map(csvCell).join(',')).join('\r\n')
}

export function messagesToJson(recipientName: string, messages: InboxMessage[], exportedAt = new Date()): string {
  return JSON.stringify(
    {
      recipient: recipientName,
      exportedAt: exportedAt.toISOString(),
      count: messages.length,
      messages: messages.map((message) => ({
        senderName: message.isAnonymous ? null : message.senderName,
        isAnonymous: message.isAnonymous,
        content: message.content,
        ornament: message.ornamentType,
        createdAt: message.createdAt,
        isRead: message.isRead,
      })),
    },
    null,
    2,
  )
}

export function downloadTextFile(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}
