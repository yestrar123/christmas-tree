import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { HomePage } from '../src/pages/HomePage'

describe('首页（Demo 模式）', () => {
  it('渲染圣诞树、祝福数量与倒计时', async () => {
    render(<HomePage token="demo-christmas-tree-2026" rawToken="demo-christmas-tree-2026" />)

    expect(await screen.findByText(/已收到 18 份祝福/)).toBeInTheDocument()
    expect(screen.getByRole('img', { name: '挂满祝福的圣诞树' })).toBeInTheDocument()
    expect(screen.getByText('距离拆开祝福还有')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /写下祝福/ })).toBeInTheDocument()
  })

  it('点击挂饰只显示未到开启时间，不泄露留言', async () => {
    render(<HomePage token="demo-christmas-tree-2026" rawToken="demo-christmas-tree-2026" />)
    await screen.findByText(/已收到 18 份祝福/)

    const ornament = screen.getAllByRole('button', { name: /挂饰：/ })[0]
    await userEvent.click(ornament)

    expect(await screen.findByText('这份祝福还没有到开启时间。')).toBeInTheDocument()
    expect(screen.queryByText(/圣诞快乐呀/)).not.toBeInTheDocument()
  })

  it('打开写祝福流程', async () => {
    render(<HomePage token="demo-christmas-tree-2026" rawToken="demo-christmas-tree-2026" />)
    await screen.findByText(/已收到 18 份祝福/)

    await userEvent.click(screen.getByRole('button', { name: /写下祝福/ }))

    expect(await screen.findByText('写下一份祝福')).toBeInTheDocument()
    expect(screen.getByText('金色星星')).toBeInTheDocument()
  })
})
