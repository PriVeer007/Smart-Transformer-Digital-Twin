import { create } from 'zustand'
import { calculateTransformer, REFERENCE_PARAMETERS } from './core/engineering'
import { evaluateDiagnostics } from './core/diagnostics'
import { getScenario } from './core/scenarios'
import { stepThermal } from './core/thermal'
import type {
  Diagnostic,
  HistoryPoint,
  OperatingPoint,
  ScenarioId,
  TransformerParameters,
  TransformerSnapshot,
} from './types'

interface AppState {
  parameters: TransformerParameters
  scenarioId: ScenarioId
  operatingPoint: OperatingPoint
  snapshot: TransformerSnapshot
  ambientTemperatureC: number
  windingTemperatureC: number
  diagnostics: Diagnostic[]
  history: HistoryPoint[]
  simulationRunning: boolean
  simulationSpeed: number
  selectedComponent: string
  setScenario: (id: ScenarioId) => void
  setLoad: (loadFraction: number) => void
  setPowerFactor: (powerFactor: number) => void
  updateParameter: (
    key: keyof TransformerParameters,
    value: number,
  ) => void
  advanceSimulation: (elapsedSeconds?: number) => void
  reset: () => void
  selectComponent: (id: string) => void
  toggleSimulation: () => void
  setSimulationSpeed: (speed: number) => void
  setWindingTemperatureC: (temperatureC: number) => void
}

function derive(
  parameters: TransformerParameters,
  point: OperatingPoint,
  ambientTemperatureC: number,
  windingTemperatureC: number,
) {
  const snapshot = calculateTransformer(parameters, point)
  const diagnostics = evaluateDiagnostics(
    snapshot,
    windingTemperatureC,
    point.coolingFactor,
  )
  return { snapshot, diagnostics, ambientTemperatureC }
}

function historyPoint(
  snapshot: TransformerSnapshot,
  windingTemperatureC: number,
  time: number,
): HistoryPoint {
  return {
    time,
    loadPercent: snapshot.loadPercent,
    windingTemperatureC,
    efficiencyPercent: snapshot.efficiencyPercent,
    totalLossW: snapshot.totalLossW,
    primaryVoltage: snapshot.primaryVoltage,
    primaryCurrent: snapshot.primaryCurrent,
    secondaryCurrent: snapshot.secondaryCurrent,
    copperLossW: snapshot.copperLossW,
    coreLossW: snapshot.coreLossW,
  }
}

const initialScenario = getScenario('normal')
const initialDerived = derive(
  REFERENCE_PARAMETERS,
  initialScenario.operatingPoint,
  initialScenario.ambientTemperatureC,
  initialScenario.ambientTemperatureC,
)

