export type FaultStage =
  | 'normal'
  | 'thermal-stress'
  | 'arc-core'
  | 'catastrophic'

export const FAULT_STAGE_LABELS: Record<FaultStage, string> = {
  normal: 'Normal operation',
  'thermal-stress': 'Thermal stress',
  'arc-core': 'Severe fault / arc core',
  catastrophic: 'Catastrophic explosion',
}

export function getFaultStage(temperatureC: number): FaultStage {
  if (temperatureC > 10000) return 'catastrophic'
  if (temperatureC >= 1200) return 'arc-core'
  if (temperatureC >= 150) return 'thermal-stress'
  return 'normal'
}
