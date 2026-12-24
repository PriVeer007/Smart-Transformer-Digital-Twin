import type { Diagnostic, TransformerSnapshot } from '../types'

export function evaluateDiagnostics(
  snapshot: TransformerSnapshot,
  windingTemperatureC: number,
  coolingFactor: number,
): Diagnostic[] {
  const diagnostics: Diagnostic[] = []
  if (snapshot.loadPercent > 110) {
    diagnostics.push({
      id: 'overload',
      title: 'Overload',
      severity: 'warning',
      observed: `Load is ${snapshot.loadPercent.toFixed(1)}%`,
      threshold: 'Educational threshold: >110%',
      reason: 'The selected operating point exceeds the illustrative overload threshold.',
      recommendation: 'Reduce load and inspect winding temperature and losses.',
    })
  }
  const nominalPrimary = 230
  const voltageDeviation =
    Math.abs(snapshot.primaryVoltage - nominalPrimary) / nominalPrimary
  if (voltageDeviation > 0.05) {
    diagnostics.push({
      id: 'voltage',
      title: 'Voltage outside tolerance',
      severity: 'warning',
      observed: `Primary voltage is ${snapshot.primaryVoltage.toFixed(1)} V`,
      threshold: 'Educational tolerance: ±5%',
      reason: 'The primary voltage differs from nominal by more than the illustrative tolerance.',
      recommendation: 'Check supply voltage and confirm the selected scenario.',
    })
  }
  if (windingTemperatureC > 10000) {
    diagnostics.push({
      id: 'catastrophic-temperature',
      title: 'Catastrophic thermal failure',
      severity: 'critical',
      observed: `Winding temperature is ${windingTemperatureC.toFixed(1)} °C`,
      threshold: 'Illustrative fault test: >10,000 °C',
      reason: 'The simulated transformer has crossed the catastrophic explosion threshold.',
      recommendation: 'Isolate the transformer and evacuate the area. This is a virtual fault visualization.',
    })
  } else if (windingTemperatureC >= 1200) {
    diagnostics.push({
      id: 'arc-core-temperature',
      title: 'Severe fault / arc core',
      severity: 'critical',
      observed: `Winding temperature is ${windingTemperatureC.toFixed(1)} °C`,
      threshold: 'Illustrative fault test: 1,200-10,000 °C',
      reason: 'The simulated core is in a severe arc and extreme-thermal fault condition.',
      recommendation: 'Terminate power and inspect for arc damage. This is a virtual fault visualization.',
    })
  } else if (windingTemperatureC >= 150) {
    diagnostics.push({
      id: 'thermal-stress',
      title: 'Thermal stress condition',
      severity: 'warning',
      observed: `Winding temperature is ${windingTemperatureC.toFixed(1)} °C`,
      threshold: 'Illustrative fault test: 150-220 °C',
      reason: 'The simulated winding is under sustained thermal stress.',
      recommendation: 'Reduce load, restore cooling, and monitor insulation condition.',
    })
  } else if (windingTemperatureC >= 110) {
    diagnostics.push({
      id: 'temperature-critical',
      title: 'Critical temperature',
      severity: 'critical',
      observed: `Winding temperature is ${windingTemperatureC.toFixed(1)} °C`,
      threshold: 'Educational threshold: ≥110 °C',
      reason: 'The first-order thermal model has reached the illustrative critical threshold.',
      recommendation: 'Reduce load and restore cooling. This is not a manufacturer limit.',
    })
  } else if (windingTemperatureC >= 90) {
    diagnostics.push({
      id: 'temperature-warning',
      title: 'Temperature warning',
      severity: 'warning',
      observed: `Winding temperature is ${windingTemperatureC.toFixed(1)} °C`,
      threshold: 'Educational threshold: ≥90 °C',
      reason: 'The winding temperature exceeds the illustrative warning threshold.',
      recommendation: 'Monitor temperature and cooling effectiveness.',
    })
  }
  if (coolingFactor < 0.7) {
    diagnostics.push({
      id: 'cooling',
      title: 'Cooling degradation',
      severity: 'warning',
      observed: `Cooling effectiveness is ${(coolingFactor * 100).toFixed(0)}%`,
      threshold: 'Educational threshold: <70%',
      reason: 'The effective cooling conductance is below the illustrative threshold.',
      recommendation: 'Restore cooling and reduce load.',
    })
  }
  if (diagnostics.length === 0) {
    diagnostics.push({
      id: 'normal',
      title: 'Operating condition normal',
      severity: 'normal',
      observed: 'No rule threshold exceeded',
      threshold: 'Illustrative rule set',
      reason: 'The selected operating point remains within the configured educational thresholds.',
      recommendation: 'Continue monitoring the simulated operating point.',
    })
  }
  return diagnostics
}
