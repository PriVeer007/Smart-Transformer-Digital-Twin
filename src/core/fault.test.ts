import { describe, expect, it } from 'vitest'
import { getFaultStage } from './fault'

describe('fault stage thresholds', () => {
  it('promotes temperature through thermal stress, arc core, and explosion', () => {
    expect(getFaultStage(149)).toBe('normal')
    expect(getFaultStage(150)).toBe('thermal-stress')
    expect(getFaultStage(220)).toBe('thermal-stress')
    expect(getFaultStage(1200)).toBe('arc-core')
    expect(getFaultStage(10000)).toBe('arc-core')
    expect(getFaultStage(10001)).toBe('catastrophic')
  })
})
