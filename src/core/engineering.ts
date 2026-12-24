import type {
  OperatingPoint,
  TransformerParameters,
  TransformerSnapshot,
} from '../types'

export const REFERENCE_PARAMETERS: TransformerParameters = {
  ratedPowerVA: 1000,
  primaryVoltage: 230,
  secondaryVoltage: 115,
  frequencyHz: 50,
  primaryResistance: 2,
  secondaryResistance: 0.5,
  coreLossW: 25,
  ambientTemperatureC: 30,
}

export function assertFinitePositive(value: number, label: string): number {
  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`${label} must be a finite value greater than zero`)
  }
  return value
}

export function validateParameters(parameters: TransformerParameters): void {
  assertFinitePositive(parameters.ratedPowerVA, 'Rated apparent power')
  assertFinitePositive(parameters.primaryVoltage, 'Primary voltage')
  assertFinitePositive(parameters.secondaryVoltage, 'Secondary voltage')
  assertFinitePositive(parameters.frequencyHz, 'Frequency')
  if (parameters.primaryResistance < 0 || parameters.secondaryResistance < 0) {
    throw new Error('Winding resistance cannot be negative')
  }
  if (parameters.coreLossW < 0) {
    throw new Error('Core loss cannot be negative')
  }
  if (!Number.isFinite(parameters.ambientTemperatureC)) {
    throw new Error('Ambient temperature must be finite')
  }
}

export function calculateTransformer(
  parameters: TransformerParameters,
  point: OperatingPoint,
): TransformerSnapshot {
  validateParameters(parameters)
  if (
    !Number.isFinite(point.loadFraction) ||
    point.loadFraction < 0 ||
    point.loadFraction > 2
  ) {
    throw new Error('Load fraction must be between 0 and 2')
  }
  if (
    !Number.isFinite(point.powerFactor) ||
    point.powerFactor <= 0 ||
    point.powerFactor > 1
  ) {
    throw new Error('Power factor must be greater than 0 and no more than 1')
  }

  const turnsRatio = parameters.primaryVoltage / parameters.secondaryVoltage
  const ratedPrimaryCurrent = parameters.ratedPowerVA / parameters.primaryVoltage
  const ratedSecondaryCurrent =
    parameters.ratedPowerVA / parameters.secondaryVoltage
  const primaryVoltage =
    parameters.primaryVoltage * point.primaryVoltageFactor
  const secondaryVoltage =
    parameters.secondaryVoltage * point.secondaryVoltageFactor
  const primaryCurrent =
    (parameters.ratedPowerVA * point.loadFraction) / primaryVoltage
  const secondaryCurrent =
    (parameters.ratedPowerVA * point.loadFraction) / secondaryVoltage
  const copperLossW =
    (primaryCurrent ** 2 * parameters.primaryResistance +
      secondaryCurrent ** 2 * parameters.secondaryResistance) *
    point.copperLossMultiplier
  const coreLossW = parameters.coreLossW
  const totalLossW = copperLossW + coreLossW
  const outputPowerW =
    parameters.ratedPowerVA * point.loadFraction * point.powerFactor
  const efficiencyPercent =
    outputPowerW > 0
      ? (outputPowerW / (outputPowerW + totalLossW)) * 100
      : 0

  return {
    primaryVoltage,
    secondaryVoltage,
    primaryCurrent,
    secondaryCurrent,
    loadPercent: point.loadFraction * 100,
    copperLossW,
    coreLossW,
    totalLossW,
    outputPowerW,
    efficiencyPercent,
    turnsRatio,
    ratedPrimaryCurrent,
    ratedSecondaryCurrent,
  }
}
