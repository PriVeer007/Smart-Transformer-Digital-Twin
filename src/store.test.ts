import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from './store'

describe('application state', () => {
  beforeEach(() => useAppStore.getState().reset())

  it('switches scenarios without stale values', () => {
    useAppStore.getState().setScenario('overload')
    expect(useAppStore.getState().snapshot.loadPercent).toBe(125)
    expect(useAppStore.getState().snapshot.primaryVoltage).toBe(230)
    expect(useAppStore.getState().diagnostics.map((item) => item.id)).toContain(
      'overload',
    )
  })

  it('reset restores the exact baseline', () => {
    useAppStore.getState().setScenario('cooling-degradation')
    useAppStore.getState().advanceSimulation(60)
    useAppStore.getState().reset()
    expect(useAppStore.getState().scenarioId).toBe('normal')
    expect(useAppStore.getState().snapshot.loadPercent).toBe(75)
    expect(useAppStore.getState().windingTemperatureC).toBe(30)
    expect(useAppStore.getState().history).toHaveLength(1)
  })

  it('applies edited reference assumptions throughout the shared state', () => {
    useAppStore.getState().updateParameter('ratedPowerVA', 1500)
    useAppStore.getState().updateParameter('primaryVoltage', 240)
    useAppStore.getState().updateParameter('ambientTemperatureC', 35)

    const state = useAppStore.getState()
    expect(state.parameters.ratedPowerVA).toBe(1500)
    expect(state.snapshot.ratedPrimaryCurrent).toBeCloseTo(6.25)
    expect(state.snapshot.primaryVoltage).toBe(240)
    expect(state.ambientTemperatureC).toBe(35)
    expect(state.windingTemperatureC).toBe(35)
  })
})
