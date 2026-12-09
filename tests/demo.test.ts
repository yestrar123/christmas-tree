import { afterEach, describe, expect, it, vi } from 'vitest'

afterEach(() => {
  window.sessionStorage.clear()
  vi.resetModules()
})

describe('演示模式', () => {
  it('解锁预览标志在模块重新加载后仍然生效', async () => {
    window.sessionStorage.setItem('christmas-tree-demo-unlocked', '1')
    vi.resetModules()
    const demo = await import('../src/services/demo')

    expect(demo.isDemoPreviewUnlocked()).toBe(true)
    const home = await demo.demoApi.loadHome('demo-christmas-tree-2026')
    expect(home.isUnlocked).toBe(true)
    expect(home.maxMessages).toBe(55)
  })

  it('未解锁时收件箱不返回正文与昵称，信件接口拒绝访问', async () => {
    const demo = await import('../src/services/demo')
    await demo.demoApi.signIn('demo@example.com', 'demo1234')

    const inbox = await demo.demoApi.loadInbox()
    expect(inbox.locked).toBe(true)
    expect(inbox.messages.length).toBeGreaterThan(0)
    expect(inbox.messages.every((message) => message.content === null)).toBe(true)
    expect(inbox.messages.every((message) => message.senderName === null)).toBe(true)
    await expect(demo.demoApi.loadSpecialLetter()).rejects.toMatchObject({ code: 'locked' })
  })

  it('提交成功后挂饰数量与会话内数据一致', async () => {
    const demo = await import('../src/services/demo')
    const before = await demo.demoApi.loadHome('demo-christmas-tree-2026')

    const result = await demo.demoApi.submitMessage('demo-christmas-tree-2026', {
      senderName: '测试',
      content: '这是一条测试祝福',
      ornamentType: 'heart',
      isAnonymous: false,
    })
    const after = await demo.demoApi.loadHome('demo-christmas-tree-2026')

    expect(after.messageCount).toBe(before.messageCount + 1)
    expect(after.ornaments.some((item) => item.id === result.id)).toBe(true)
    expect(result.slot).toBeGreaterThanOrEqual(0)
    expect(result.slot).toBeLessThan(55)
  })

  it('拒绝空内容与未登录读取', async () => {
    const demo = await import('../src/services/demo')
    await expect(
      demo.demoApi.submitMessage('demo-christmas-tree-2026', {
        senderName: '测试',
        content: '   ',
        ornamentType: 'heart',
        isAnonymous: false,
      }),
    ).rejects.toMatchObject({ code: 'invalid_content' })

    await expect(demo.demoApi.loadInbox()).rejects.toMatchObject({ code: 'unauthorized' })
  })
})
