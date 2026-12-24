import { describe, expect, it } from 'vitest'
import {
  calculateTransformer,
  REFERENCE_PARAMETERS,
  validateParameters,
} from './engineering'

const normalPoint = {
  loadFraction: 1,
  powerFactor: 1,
  primaryVoltageFactor: 1,
  secondaryVoltageFactor: 1,
  copperLossMultiplier: 1,
  coolingFactor: 1,
}

describe('engineering calculations', () => {
  it('calculates the reference rated values', () => {
    const result = calculateTransformer(REFERENCE_PARAMETERS, normalPoint)
    expect(result.turnsRatio).toBeCloseTo(2)
    expect(result.ratedPrimaryCurrent).toBeCloseTo(4.347826, 5)
    expect(result.ratedSecondaryCurrent).toBeCloseTo(8.695652, 5)
    expect(result.copperLossW).toBeCloseTo(75.6, 1)
    expect(result.totalLossW).toBeCloseTo(100.6, 1)
    expect(result.efficiencyPercent).toBeCloseTo(90.86, 2)
  })

  it('uses selected load and power factor', () => {
    const result = calculateTransformer(REFERENCE_PARAMETERS, {
      ...normalPoint,
      loadFraction: 0.5,
      powerFactor: 0.8,
    })
    expect(result.primaryCurrent).toBeCloseTo(2.173913, 5)
    expect(result.outputPowerW).toBeCloseTo(400)
    expect(result.copperLossW).toBeCloseTo(18.9, 1)
  })

  it('rejects invalid operating values', () => {
    expect(() =>
      calculateTransformer(REFERENCE_PARAMETERS, {
        ...normalPoint,
        loadFraction: -1,
      }),
    ).toThrow('Load fraction')
    expect(() =>
      calculateTransformer(REFERENCE_PARAMETERS, {
        ...normalPoint,
        powerFactor: 0,
      }),
    ).toThrow('Power factor')
  })

  it('rejects invalid parameter assumptions', () => {
    expect(() =>
      validateParameters({
        ...REFERENCE_PARAMETERS,
        ratedPowerVA: 0,
      }),
    ).toThrow('Rated apparent power')
  })
})
