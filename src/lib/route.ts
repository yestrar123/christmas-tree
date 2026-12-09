export type Route =
  | { name: 'home'; token: string | null; rawToken: string | null }
  | { name: 'login' }
  | { name: 'inbox' }
  | { name: 'unknown' }

const TOKEN_PATTERN = /^[A-Za-z0-9_-]{16,128}$/

export function parseRoute(hash: string): Route {
  const raw = hash.replace(/^#/, '').replace(/\/+$/, '')

  if (raw === '' || raw === '/') {
    return { name: 'home', token: null, rawToken: null }
  }

  const invite = raw.match(/^\/i\/([^/]+)$/)
  if (invite) {
    let token = invite[1]
    try {
      token = decodeURIComponent(token)
    } catch {
      // 保留原始值，交给下面的格式校验
    }
    return {
      name: 'home',
      token: TOKEN_PATTERN.test(token) ? token : null,
      rawToken: token,
    }
  }

  if (raw === '/recipient') return { name: 'login' }
  if (raw === '/inbox') return { name: 'inbox' }
  return { name: 'unknown' }
}

export function navigate(path: string): void {
  window.location.hash = path
}
