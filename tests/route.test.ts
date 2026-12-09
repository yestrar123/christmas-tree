import { describe, expect, it } from 'vitest'
import { parseRoute } from '../src/lib/route'

const VALID_TOKEN = 'a'.repeat(64)

describe('Hash 路由与邀请 token 解析', () => {
  it('根路径进入首页（无邀请）', () => {
    expect(parseRoute('')).toEqual({ name: 'home', token: null, rawToken: null })
    expect(parseRoute('#/')).toEqual({ name: 'home', token: null, rawToken: null })
  })

  it('从 URL Fragment 读取邀请 token', () => {
    expect(parseRoute(`#/i/${VALID_TOKEN}`)).toEqual({
      name: 'home',
      token: VALID_TOKEN,
      rawToken: VALID_TOKEN,
    })
  })

  it('非法 token 不进入树页面', () => {
    const route = parseRoute('#/i/short')
    expect(route.name).toBe('home')
    expect(route.name === 'home' && route.token).toBeNull()
    expect(route.name === 'home' && route.rawToken).toBe('short')
  })

  it('识别收件人登录与收件箱', () => {
    expect(parseRoute('#/recipient')).toEqual({ name: 'login' })
    expect(parseRoute('#/inbox')).toEqual({ name: 'inbox' })
    expect(parseRoute('#/whatever')).toEqual({ name: 'unknown' })
  })

  it('容忍末尾斜杠', () => {
    expect(parseRoute('#/recipient/')).toEqual({ name: 'login' })
    expect(parseRoute(`#/i/${VALID_TOKEN}/`)).toEqual({
      name: 'home',
      token: VALID_TOKEN,
      rawToken: VALID_TOKEN,
    })
  })
})
