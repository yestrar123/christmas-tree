import type { OrnamentType } from '../types'

export interface DemoSeed {
  senderName: string | null
  content: string
  ornamentType: OrnamentType
  slot: number
  isAnonymous: boolean
  createdAt: string
  isRead: boolean
}

const TYPES: OrnamentType[] = [
  'red_ball',
  'bell',
  'star',
  'stocking',
  'heart',
  'gift',
  'snowflake',
  'bow',
  'gingerbread',
  'candy_cane',
  'snowman',
  'santa_hat',
]

const SEEDS: Array<Omit<DemoSeed, 'ornamentType' | 'slot' | 'createdAt'>> = [
  { senderName: '小满', content: '圣诞快乐呀！愿你今年的每一个愿望都被温柔接住，来年也顺顺利利。', isAnonymous: false, isRead: true },
  { senderName: '阿橘', content: '第一次在这么特别的树上留言，把最真诚的祝福挂在这里。', isAnonymous: false, isRead: false },
  { senderName: '团团', content: '希望你永远有讲不完的笑话、吃不完的好吃的，还有一直在身边的人。', isAnonymous: false, isRead: true },
  { senderName: null, content: '嗨，陌生人以上、朋友未满的我，也来挂一颗小星星。愿你被世界温柔以待。', isAnonymous: true, isRead: false },
  { senderName: 'Summer', content: 'Merry Christmas！谢谢你一直这么认真又可爱地生活着。', isAnonymous: false, isRead: false },
  { senderName: '老周', content: '今年也要开开心心的，别太累了，记得早点睡。', isAnonymous: false, isRead: true },
  { senderName: '一只鹿', content: '愿这棵树上的每一颗挂饰，都能在你点开的时候亮一下。', isAnonymous: false, isRead: false },
  { senderName: null, content: '偷偷放一封匿名的祝福：你已经做得很好啦。', isAnonymous: true, isRead: true },
  { senderName: 'Nina', content: '在很远的地方，也一直惦记着你。圣诞快乐！', isAnonymous: false, isRead: false },
  { senderName: '林子里', content: '冬天冷，但想到你就觉得暖。要一直幸福下去呀。', isAnonymous: false, isRead: false },
  { senderName: '小北', content: '祝你新的一年里，所有喜欢的东西都刚好打折，所有想见的人都刚好有空。', isAnonymous: false, isRead: true },
  { senderName: '阿柴', content: '把今年最舍不得说出口的温柔，都挂在树上了。', isAnonymous: false, isRead: false },
  { senderName: null, content: '圣诞快乐。愿你眼里有光，心里有糖。', isAnonymous: true, isRead: false },
  { senderName: 'Momo', content: '谢谢你出现在我们的生命里，像个小小的节日。', isAnonymous: false, isRead: true },
  { senderName: '程程', content: '许愿：明年还能一起看雪、一起吃火锅、一起拆礼物。', isAnonymous: false, isRead: false },
  { senderName: '小熊软糖', content: '这棵树真好看，就像你一样。', isAnonymous: false, isRead: false },
  { senderName: '叶子', content: '祝平安喜乐，万事胜意。每一天都有小小的好事发生。', isAnonymous: false, isRead: true },
  { senderName: '阿哲', content: '最后一份祝福我来垫底：愿你永远被爱，也永远有爱人的能力。', isAnonymous: false, isRead: false },
]

const START = Date.UTC(2026, 10, 27, 4, 0, 0)

export const DEMO_RECIPIENT_NAME = '亲爱的'

export const DEMO_SEEDS: DemoSeed[] = SEEDS.map((seed, index) => ({
  ...seed,
  ornamentType: TYPES[index % TYPES.length],
  slot: index,
  createdAt: new Date(START + index * 7.5 * 3600 * 1000).toISOString(),
}))

export const DEMO_SPECIAL_LETTER = [
  '亲爱的：',
  '',
  '如果这棵树上的每一颗挂饰，是朋友们想对你说的话，',
  '那么树顶这颗星星，是我留给你的位置。',
  '',
  '谢谢你让平凡的日子有了节日的形状。',
  '愿以后每一个冬天，我们都能一起把灯点亮。',
  '',
  '圣诞节快乐。',
].join('\n')

export const DEMO_UNLOCK_AT = '2026-12-25T00:00:00+08:00'
