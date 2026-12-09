export const VIEW_W = 600
export const VIEW_H = 720

/** 树尖（几何顶点） */
export const APEX = { x: 300, y: 132 }
/** 树底中心与半宽 */
export const BASE = { y: 592, halfWidth: 190 }
/** 树顶星星中心 */
export const STAR_POINT = { x: 300, y: 96 }

/**
 * 挂饰按 11 行分布，每行容量根据该高度的树宽自动计算，
 * 保证相邻挂饰至少间隔 31 个 viewBox 单位，合计 55 个槽位。
 */
const ROWS = 11
const MIN_GAP = 31

export interface SlotPoint {
  slot: number
  x: number
  y: number
}

function halfWidthAt(y: number): number {
  const t = (y - APEX.y) / (BASE.y - APEX.y)
  return Math.max(0, Math.min(1, t)) * BASE.halfWidth
}

/** 稳定的伪随机抖动，刷新不会改变位置 */
function jitter(seed: number): number {
  const value = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return (value - Math.floor(value)) * 2 - 1
}

export const SLOT_POINTS: SlotPoint[] = (() => {
  const points: SlotPoint[] = []
  const bottomY = BASE.y - 40
  const topY = APEX.y + 64
  const rowStep = (bottomY - topY) / (ROWS - 1)

  for (let row = 0; row < ROWS; row += 1) {
    const y = bottomY - row * rowStep
    const span = halfWidthAt(y) * 0.86
    const capacity = Math.max(1, Math.min(9, Math.floor((2 * span) / MIN_GAP)))

    for (let index = 0; index < capacity; index += 1) {
      const slot = points.length
      const x =
        capacity === 1
          ? APEX.x
          : APEX.x - span + ((index + 0.5) * (2 * span)) / capacity
      points.push({
        slot,
        x: Math.round((x + jitter(slot) * 0.8) * 10) / 10,
        y: Math.round((y + jitter(slot + 99) * 8) * 10) / 10,
      })
    }
  }

  return points
})()

export const MAX_SLOTS = SLOT_POINTS.length

export function slotPoint(slot: number): SlotPoint {
  const safe = Number.isFinite(slot) ? Math.trunc(slot) : 0
  const clamped = Math.max(0, Math.min(safe, SLOT_POINTS.length - 1))
  return SLOT_POINTS[clamped]
}
