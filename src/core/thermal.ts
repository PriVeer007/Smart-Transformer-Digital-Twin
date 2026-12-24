export interface ThermalState {
  windingTemperatureC: number
  ambientTemperatureC: number
  heatGenerationW: number
  coolingConductanceWPerC: number
  thermalCapacityJPerC: number
}

export function stepThermal(
  state: ThermalState,
  elapsedSeconds: number,
): number {
  if (!Number.isFinite(elapsedSeconds) || elapsedSeconds <= 0) {
    throw new Error('Elapsed seconds must be finite and greater than zero')
  }
  const safeDt = Math.min(elapsedSeconds, 60)
  const heatLoss =
    state.heatGenerationW -
    state.coolingConductanceWPerC *
      (state.windingTemperatureC - state.ambientTemperatureC)
  const temperatureDelta =
    (heatLoss / state.thermalCapacityJPerC) * safeDt
  const next = state.windingTemperatureC + temperatureDelta
  return Number.isFinite(next) ? next : state.windingTemperatureC
}