export const useAppStore = create<AppState>((set, get) => ({
  parameters: REFERENCE_PARAMETERS,
  scenarioId: 'normal',
  operatingPoint: initialScenario.operatingPoint,
  snapshot: initialDerived.snapshot,
  ambientTemperatureC: initialScenario.ambientTemperatureC,
  windingTemperatureC: initialScenario.ambientTemperatureC,
  diagnostics: initialDerived.diagnostics,
  history: [
    historyPoint(
      initialDerived.snapshot,
      initialScenario.ambientTemperatureC,
      0,
    ),
  ],
  selectedComponent: 'core',
  simulationRunning: false,
  simulationSpeed: 1,

  setScenario: (id) => {
    const scenario = getScenario(id)
    const temperature =
      id === 'normal' || id === 'return-normal'
        ? get().parameters.ambientTemperatureC
        : scenario.ambientTemperatureC
    const derived = derive(
      get().parameters,
      scenario.operatingPoint,
      temperature,
      temperature,
    )
    set({
      scenarioId: id,
      operatingPoint: scenario.operatingPoint,
      ambientTemperatureC: temperature,
      windingTemperatureC: temperature,
      snapshot: derived.snapshot,
      diagnostics: derived.diagnostics,
      history: [historyPoint(derived.snapshot, temperature, 0)],
    })
  },

  setLoad: (loadFraction) => {
    const state = get()
    const point = { ...state.operatingPoint, loadFraction }
    const derived = derive(
      state.parameters,
      point,
      state.ambientTemperatureC,
      state.windingTemperatureC,
    )
    set({
      operatingPoint: point,
      snapshot: derived.snapshot,
      diagnostics: derived.diagnostics,
    })
  },

  setPowerFactor: (powerFactor) => {
    const state = get()
    const point = { ...state.operatingPoint, powerFactor }
    const derived = derive(
      state.parameters,
      point,
      state.ambientTemperatureC,
      state.windingTemperatureC,
    )
    set({
      operatingPoint: point,
      snapshot: derived.snapshot,
      diagnostics: derived.diagnostics,
    })
  },

  updateParameter: (key, value) => {
    const state = get()
    const parameters = { ...state.parameters, [key]: value }
    const previousAmbient = state.parameters.ambientTemperatureC
    const ambientTemperatureC =
      key === 'ambientTemperatureC' ? value : state.ambientTemperatureC
    const windingTemperatureC =
      key === 'ambientTemperatureC' &&
      state.windingTemperatureC === previousAmbient
        ? value
        : state.windingTemperatureC
    const derived = derive(
      parameters,
      state.operatingPoint,
      ambientTemperatureC,
      windingTemperatureC,
    )
    set({
      parameters,
      ambientTemperatureC,
      windingTemperatureC,
      snapshot: derived.snapshot,
      diagnostics: derived.diagnostics,
    })
  },

  advanceSimulation: (elapsedSeconds = 60) => {
    const state = get()
    const scenario = getScenario(state.scenarioId)
    const nextTemperature = stepThermal(
      {
        windingTemperatureC: state.windingTemperatureC,
        ambientTemperatureC: state.ambientTemperatureC,
        heatGenerationW: state.snapshot.totalLossW,
        coolingConductanceWPerC:
          scenario.coolingConductance * state.operatingPoint.coolingFactor,
        thermalCapacityJPerC: scenario.thermalCapacity,
      },
      elapsedSeconds,
    )
    const derived = derive(
      state.parameters,
      state.operatingPoint,
      state.ambientTemperatureC,
      nextTemperature,
    )
    const nextTime = state.history.length
    set({
      windingTemperatureC: nextTemperature,
      diagnostics: derived.diagnostics,
      history: [
        ...state.history,
        historyPoint(state.snapshot, nextTemperature, nextTime),
      ].slice(-120),
    })
  },

  reset: () => {
    const scenario = getScenario('normal')
    const temperature = scenario.ambientTemperatureC
    const derived = derive(
      REFERENCE_PARAMETERS,
      scenario.operatingPoint,
      temperature,
      temperature,
    )
    set({
      parameters: REFERENCE_PARAMETERS,
      scenarioId: 'normal',
      operatingPoint: scenario.operatingPoint,
      snapshot: derived.snapshot,
      ambientTemperatureC: temperature,
      windingTemperatureC: temperature,
      diagnostics: derived.diagnostics,
      history: [historyPoint(derived.snapshot, temperature, 0)],
      selectedComponent: 'core',
      simulationRunning: false,
      simulationSpeed: 1,
    })
  },

  selectComponent: (id) => set({ selectedComponent: id }),
  toggleSimulation: () =>
    set((state) => ({ simulationRunning: !state.simulationRunning })),
  setSimulationSpeed: (speed) =>
    set({ simulationSpeed: Math.max(0.25, Math.min(4, speed)) }),
  setWindingTemperatureC: (temperatureC) => {
    const state = get()
    const safeTemperature = Math.max(30, Math.min(12000, temperatureC))
    const derived = derive(
      state.parameters,
      state.operatingPoint,
      state.ambientTemperatureC,
      safeTemperature,
    )
    set({
      windingTemperatureC: safeTemperature,
      diagnostics: derived.diagnostics,
      history: [
        ...state.history,
        historyPoint(state.snapshot, safeTemperature, state.history.length),
      ].slice(-120),
    })
  },
}))
