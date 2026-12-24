import { describe, expect, it } from 'vitest'
import { stepThermal } from './thermal'

describe('thermal model', () => {
  it('moves toward equilibrium', () => {
    const next = stepThermal(
      {
        windingTemperatureC: 30,
        ambientTemperatureC: 30,
        heatGenerationW: 100,
        coolingConductanceWPerC: 1,
        thermalCapacityJPerC: 100,
      },
      60,
    )
    expect(next).toBeGreaterThan(30)
    expect(next).toBeCloseTo(90)
  })

  it('responds to cooling degradation', () => {
    const base = {
      windingTemperatureC: 80,
      ambientTemperatureC: 30,
      heatGenerationW: 100,
      thermalCapacityJPerC: 100,
    }
    const nominal = stepThermal(
      { ...base, coolingConductanceWPerC: 1 },
      60,
    )
    const degraded = stepThermal(
      { ...base, coolingConductanceWPerC: 0.55 },
      60,
    )
    expect(degraded).toBeGreaterThan(nominal)
  })

  it('rejects invalid timesteps', () => {
    expect(() =>
      stepThermal(
        {
          windingTemperatureC: 30,
          ambientTemperatureC: 30,
          heatGenerationW: 0,
          coolingConductanceWPerC: 1,
          thermalCapacityJPerC: 100,
        },
        0,
      ),
    ).toThrow('Elapsed seconds')
  })
})
