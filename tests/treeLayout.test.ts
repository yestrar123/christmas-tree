import { describe, expect, it } from 'vitest'
import { APEX, BASE, MAX_SLOTS, SLOT_POINTS, slotPoint } from '../src/lib/treeLayout'

describe('圣诞树挂饰布局', () => {
  it('提供 55 个稳定槽位', () => {
    expect(MAX_SLOTS).toBe(55)
    expect(SLOT_POINTS).toHaveLength(55)
  })

  it('所有挂饰都落在树冠三角形内部', () => {
    for (const point of SLOT_POINTS) {
      const t = (point.y - APEX.y) / (BASE.y - APEX.y)
      const halfWidth = Math.max(0, Math.min(1, t)) * BASE.halfWidth
      expect(Math.abs(point.x - APEX.x)).toBeLessThanOrEqual(halfWidth * 0.9 + 2)
      expect(point.y).toBeGreaterThan(APEX.y)
      expect(point.y).toBeLessThan(BASE.y)
    }
  })

  it('刷新时位置不会改变，且槽位间不重叠', () => {
    const keys = SLOT_POINTS.map((point) => `${point.x},${point.y}`)
    expect(new Set(keys).size).toBe(keys.length)
    expect(slotPoint(3)).toEqual(SLOT_POINTS[3])
    expect(slotPoint(3)).toEqual(slotPoint(3))
  })

  it('对越界槽位做安全钳制', () => {
    expect(slotPoint(-5)).toEqual(SLOT_POINTS[0])
    expect(slotPoint(Number.NaN)).toEqual(SLOT_POINTS[0])
    expect(slotPoint(9999)).toEqual(SLOT_POINTS[MAX_SLOTS - 1])
  })
})
