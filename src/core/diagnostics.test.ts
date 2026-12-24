import { describe, expect, it } from 'vitest'
import { evaluateDiagnostics } from './diagnostics'
import { calculateTransformer } from './engineering'
import { REFERENCE_PARAMETERS } from './engineering'

const normalSnapshot = calculateTransformer(REFERENCE_PARAMETERS, {
  loadFraction: 0.75,
  powerFactor: 1,
  primaryVoltageFactor: 1,
  secondaryVoltageFactor: 1,
  copperLossMultiplier: 1,
  coolingFactor: 1,
})

describe('diagnostic rules', () => {
  it('returns normal when thresholds are not exceeded', () => {
    expect(evaluateDiagnostics(normalSnapshot, 60, 1)[0].id).toBe('normal')
  })

  it('adds overload and cooling rules', () => {
    const overload = calculateTransformer(REFERENCE_PARAMETERS, {
      loadFraction: 1.25,
      powerFactor: 0.95,
      primaryVoltageFactor: 1,
      secondaryVoltageFactor: 1,
      copperLossMultiplier: 1,
      coolingFactor: 0.55,
    })
    const ids = evaluateDiagnostics(overload, 80, 0.55).map(
      (item) => item.id,
    )
    expect(ids).toContain('overload')
    expect(ids).toContain('cooling')
  })

  it('promotes temperature warning to critical', () => {
    expect(evaluateDiagnostics(normalSnapshot, 90, 1)[0].id).toBe(
      'temperature-warning',
    )
    expect(evaluateDiagnostics(normalSnapshot, 110, 1)[0].id).toBe(
      'temperature-critical',
    )
  })

  it('adds virtual thermal, arc-core, and catastrophic fault rules', () => {
    expect(evaluateDiagnostics(normalSnapshot, 180, 1)[0].id).toBe(
      'thermal-stress',
    )
    expect(evaluateDiagnostics(normalSnapshot, 1500, 1)[0].id).toBe(
      'arc-core-temperature',
    )
    expect(evaluateDiagnostics(normalSnapshot, 10500, 1)[0].id).toBe(
      'catastrophic-temperature',
    )
  })
})
