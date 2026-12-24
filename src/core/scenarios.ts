import type { ScenarioDefinition, ScenarioId } from '../types'

export const SCENARIOS: ScenarioDefinition[] = [
  {
    id: 'normal',
    name: 'Normal operation',
    description: 'Rated voltage, 75% load, unity power factor.',
    operatingPoint: {
      loadFraction: 0.75,
      powerFactor: 1,
      primaryVoltageFactor: 1,
      secondaryVoltageFactor: 1,
      copperLossMultiplier: 1,
      coolingFactor: 1,
    },
    ambientTemperatureC: 30,
    thermalCapacity: 260,
    coolingConductance: 1.25,
  },
  {
    id: 'overload',
    name: 'Overload',
    description: '125% load with nominal voltage.',
    operatingPoint: {
      loadFraction: 1.25,
      powerFactor: 0.95,
      primaryVoltageFactor: 1,
      secondaryVoltageFactor: 1,
      copperLossMultiplier: 1,
      coolingFactor: 1,
    },
    ambientTemperatureC: 30,
    thermalCapacity: 260,
    coolingConductance: 1.25,
  },
  {
    id: 'over-temperature',
    name: 'Over-temperature',
    description: 'High ambient temperature and elevated thermal load.',
    operatingPoint: {
      loadFraction: 1,
      powerFactor: 0.9,
      primaryVoltageFactor: 1,
      secondaryVoltageFactor: 1,
      copperLossMultiplier: 1,
      coolingFactor: 1,
    },
    ambientTemperatureC: 45,
    thermalCapacity: 260,
    coolingConductance: 1.25,
  },
  {
    id: 'abnormal-voltage',
    name: 'Abnormal voltage',
    description: 'Primary voltage is 12% above nominal.',
    operatingPoint: {
      loadFraction: 0.75,
      powerFactor: 1,
      primaryVoltageFactor: 1.12,
      secondaryVoltageFactor: 1.12,
      copperLossMultiplier: 1,
      coolingFactor: 1,
    },
    ambientTemperatureC: 30,
    thermalCapacity: 260,
    coolingConductance: 1.25,
  },
  {
    id: 'cooling-degradation',
    name: 'Cooling degradation',
    description: 'Effective cooling is reduced to 55% of nominal.',
    operatingPoint: {
      loadFraction: 1,
      powerFactor: 0.9,
      primaryVoltageFactor: 1,
      secondaryVoltageFactor: 1,
      copperLossMultiplier: 1,
      coolingFactor: 0.55,
    },
    ambientTemperatureC: 30,
    thermalCapacity: 260,
    coolingConductance: 1.25,
  },
  {
    id: 'increased-copper-loss',
    name: 'Increased copper loss',
    description: 'A 35% copper-loss increase represents degraded winding condition.',
    operatingPoint: {
      loadFraction: 1,
      powerFactor: 0.9,
      primaryVoltageFactor: 1,
      secondaryVoltageFactor: 1,
      copperLossMultiplier: 1.35,
      coolingFactor: 1,
    },
    ambientTemperatureC: 30,
    thermalCapacity: 260,
    coolingConductance: 1.25,
  },
  {
    id: 'return-normal',
    name: 'Return to normal',
    description: 'Restore nominal operating conditions.',
    operatingPoint: {
      loadFraction: 0.75,
      powerFactor: 1,
      primaryVoltageFactor: 1,
      secondaryVoltageFactor: 1,
      copperLossMultiplier: 1,
      coolingFactor: 1,
    },
    ambientTemperatureC: 30,
    thermalCapacity: 260,
    coolingConductance: 1.25,
  },
]

export function getScenario(id: ScenarioId): ScenarioDefinition {
  const scenario = SCENARIOS.find((item) => item.id === id)
  if (!scenario) throw new Error(`Unknown scenario: ${id}`)
  return scenario
}
