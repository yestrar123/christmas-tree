export const ORNAMENT_TYPES = [
  'star',
  'red_ball',
  'bell',
  'stocking',
  'gift',
  'bow',
  'heart',
  'snowflake',
  'gingerbread',
  'candy_cane',
  'snowman',
  'santa_hat',
] as const

export type OrnamentType = (typeof ORNAMENT_TYPES)[number]

export function isOrnamentType(value: unknown): value is OrnamentType {
  return typeof value === 'string' && (ORNAMENT_TYPES as readonly string[]).includes(value)
}

export const ORNAMENT_LABELS: Record<OrnamentType, string> = {
  star: '金色星星',
  red_ball: '红色圣诞球',
  bell: '金色铃铛',
  stocking: '圣诞袜',
  gift: '礼物盒',
  bow: '蝴蝶结',
  heart: '爱心',
  snowflake: '雪花',
  gingerbread: '姜饼人',
  candy_cane: '拐杖糖',
  snowman: '小雪人',
  santa_hat: '圣诞帽',
}

export interface Ornament {
  id: string
  type: OrnamentType
  slot: number
}

export interface TreeHome {
  recipientName: string
  title: string
  description: string
  subtitle: string
  unlockAt: string
  timezone: string
  serverNow: string
  messageCount: number
  maxMessages: number
  isUnlocked: boolean
  hasSpecialLetter: boolean
  ornaments: Ornament[]
}

export interface SubmitInput {
  senderName: string
  content: string
  ornamentType: OrnamentType
  isAnonymous: boolean
}

export interface SubmitResult {
  id: string
  slot: number
}

export interface InboxMessage {
  id: string
  ornamentType: OrnamentType
  slot: number
  isRead: boolean
  createdAt: string
  senderName: string | null
  content: string | null
  isAnonymous: boolean
}

export interface InboxSpecial {
  exists: boolean
  isRead: boolean
}

export interface Inbox {
  locked: boolean
  unlockAt: string
  serverNow: string
  recipientName: string
  title: string
  timezone: string
  messages: InboxMessage[]
  special: InboxSpecial | null
}

export interface SpecialLetter {
  id: string
  content: string
  createdAt: string
}
