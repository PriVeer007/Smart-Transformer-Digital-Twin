export type ViewName =
  | 'overview'
  | 'explorer'
  | 'electrical'
  | 'thermal'
  | 'simulation'
  | 'diagnostics'
  | 'reference'

export type ScenarioId =
  | 'normal'
  | 'overload'
  | 'over-temperature'
  | 'abnormal-voltage'
  | 'cooling-degradation'
  | 'increased-copper-loss'
  | 'return-normal'

export type Severity = 'normal' | 'watch' | 'warning' | 'critical'

export interface TransformerParameters {
  ratedPowerVA: number
  primaryVoltage: number
  secondaryVoltage: number
  frequencyHz: number
  primaryResistance: number
  secondaryResistance: number
  coreLossW: number
  ambientTemperatureC: number
}

export interface OperatingPoint {
  loadFraction: number
  powerFactor: number
  primaryVoltageFactor: number
  secondaryVoltageFactor: number
  copperLossMultiplier: number
  coolingFactor: number
}

export interface TransformerSnapshot {
  primaryVoltage: number
  secondaryVoltage: number
  primaryCurrent: number
  secondaryCurrent: number
  loadPercent: number
  copperLossW: number
  coreLossW: number
  totalLossW: number
  outputPowerW: number
  efficiencyPercent: number
  turnsRatio: number
  ratedPrimaryCurrent: number
  ratedSecondaryCurrent: number
}

export interface Diagnostic {
  id: string
  title: string
  severity: Severity
  observed: string
  threshold: string
  reason: string
  recommendation: string
}

export interface HistoryPoint {
  time: number
  loadPercent: number
  windingTemperatureC: number
  efficiencyPercent: number
  totalLossW: number
  primaryVoltage: number
  primaryCurrent: number
  secondaryCurrent: number
  copperLossW: number
  coreLossW: number
}

export interface ScenarioDefinition {
  id: ScenarioId
  name: string
  description: string
  operatingPoint: OperatingPoint
  ambientTemperatureC: number
  thermalCapacity: number
  coolingConductance: number
}

export interface ComponentInfo {
  id: string
  name: string
  category: string
  description: string
  material: string
  function: string
  thermal: string
}
