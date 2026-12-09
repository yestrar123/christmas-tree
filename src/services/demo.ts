import { ApiError } from '../lib/errors'
import {
  DEMO_RECIPIENT_NAME,
  DEMO_SEEDS,
  DEMO_SPECIAL_LETTER,
  DEMO_UNLOCK_AT,
} from '../lib/demoData'
import { normalizeContent, normalizeName, validateDraft } from '../lib/validation'
import { MAX_SLOTS } from '../lib/treeLayout'
import type {
  Inbox,
  InboxMessage,
  Ornament,
  SpecialLetter,
  SubmitInput,
  SubmitResult,
  TreeHome,
} from '../types'
import type { TreeApi } from './types'

export const DEMO_CREDENTIALS = {
  email: 'demo@example.com',
  password: 'demo1234',
}

const BASE_TIME = Date.UTC(2026, 11, 9, 8, 0, 0)
const AUTH_KEY = 'christmas-tree-demo-signed-in'
const PREVIEW_KEY = 'christmas-tree-demo-unlocked'

interface DemoState {
  ornaments: Ornament[]
  messages: InboxMessage[]
  unlockedPreview: boolean
  signedIn: boolean
}

function buildInitialState(): DemoState {
  const messages: InboxMessage[] = DEMO_SEEDS.map((seed, index) => ({
    id: `demo-${index + 1}`,
    ornamentType: seed.ornamentType,
    slot: seed.slot,
    isRead: seed.isRead,
    createdAt: seed.createdAt,
    senderName: seed.senderName,
    content: seed.content,
    isAnonymous: seed.isAnonymous,
  }))

  return {
    ornaments: messages.map((message) => ({
      id: message.id,
      type: message.ornamentType,
      slot: message.slot,
    })),
    messages,
    unlockedPreview: readPreviewFlag(),
    signedIn: readAuthFlag(),
  }
}

function readAuthFlag(): boolean {
  try {
    return window.sessionStorage.getItem(AUTH_KEY) === '1'
  } catch {
    return false
  }
}

const state = buildInitialState()

function readPreviewFlag(): boolean {
  try {
    return window.sessionStorage.getItem(PREVIEW_KEY) === '1'
  } catch {
    return false
  }
}

function isUnlocked(): boolean {
  return state.unlockedPreview || Date.now() >= Date.parse(DEMO_UNLOCK_AT)
}

function serverNow(): string {
  return new Date().toISOString()
}

export function isDemoPreviewUnlocked(): boolean {
  return state.unlockedPreview
}

function requireToken(token: string): void {
  if (!token || token.length < 8) {
    throw new ApiError('invalid_invitation')
  }
}

export function setDemoUnlockedPreview(value: boolean): void {
  state.unlockedPreview = value
  try {
    window.sessionStorage.setItem(PREVIEW_KEY, value ? '1' : '0')
  } catch {
    // 隐私模式下忽略
  }
}

export const demoApi: TreeApi = {
  async loadHome(token: string): Promise<TreeHome> {
    requireToken(token)
    return {
      recipientName: DEMO_RECIPIENT_NAME,
      title: '属于你的圣诞树',
      description: '每一颗挂饰，都藏着一份温柔的祝福。',
      subtitle: '把想说的话挂在树上，等到圣诞节，再慢慢拆开。',
      unlockAt: DEMO_UNLOCK_AT,
      timezone: 'Asia/Shanghai',
      serverNow: serverNow(),
      messageCount: state.messages.length,
      maxMessages: MAX_SLOTS,
      isUnlocked: isUnlocked(),
      hasSpecialLetter: true,
      ornaments: [...state.ornaments],
    }
  },

  async submitMessage(token: string, input: SubmitInput): Promise<SubmitResult> {
    requireToken(token)

    const issue = validateDraft(input)
    if (issue) throw new ApiError('invalid_content', issue)

    if (state.messages.length >= MAX_SLOTS) {
      throw new ApiError('tree_full')
    }

    const content = normalizeContent(input.content)
    const senderName = input.isAnonymous ? null : normalizeName(input.senderName)
    const duplicated = state.messages.some(
      (message) => message.content === content && message.senderName === senderName,
    )
    if (duplicated) throw new ApiError('duplicate_submission')

    const slot = state.messages.length
    const id = `demo-new-${Date.now()}`
    state.messages.push({
      id,
      ornamentType: input.ornamentType,
      slot,
      isRead: false,
      createdAt: new Date().toISOString(),
      senderName,
      content,
      isAnonymous: input.isAnonymous,
    })
    state.ornaments.push({ id, type: input.ornamentType, slot })

    return { id, slot }
  },

  async signIn(email: string, password: string): Promise<void> {
    if (email.trim().toLowerCase() !== DEMO_CREDENTIALS.email || password !== DEMO_CREDENTIALS.password) {
      throw new ApiError('unauthorized', '演示账号：demo@example.com / demo1234')
    }
    state.signedIn = true
    try {
      window.sessionStorage.setItem(AUTH_KEY, '1')
    } catch {
      // 忽略隐私模式存储失败
    }
  },

  async signOut(): Promise<void> {
    state.signedIn = false
    try {
      window.sessionStorage.removeItem(AUTH_KEY)
    } catch {
      // 忽略隐私模式存储失败
    }
  },

  async hasSession(): Promise<boolean> {
    return state.signedIn
  },

  async loadInbox(): Promise<Inbox> {
    if (!state.signedIn) throw new ApiError('unauthorized')
    const unlocked = isUnlocked()
    return {
      locked: !unlocked,
      unlockAt: DEMO_UNLOCK_AT,
      serverNow: serverNow(),
      recipientName: DEMO_RECIPIENT_NAME,
      title: '属于你的圣诞树',
      timezone: 'Asia/Shanghai',
      messages: state.messages.map((message) => ({
        ...message,
        senderName: unlocked ? message.senderName : null,
        content: unlocked ? message.content : null,
      })),
      special: { exists: true, isRead: false },
    }
  },

  async markRead(messageId: string): Promise<void> {
    if (!state.signedIn) throw new ApiError('unauthorized')
    if (!isUnlocked()) throw new ApiError('locked')
    const target = state.messages.find((message) => message.id === messageId)
    if (target) target.isRead = true
  },

  async loadSpecialLetter(): Promise<SpecialLetter> {
    if (!state.signedIn) throw new ApiError('unauthorized')
    if (!isUnlocked()) throw new ApiError('locked')
    return {
      id: 'demo-special',
      content: DEMO_SPECIAL_LETTER,
      createdAt: new Date(BASE_TIME - 86400000).toISOString(),
    }
  },
}

/** 仅供测试使用：重置 Demo 状态 */
export function resetDemoState(): void {
  const fresh = buildInitialState()
  state.ornaments = fresh.ornaments
  state.messages = fresh.messages
  state.unlockedPreview = false
  state.signedIn = false
  try {
    window.sessionStorage.removeItem(AUTH_KEY)
    window.sessionStorage.removeItem(PREVIEW_KEY)
  } catch {
    // 忽略隐私模式存储失败
  }
}
