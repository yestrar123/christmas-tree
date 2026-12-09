import { render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MessageCardModal } from '../src/components/MessageCardModal'
import type { InboxMessage } from '../src/types'

const malicious: InboxMessage = {
  id: 'xss-1',
  ornamentType: 'heart',
  slot: 0,
  isRead: false,
  createdAt: '2026-12-10T10:00:00+08:00',
  senderName: '<b>坏人</b>',
  content: '<script>window.__xss = 1</script><img src="x" onerror="window.__xss = 2">',
  isAnonymous: false,
}

describe('留言渲染安全', () => {
  it('HTML 只作为纯文本显示，不插入节点、不执行脚本', () => {
    render(
      <MessageCardModal message={malicious} timezone="Asia/Shanghai" onClose={vi.fn()} />,
    )

    expect(screen.getByText(/<script>window\.__xss/)).toBeInTheDocument()
    expect(screen.getByText('<b>坏人</b>')).toBeInTheDocument()

    expect(document.querySelector('script')).toBeNull()
    expect(document.querySelector('img')).toBeNull()
    expect(document.querySelector('b')).toBeNull()
    expect((window as unknown as { __xss?: number }).__xss).toBeUndefined()
  })
})
