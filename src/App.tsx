import {
  Activity,
  AlertTriangle,
  BookOpen,
  Box,
  CheckCircle2,
  Clock3,
  CircleDot,
  Eye,
  FileText,
  Gauge,
  Info,
  Layers3,
  LayoutDashboard,
  Maximize2,
  Minimize2,
  Moon,
  Pause,
  Play,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Thermometer,
  Volume2,
  VolumeX,
  Wind,
  Zap,
  type LucideIcon,
} from 'lucide-react'
import {
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { motion } from 'motion/react'
import { getComponentInfo } from './components/componentData'
import { getFaultStage, FAULT_STAGE_LABELS } from './core/fault'
import { FaultAudioEngine } from './core/faultAudio'
import {
  getSensorComponentInfo,
  SENSOR_COMPONENTS,
} from './components/sensorComponentData'
import { SCENARIOS, getScenario } from './core/scenarios'
import { useAppStore } from './store'
import type { Diagnostic, TransformerParameters, ViewName } from './types'

const TransformerScene = lazy(() =>
  import('./components/TransformerScene').then((module) => ({
    default: module.TransformerScene,
  })),
)

const EfficiencyHistoryChart = lazy(() =>
  import('./components/Charts').then((module) => ({
    default: module.EfficiencyHistoryChart,
  })),
)

const ThermalHistoryChart = lazy(() =>
  import('./components/Charts').then((module) => ({
    default: module.ThermalHistoryChart,
  })),
)

const SensorPlacementScene = lazy(() =>
  import('./components/SensorPlacementScene').then((module) => ({
    default: module.SensorPlacementScene,
  })),
)

const SensorModelScene = lazy(() =>
  import('./components/SensorModelScene').then((module) => ({
    default: module.SensorModelScene,
  })),
)

const NAV_ITEMS: { id: ViewName; label: string; icon: LucideIcon }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'explorer', label: '3D Explorer', icon: Box },
  { id: 'electrical', label: 'Electrical', icon: Zap },
  { id: 'thermal', label: 'Thermal', icon: Thermometer },
  { id: 'simulation', label: 'Simulation', icon: Clock3 },
  { id: 'diagnostics', label: 'Diagnostics', icon: ShieldCheck },
  { id: 'reference', label: 'Reference', icon: BookOpen },
]

const VIEW_TITLES: Record<ViewName, { title: string; subtitle: string }> = {
  overview: {
    title: 'AI-Based Smart Transformer Monitoring and Fault Prediction',
    subtitle: 'Interactive AI-assisted transformer health and fault prediction',
  },
  explorer: {
    title: '3D Engineering Explorer',
    subtitle: 'Inspect the active part, cooling system, and enclosure',
  },
  electrical: {
    title: 'Electrical Analysis',
    subtitle: 'Explore voltage, current, losses, and efficiency',
  },
  thermal: {
    title: 'Thermal Analysis',
    subtitle: 'A first-order educational thermal model',
  },
  simulation: {
    title: 'Timed Simulation',
    subtitle: 'Realtime simulated telemetry, controls, and operating history',
  },
  diagnostics: {
    title: 'Explainable Diagnostics',
    subtitle: 'Transparent rule-based operating-condition assessment',
  },
  reference: {
    title: 'Engineering Reference',
    subtitle: 'Assumptions, equations, components, and limitations',
  },
}

function MetricCard({
  label,
  value,
  unit,
  detail,
  icon: Icon,
}: {
  label: string
  value: string
  unit?: string
  detail?: string
  icon: LucideIcon
}) {
  return (
    <motion.article
      className="metric-card"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: -3, scale: 1.006 }}
    >
      <div className="metric-icon">
        <Icon size={17} />
      </div>
      <div>
        <span className="metric-label">{label}</span>
        <div className="metric-value">
          {value}
          {unit && <span>{unit}</span>}
        </div>
        {detail && <span className="metric-detail">{detail}</span>}
      </div>
    </motion.article>
  )
}

function SectionHeader({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string
  title: string
  description?: string
}) {
  return (
    <div className="section-header">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </div>
  )
}

function ScenePanel({
  compact = false,
}: {
  compact?: boolean
}) {
  const state = useAppStore()
  const [exploded, setExploded] = useState(false)
  const [cutaway, setCutaway] = useState(false)
  const [showLabels, setShowLabels] = useState(true)
  const [resetKey, setResetKey] = useState(0)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [fullscreenFallback, setFullscreenFallback] = useState(false)
  const scenePanelRef = useRef<HTMLElement>(null)
  const selected = getComponentInfo(state.selectedComponent)
  const thermalLevel = Math.max(
    0,
    Math.min(1, (state.windingTemperatureC - 30) / 80),
  )
  const faultStage = getFaultStage(state.windingTemperatureC)

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(
        document.fullscreenElement === scenePanelRef.current,
      )
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && fullscreenFallback) {
        setFullscreenFallback(false)
      }
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [fullscreenFallback])

  const toggleFullscreen = async () => {
    const panel = scenePanelRef.current
    if (!panel) return
    if (fullscreenFallback) {
      setFullscreenFallback(false)
      return
    }
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      setIsFullscreen(false)
      return
    }
    if (panel.requestFullscreen) {
      try {
        await panel.requestFullscreen()
        setIsFullscreen(true)
        return
      } catch {
        setFullscreenFallback(true)
        return
      }
    }
    setFullscreenFallback(true)
  }

  return (
    <section
      ref={scenePanelRef}
      className={`scene-panel ${compact ? 'compact' : ''} ${
        fullscreenFallback ? 'fullscreen-fallback' : ''
      }`}
      aria-label="Interactive transformer 3D model"
    >
      <div className="scene-toolbar" aria-label="3D scene controls">
        <button
          className={exploded ? 'active' : ''}
          aria-pressed={exploded}
          onClick={() => setExploded((value) => !value)}
        >
          <Layers3 size={15} />
          Exploded
        </button>
        <button
          className={cutaway ? 'active' : ''}
          aria-pressed={cutaway}
          onClick={() => setCutaway((value) => !value)}
        >
          <Eye size={15} />
          Cutaway
        </button>
        <button
          className={showLabels ? 'active' : ''}
          aria-pressed={showLabels}
          onClick={() => setShowLabels((value) => !value)}
        >
          <CircleDot size={15} />
          Labels
        </button>
        <button onClick={() => setResetKey((value) => value + 1)}>
          <RotateCcw size={15} />
          Reset view
        </button>
        <button
          className="fullscreen-button"
          onClick={toggleFullscreen}
          aria-label={
            isFullscreen || fullscreenFallback
              ? 'Exit full screen'
              : 'Enter full screen'
          }
        >
          {isFullscreen || fullscreenFallback ? (
            <Minimize2 size={15} />
          ) : (
            <Maximize2 size={15} />
          )}
          {isFullscreen || fullscreenFallback ? 'Exit' : 'Full screen'}
        </button>
      </div>
      <Suspense
        fallback={
          <div className="scene-loading" role="status">
            Loading 3D engineering model…
          </div>
        }
      >
        <TransformerScene
          selected={state.selectedComponent}
          exploded={exploded}
          cutaway={cutaway}
          showLabels={showLabels}
          thermalLevel={thermalLevel}
          faultStage={faultStage}
          primaryVoltage={state.parameters.primaryVoltage}
          secondaryVoltage={state.parameters.secondaryVoltage}
          resetKey={resetKey}
          onSelect={state.selectComponent}
        />
      </Suspense>
      <div className="scene-caption">
        <div>
          <span className="eyebrow">Selected component</span>
          <strong>{selected.name}</strong>
        </div>
        <span>{selected.category}</span>
      </div>
    </section>
  )
}

function ScenarioControls() {
  const state = useAppStore()
  return (
    <section className="scenario-panel">
      <div className="scenario-heading">
        <div>
          <span className="eyebrow">Scenario engine</span>
          <h3>Operating condition</h3>
        </div>
        <button className="text-button" onClick={state.reset}>
          <RotateCcw size={14} />
          Reset
        </button>
      </div>
      <div className="scenario-grid">
        {SCENARIOS.map((scenario) => (
          <button
            key={scenario.id}
            className={state.scenarioId === scenario.id ? 'active' : ''}
            onClick={() => state.setScenario(scenario.id)}
          >
            <span>{scenario.name}</span>
            <small>{scenario.description}</small>
          </button>
        ))}
      </div>
    </section>
  )
}

function DiagnosticList({
  diagnostics,
  compact = false,
}: {
  diagnostics: Diagnostic[]
  compact?: boolean
}) {
  return (
    <div className={`diagnostic-list ${compact ? 'compact' : ''}`}>
      {diagnostics.map((diagnostic) => (
        <article
          key={diagnostic.id}
          className={`diagnostic-item ${diagnostic.severity}`}
        >
          <div className="diagnostic-symbol">
            {diagnostic.severity === 'normal' ? (
              <CheckCircle2 size={18} />
            ) : (
              <AlertTriangle size={18} />
            )}
          </div>
          <div>
            <div className="diagnostic-title">
              <strong>{diagnostic.title}</strong>
              <span>{diagnostic.severity}</span>
            </div>
            <p>{diagnostic.reason}</p>
            {!compact && (
              <>
                <dl>
                  <div>
                    <dt>Observed</dt>
                    <dd>{diagnostic.observed}</dd>
                  </div>
                  <div>
                    <dt>Threshold</dt>
                    <dd>{diagnostic.threshold}</dd>
                  </div>
                </dl>
                <div className="recommendation">
                  <Info size={14} />
                  {diagnostic.recommendation}
                </div>
              </>
            )}
          </div>
        </article>
      ))}
    </div>
  )
}

function ParameterControl({
  label,
  unit,
  value,
  min,
  step,
  onChange,
}: {
  label: string
  unit: string
  value: number
  min: number
  step: number
  onChange: (value: number) => void
}) {
  return (
    <label className="parameter-control">
      <span>{label}</span>
      <div>
        <input
          type="number"
          value={value}
          min={min}
          step={step}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        <span>{unit}</span>
      </div>
    </label>
  )
}

function OverviewView() {
  const state = useAppStore()
  const scenario = getScenario(state.scenarioId)
  const status =
    state.diagnostics.some((item) => item.severity === 'critical')
      ? 'Critical'
      : state.diagnostics.some((item) => item.severity === 'warning')
        ? 'Attention'
        : 'Normal'

  return (
    <>
      <div className="status-row">
        <div className={`status-pill ${status.toLowerCase()}`}>
          <span />
          {status} operating condition
        </div>
        <span>{scenario.name} · simulated, not live telemetry</span>
      </div>
      <div className="overview-grid">
        <ScenePanel compact />
        <div className="overview-metrics">
          <MetricCard
            icon={Gauge}
            label="Load"
            value={state.snapshot.loadPercent.toFixed(1)}
            unit="%"
            detail="Selected operating point"
          />
          <MetricCard
            icon={Zap}
            label="Primary voltage"
            value={state.snapshot.primaryVoltage.toFixed(1)}
            unit="V"
            detail="Illustrative supply"
          />
          <MetricCard
            icon={Activity}
            label="Primary current"
            value={state.snapshot.primaryCurrent.toFixed(2)}
            unit="A"
            detail="Calculated from load"
          />
          <MetricCard
            icon={Thermometer}
            label="Winding temperature"
            value={state.windingTemperatureC.toFixed(1)}
            unit="°C"
            detail="First-order thermal model"
          />
          <MetricCard
            icon={Wind}
            label="Total loss"
            value={state.snapshot.totalLossW.toFixed(1)}
            unit="W"
            detail="Copper + core loss"
          />
          <MetricCard
            icon={CheckCircle2}
            label="Efficiency"
            value={state.snapshot.efficiencyPercent.toFixed(2)}
            unit="%"
            detail="Unity or selected PF"
          />
        </div>
      </div>
      <ScenarioControls />
      <div className="overview-bottom">
        <section className="panel">
          <SectionHeader
            eyebrow="Live simulation"
            title="Recent operating history"
          />
          <Suspense fallback={<div className="chart-loading">Loading chart…</div>}>
            <EfficiencyHistoryChart history={state.history} />
          </Suspense>
        </section>
        <section className="panel diagnostics-preview">
          <SectionHeader eyebrow="Diagnostics" title="Current assessment" />
          <DiagnosticList diagnostics={state.diagnostics} compact />
        </section>
      </div>
    </>
  )
}

function ExplorerView() {
  return (
    <>
      <div className="explorer-layout">
        <ScenePanel />
        <aside className="component-panel">
          <ComponentDetails />
        </aside>
      </div>
    </>
  )
}

function ComponentDetails() {
  const state = useAppStore()
  const selected = state.selectedComponent
  const info = getComponentInfo(selected)
  const description = info.description
    .replace('230', String(state.parameters.primaryVoltage))
    .replace('115', String(state.parameters.secondaryVoltage))
  return (
    <div className="component-details">
      <span className="eyebrow">{info.category}</span>
      <h2>{info.name}</h2>
      <p>{description}</p>
      <dl>
        <div>
          <dt>Material</dt>
          <dd>{info.material}</dd>
        </div>
        <div>
          <dt>Electrical function</dt>
          <dd>{info.function}</dd>
        </div>
        <div>
          <dt>Thermal relevance</dt>
          <dd>{info.thermal}</dd>
        </div>
      </dl>
      <div className="component-list">
        {[
          'core',
          'primary',
          'secondary',
          'tank',
          'oil',
          'bushings',
          'radiators',
          'base',
          'conservator',
          'earthing',
        ].map((id) => (
          <button
            key={id}
            className={selected === id ? 'active' : ''}
            onClick={() => useAppStore.getState().selectComponent(id)}
          >
            {getComponentInfo(id).name}
          </button>
        ))}
      </div>
    </div>
  )
}

function ElectricalView() {
  const state = useAppStore()
  const [error, setError] = useState('')
  const updateParameter = (
    key: keyof TransformerParameters,
    value: number,
  ) => {
    try {
      state.updateParameter(key, value)
      setError('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Invalid value')
    }
  }

  return (
    <div className="analysis-layout">
      <section className="panel analysis-main">
        <SectionHeader
          eyebrow="Electrical model"
          title="Reference transformer calculations"
          description="All values are calculated from the illustrative reference model."
        />
        <div className="formula-grid">
          <article className="formula-card">
            <span className="formula-index">01</span>
            <span className="formula-label">Turns ratio</span>
            <div className="formula-expression">
              <i>a</i><b>=</b>
              <span className="formula-fraction">
                <span>V<sub>p</sub></span>
                <span>V<sub>s</sub></span>
              </span>
            </div>
            <p>
              <strong>{state.snapshot.turnsRatio.toFixed(3)}</strong>
              <span>{state.parameters.primaryVoltage} / {state.parameters.secondaryVoltage}</span>
            </p>
          </article>
          <article className="formula-card">
            <span className="formula-index">02</span>
            <span className="formula-label">Rated primary current</span>
            <div className="formula-expression">
              <i>I<sub>p,rated</sub></i><b>=</b>
              <span className="formula-fraction">
                <span>S</span><span>V<sub>p</sub></span>
              </span>
            </div>
            <p><strong>{state.snapshot.ratedPrimaryCurrent.toFixed(4)}</strong><span>A</span></p>
          </article>
          <article className="formula-card">
            <span className="formula-index">03</span>
            <span className="formula-label">Rated secondary current</span>
            <div className="formula-expression">
              <i>I<sub>s,rated</sub></i><b>=</b>
              <span className="formula-fraction">
                <span>S</span><span>V<sub>s</sub></span>
              </span>
            </div>
            <p><strong>{state.snapshot.ratedSecondaryCurrent.toFixed(4)}</strong><span>A</span></p>
          </article>
          <article className="formula-card">
            <span className="formula-index">04</span>
            <span className="formula-label">Copper loss</span>
            <div className="formula-expression formula-wide">
              <i>P<sub>cu</sub></i><b>=</b>
              <span>I<sub>p</sub><sup>2</sup>R<sub>p</sub></span>
              <b>+</b><span>I<sub>s</sub><sup>2</sup>R<sub>s</sub></span>
            </div>
            <p><strong>{state.snapshot.copperLossW.toFixed(2)}</strong><span>W</span></p>
          </article>
          <article className="formula-card">
            <span className="formula-index">05</span>
            <span className="formula-label">Efficiency</span>
            <div className="formula-expression">
              <i>η</i><b>=</b>
              <span className="formula-fraction">
                <span>P<sub>out</sub></span>
                <span>P<sub>out</sub> + P<sub>loss</sub></span>
              </span>
            </div>
            <p><strong>{state.snapshot.efficiencyPercent.toFixed(2)}</strong><span>%</span></p>
          </article>
          <article className="formula-card">
            <span className="formula-index">06</span>
            <span className="formula-label">Output power</span>
            <div className="formula-expression formula-wide">
              <i>P<sub>out</sub></i><b>=</b>
              <span>S × load × PF</span>
            </div>
            <p><strong>{state.snapshot.outputPowerW.toFixed(2)}</strong><span>W</span></p>
          </article>
        </div>
      </section>
      <aside className="panel controls-panel">
        <SectionHeader eyebrow="Controls" title="Operating parameters" />
        {error && <div className="input-error">{error}</div>}
        <label className="range-control">
          <span>
            Load <strong>{(state.operatingPoint.loadFraction * 100).toFixed(0)}%</strong>
          </span>
          <input
            type="range"
            min="0"
            max="1.5"
            step="0.01"
            value={state.operatingPoint.loadFraction}
            onChange={(event) => state.setLoad(Number(event.target.value))}
          />
        </label>
        <label className="range-control">
          <span>
            Power factor <strong>{state.operatingPoint.powerFactor.toFixed(2)}</strong>
          </span>
          <input
            type="range"
            min="0.1"
            max="1"
            step="0.01"
            value={state.operatingPoint.powerFactor}
            onChange={(event) =>
              state.setPowerFactor(Number(event.target.value))
            }
          />
        </label>
        <ParameterControl
          label="Rated apparent power"
          unit="VA"
          value={state.parameters.ratedPowerVA}
          min={1}
          step={10}
          onChange={(value) => updateParameter('ratedPowerVA', value)}
        />
        <ParameterControl
          label="Primary voltage"
          unit="V"
          value={state.parameters.primaryVoltage}
          min={1}
          step={1}
          onChange={(value) => updateParameter('primaryVoltage', value)}
        />
        <ParameterControl
          label="Secondary voltage"
          unit="V"
          value={state.parameters.secondaryVoltage}
          min={1}
          step={1}
          onChange={(value) => updateParameter('secondaryVoltage', value)}
        />
        <ParameterControl
          label="Primary resistance"
          unit="Ω"
          value={state.parameters.primaryResistance}
          min={0}
          step={0.1}
          onChange={(value) => updateParameter('primaryResistance', value)}
        />
        <ParameterControl
          label="Secondary resistance"
          unit="Ω"
          value={state.parameters.secondaryResistance}
          min={0}
          step={0.1}
          onChange={(value) => updateParameter('secondaryResistance', value)}
        />
        <ParameterControl
          label="Core loss"
          unit="W"
          value={state.parameters.coreLossW}
          min={0}
          step={1}
          onChange={(value) => updateParameter('coreLossW', value)}
        />
      </aside>
    </div>
  )
}

function ThermalView() {
  const state = useAppStore()
  const scenario = getScenario(state.scenarioId)
  const faultStage = getFaultStage(state.windingTemperatureC)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const audioEngineRef = useRef<FaultAudioEngine | null>(null)

  useEffect(() => {
    if (!soundEnabled || !audioEngineRef.current) return
    void audioEngineRef.current.start(faultStage)
  }, [faultStage, soundEnabled])

  useEffect(
    () => () => {
      audioEngineRef.current?.dispose()
    },
    [],
  )

  const toggleFaultSound = async () => {
    if (!audioEngineRef.current) {
      audioEngineRef.current = new FaultAudioEngine()
    }
    if (soundEnabled) {
      audioEngineRef.current.setMuted(true)
      setSoundEnabled(false)
      return
    }
    await audioEngineRef.current.activate()
    audioEngineRef.current.setMuted(false)
    setSoundEnabled(true)
    await audioEngineRef.current.start(faultStage, true)
  }
  return (
    <>
      <section className="panel thermal-live-model">
        <SectionHeader
          eyebrow="Live 3D fault model"
          title="Transformer explosion view"
          description="The same temperature control drives the 3D model in real time."
        />
        <ScenePanel compact />
        <div className="thermal-fault-slider">
          <div className="fault-slider-heading">
            <span>Test winding temperature</span>
            <strong>{state.windingTemperatureC.toFixed(0)} °C</strong>
          </div>
          <label className="range-control">
            <input
              type="range"
              min="30"
              max="12000"
              step="10"
              value={state.windingTemperatureC}
              onChange={(event) =>
                state.setWindingTemperatureC(Number(event.target.value))
              }
            />
          </label>
          <button
            className="secondary-button fault-sound-button"
            onClick={toggleFaultSound}
          >
            {soundEnabled ? <VolumeX size={15} /> : <Volume2 size={15} />}
            {soundEnabled ? 'Mute fault sounds' : 'Enable fault sounds'}
          </button>
        </div>
      </section>
      <div className="analysis-layout">
      <section className="panel analysis-main">
        <SectionHeader
          eyebrow="Thermal model"
          title="Winding temperature trend"
          description="Lumped first-order model. The constants are illustrative and not manufacturer data."
        />
        <Suspense fallback={<div className="chart-loading">Loading chart…</div>}>
          <ThermalHistoryChart history={state.history} />
        </Suspense>
        <div className="thermal-summary">
          <div>
            <span>Winding temperature</span>
            <strong>{state.windingTemperatureC.toFixed(1)} °C</strong>
          </div>
          <div>
            <span>Ambient temperature</span>
            <strong>{state.ambientTemperatureC.toFixed(1)} °C</strong>
          </div>
          <div>
            <span>Cooling factor</span>
            <strong>{(state.operatingPoint.coolingFactor * 100).toFixed(0)}%</strong>
          </div>
          <div>
            <span>Heat generation</span>
            <strong>{state.snapshot.totalLossW.toFixed(1)} W</strong>
          </div>
        </div>
      </section>
      <aside className="panel controls-panel">
        <SectionHeader eyebrow="Simulation" title="Advance time" />
        <p className="muted-copy">
          Advance the deterministic model in 60-second steps. The thermal
          state is shared with the overview and diagnostics.
        </p>
        <button
          className="primary-button"
          onClick={() => state.advanceSimulation(60)}
        >
          <Activity size={16} />
          Advance 60 seconds
        </button>
        <div className="fault-test-controls">
          <div className="fault-stage-status">
            <span>Fault visualization</span>
            <strong>{FAULT_STAGE_LABELS[faultStage]}</strong>
          </div>
          <div className="fault-preset-buttons">
            <button onClick={() => state.setWindingTemperatureC(180)}>
              Thermal stress · 180 °C
            </button>
            <button onClick={() => state.setWindingTemperatureC(1500)}>
              Arc core · 1,500 °C
            </button>
            <button onClick={() => state.setWindingTemperatureC(10500)}>
              Explosion · 10,500 °C
            </button>
          </div>
          <p className="muted-copy">
            Virtual visualization only. The test temperature does not represent
            a physical transformer limit or an AI prediction.
          </p>
        </div>
        <dl className="model-constants">
          <div>
            <dt>Thermal capacity</dt>
            <dd>{scenario.thermalCapacity} J/°C</dd>
          </div>
          <div>
            <dt>Nominal cooling</dt>
            <dd>{scenario.coolingConductance} W/°C</dd>
          </div>
          <div>
            <dt>Integration</dt>
            <dd>Explicit bounded step</dd>
          </div>
        </dl>
      </aside>
      </div>
    </>
  )
}

function SimulationView() {
  const state = useAppStore()
  const [intervalMs, setIntervalMs] = useState(1000)

  useEffect(() => {
    if (!state.simulationRunning) return
    const timer = window.setInterval(() => {
      state.advanceSimulation(60 * state.simulationSpeed)
    }, intervalMs)
    return () => window.clearInterval(timer)
  }, [
    intervalMs,
    state.advanceSimulation,
    state.simulationRunning,
    state.simulationSpeed,
  ])

  const exportHistory = () => {
    const header =
      'time,load_percent,winding_c,efficiency_percent,total_loss_w,primary_voltage_v,primary_current_a,secondary_current_a,copper_loss_w,core_loss_w\n'
    const rows = state.history
      .map((point) =>
        [
          point.time,
          point.loadPercent,
          point.windingTemperatureC,
          point.efficiencyPercent,
          point.totalLossW,
          point.primaryVoltage,
          point.primaryCurrent,
          point.secondaryCurrent,
          point.copperLossW,
          point.coreLossW,
        ].join(','),
      )
      .join('\n')
    const url = URL.createObjectURL(
      new Blob([header + rows], { type: 'text/csv' }),
    )
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'transformer-simulation.csv'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  const openHealthReport = () => {
    const reportWindow = window.open(
      '',
      '_blank',
      'popup=yes,width=960,height=720',
    )
    if (!reportWindow) {
      window.alert('Allow popups to open the health analysis report.')
      return
    }

    const severity =
      state.diagnostics.some((item) => item.severity === 'critical')
        ? 'Critical attention'
        : state.diagnostics.some((item) => item.severity === 'warning')
          ? 'Conditional'
          : 'Healthy'
    const diagnosticRows = state.diagnostics
      .map(
        (item) =>
          `<li><strong>${item.title}</strong><span>${item.observed}</span><p>${item.reason}</p></li>`,
      )
      .join('')

    reportWindow.opener = null
    reportWindow.document.write(`<!doctype html>
      <html lang="en">
      <head>
        <meta charset="utf-8" />
        <title>Transformer Health Analysis Report</title>
        <style>
          :root { color-scheme: dark; }
          * { box-sizing: border-box; }
          body { margin: 0; padding: 42px; background: #080808; color: #fff;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
          main { max-width: 860px; margin: 0 auto; }
          .glass { background: rgba(255,255,255,.06); border: 1px solid rgba(255,255,255,.12);
            border-top-color: rgba(255,255,255,.25); border-radius: 22px; padding: 24px;
            backdrop-filter: blur(24px); box-shadow: 0 8px 32px rgba(0,0,0,.65); }
          .eyebrow { color: #a3a3a3; text-transform: uppercase; letter-spacing: .14em;
            font-size: 10px; font-weight: 700; }
          h1 { margin: 8px 0 6px; font-size: 36px; letter-spacing: -.04em; }
          h2 { margin: 0 0 16px; font-size: 18px; }
          p { color: #a3a3a3; line-height: 1.55; }
          .status { display: inline-flex; padding: 8px 12px; border: 1px solid rgba(255,255,255,.18);
            border-radius: 999px; background: rgba(255,255,255,.08); }
          .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin: 24px 0; }
          .metric { padding: 16px; border: 1px solid rgba(255,255,255,.12); border-radius: 14px;
            background: rgba(255,255,255,.035); }
          .metric span, .metric strong { display: block; }
          .metric span { color: #a3a3a3; font-size: 10px; text-transform: uppercase; }
          .metric strong { margin-top: 8px; font-size: 22px; font-variant-numeric: tabular-nums; }
          ul { list-style: none; padding: 0; display: grid; gap: 10px; }
          li { padding: 14px; border: 1px solid rgba(255,255,255,.12); border-radius: 14px; }
          li strong, li span { display: block; }
          li span { margin-top: 5px; color: #d4d4d4; }
          li p { margin: 8px 0 0; }
          .note { margin-top: 24px; }
          @media (max-width: 700px) { body { padding: 18px; } .grid { grid-template-columns: 1fr; } }
        </style>
      </head>
      <body>
        <main>
          <section class="glass">
            <span class="eyebrow">Predefined health analysis report</span>
            <h1>Transformer Health Analysis</h1>
            <p>Generated ${new Date().toLocaleString()} · Illustrative simulation only</p>
            <div class="status">${severity}</div>
            <div class="grid">
              <div class="metric"><span>Load</span><strong>${state.snapshot.loadPercent.toFixed(1)}%</strong></div>
              <div class="metric"><span>Winding temperature</span><strong>${state.windingTemperatureC.toFixed(1)} °C</strong></div>
              <div class="metric"><span>Efficiency</span><strong>${state.snapshot.efficiencyPercent.toFixed(2)}%</strong></div>
              <div class="metric"><span>Primary voltage</span><strong>${state.snapshot.primaryVoltage.toFixed(1)} V</strong></div>
              <div class="metric"><span>Total loss</span><strong>${state.snapshot.totalLossW.toFixed(2)} W</strong></div>
              <div class="metric"><span>Cooling factor</span><strong>${(state.operatingPoint.coolingFactor * 100).toFixed(0)}%</strong></div>
            </div>
            <h2>Diagnostic assessment</h2>
            <ul>${diagnosticRows}</ul>
            <div class="note">
              <h2>Report limitations</h2>
              <p>This report is generated from deterministic educational simulation rules. It does not represent physical transformer telemetry, manufacturer limits, predictive maintenance, or insulation-life assessment.</p>
            </div>
          </section>
        </main>
      </body>
      </html>`)
    reportWindow.document.close()
  }

  return (
    <div className="simulation-layout">
      <section className="simulation-hero panel">
        <div className="simulation-status">
          <span className={state.simulationRunning ? 'live' : ''} />
          {state.simulationRunning ? 'Simulation live' : 'Simulation paused'}
        </div>
        <div className="simulation-readout">
          <span>Winding temperature</span>
          <strong>{state.windingTemperatureC.toFixed(1)} °C</strong>
        </div>
        <div className="simulation-actions">
          <button
            className="primary-button"
            onClick={state.toggleSimulation}
          >
            {state.simulationRunning ? <Pause size={16} /> : <Play size={16} />}
            {state.simulationRunning ? 'Pause simulation' : 'Start simulation'}
          </button>
          <button className="secondary-button" onClick={state.reset}>
            <RotateCcw size={15} />
            Reset
          </button>
          <button className="secondary-button" onClick={exportHistory}>
            <SlidersHorizontal size={15} />
            Export CSV
          </button>
          <button className="secondary-button" onClick={openHealthReport}>
            <FileText size={15} />
            Health report
          </button>
        </div>
      </section>

      <div className="simulation-model">
        <ScenePanel compact />
      </div>

      <section className="panel simulation-controls">
        <SectionHeader eyebrow="Realtime controls" title="Simulation clock" />
        <label className="range-control">
          <span>
            Time scale <strong>{state.simulationSpeed.toFixed(2)}×</strong>
          </span>
          <input
            type="range"
            min="0.25"
            max="4"
            step="0.25"
            value={state.simulationSpeed}
            onChange={(event) =>
              state.setSimulationSpeed(Number(event.target.value))
            }
          />
        </label>
        <label className="range-control">
          <span>
            Refresh interval <strong>{intervalMs} ms</strong>
          </span>
          <input
            type="range"
            min="250"
            max="2000"
            step="250"
            value={intervalMs}
            onChange={(event) => setIntervalMs(Number(event.target.value))}
          />
        </label>
        <p className="muted-copy">
          Each tick advances the deterministic first-order thermal model by
          60 seconds multiplied by the selected time scale.
        </p>
      </section>

      <section className="panel simulation-chart">
        <SectionHeader
          eyebrow="Realtime graph"
          title="Winding temperature"
          description="The latest 120 simulation samples are retained."
        />
        <Suspense fallback={<div className="chart-loading">Loading graph…</div>}>
          <ThermalHistoryChart history={state.history} />
        </Suspense>
      </section>

      <section className="panel simulation-chart">
        <SectionHeader
          eyebrow="Realtime graph"
          title="Electrical performance"
          description="Efficiency and total loss evolve with the selected operating point."
        />
        <Suspense fallback={<div className="chart-loading">Loading graph…</div>}>
          <EfficiencyHistoryChart history={state.history} />
        </Suspense>
      </section>

      <section className="panel simulation-data">
        <SectionHeader eyebrow="Live telemetry" title="Current sample" />
        <div className="telemetry-grid">
          {[
            ['Load', `${state.snapshot.loadPercent.toFixed(1)} %`],
            ['Primary voltage', `${state.snapshot.primaryVoltage.toFixed(1)} V`],
            ['Primary current', `${state.snapshot.primaryCurrent.toFixed(2)} A`],
            ['Secondary current', `${state.snapshot.secondaryCurrent.toFixed(2)} A`],
            ['Copper loss', `${state.snapshot.copperLossW.toFixed(2)} W`],
            ['Core loss', `${state.snapshot.coreLossW.toFixed(2)} W`],
            ['Total loss', `${state.snapshot.totalLossW.toFixed(2)} W`],
            ['Efficiency', `${state.snapshot.efficiencyPercent.toFixed(2)} %`],
          ].map(([label, value]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

function DiagnosticsView() {
  const state = useAppStore()
  const [selectedSensor, setSelectedSensor] = useState('windingTemperature')
  const [selectedSensorComponent, setSelectedSensorComponent] = useState('pcb')
  const [sensorExploded, setSensorExploded] = useState(false)
  const [sensorLabels, setSensorLabels] = useState(true)
  const [sensorResetKey, setSensorResetKey] = useState(0)
  const sensorViewRef = useRef<HTMLDivElement>(null)
  const [sensorFullscreen, setSensorFullscreen] = useState(false)
  const [sensorFullscreenFallback, setSensorFullscreenFallback] = useState(false)
  const sensorComponentInfo = getSensorComponentInfo(selectedSensorComponent)

  useEffect(() => {
    const handleFullscreenChange = () => {
      setSensorFullscreen(
        document.fullscreenElement === sensorViewRef.current,
      )
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && sensorFullscreenFallback) {
        setSensorFullscreenFallback(false)
      }
    }
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [sensorFullscreenFallback])

  const toggleSensorFullscreen = async () => {
    const view = sensorViewRef.current
    if (!view) return
    if (sensorFullscreenFallback) {
      setSensorFullscreenFallback(false)
      return
    }
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      setSensorFullscreen(false)
      return
    }
    if (view.requestFullscreen) {
      try {
        await view.requestFullscreen()
        setSensorFullscreen(true)
        return
      } catch {
        setSensorFullscreenFallback(true)
        return
      }
    }
    setSensorFullscreenFallback(true)
  }
  const sensors = [
    {
      id: 'windingTemperature',
      label: 'Winding temperature',
      component: 'Primary winding',
      detail: 'Tracks thermal load at the most stress-sensitive active-part location.',
    },
    {
      id: 'oilTemperature',
      label: 'Oil temperature',
      component: 'Tank oil',
      detail: 'Monitors oil heat and cooling effectiveness around the enclosure.',
    },
    {
      id: 'voltage',
      label: 'Voltage',
      component: 'HV bushing',
      detail: 'Checks supply voltage against the selected operating tolerance.',
    },
    {
      id: 'current',
      label: 'Current',
      component: 'Secondary terminal',
      detail: 'Measures load current for overload and loss calculations.',
    },
    {
      id: 'vibration',
      label: 'Vibration',
      component: 'Structural base',
      detail: 'Captures mechanical movement that can indicate loosening or faults.',
    },
    {
      id: 'gas',
      label: 'Gas analysis',
      component: 'Conservator',
      detail: 'Illustrates a dissolved-gas sampling point for future health analysis.',
    },
  ]
  return (
    <>
      <div className="diagnostics-layout">
        <section className="panel">
          <SectionHeader
            eyebrow="Rule engine"
            title="Current operating assessment"
            description="These rules are deterministic educational thresholds, not AI or manufacturer limits."
          />
          <DiagnosticList diagnostics={state.diagnostics} />
        </section>
        <aside className="panel">
          <SectionHeader eyebrow="Rule set" title="Illustrative thresholds" />
          <dl className="rule-list">
            <div><dt>Overload</dt><dd>&gt;110% load</dd></div>
            <div><dt>Voltage tolerance</dt><dd>Outside ±5%</dd></div>
            <div><dt>Temperature warning</dt><dd>≥90 °C</dd></div>
            <div><dt>Temperature critical</dt><dd>≥110 °C</dd></div>
            <div><dt>Cooling degradation</dt><dd>&lt;70% effectiveness</dd></div>
          </dl>
        </aside>
      </div>

      <section className="panel sensor-map-section">
        <SectionHeader
          eyebrow="AI-assisted health workflow"
          title="Sensor placement map"
          description="Explore illustrative sensor locations and the transformer components they monitor. This map is simulated and does not represent live telemetry."
        />
        <div className="sensor-map-layout">
          <Suspense fallback={<div className="scene-loading">Loading sensor map…</div>}>
            <SensorPlacementScene
              selectedSensor={selectedSensor}
              thermalLevel={Math.max(
                0,
                Math.min(1, (state.windingTemperatureC - 30) / 80),
              )}
              primaryVoltage={state.snapshot.primaryVoltage}
              secondaryVoltage={state.snapshot.secondaryVoltage}
              onSelect={setSelectedSensor}
            />
          </Suspense>
          <div className="sensor-list" aria-label="Transformer sensors">
            {sensors.map((sensor) => (
              <button
                key={sensor.id}
                type="button"
                className={selectedSensor === sensor.id ? 'active' : ''}
                onClick={() => setSelectedSensor(sensor.id)}
              >
                <span className="sensor-status" />
                <span>
                  <strong>{sensor.label}</strong>
                  <small>{sensor.component}</small>
                  <p>{sensor.detail}</p>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="panel sensor-internals-section">
        <SectionHeader
          eyebrow="Dedicated sensor assembly"
          title="3D sensor internals"
          description="Select any internal component to inspect it. The circuit routes are illustrative and show the signal, power, processing, and wireless chain."
        />
        <div className="sensor-internals-layout">
          <div
            ref={sensorViewRef}
            className={`sensor-internals-view ${
              sensorFullscreenFallback ? 'fullscreen-fallback' : ''
            }`}
          >
            <div className="sensor-model-toolbar" aria-label="Sensor 3D controls">
              <button
                className={sensorExploded ? 'active' : ''}
                aria-pressed={sensorExploded}
                onClick={() => setSensorExploded((value) => !value)}
              >
                <Layers3 size={15} />
                Exploded
              </button>
              <button
                className={sensorLabels ? 'active' : ''}
                aria-pressed={sensorLabels}
                onClick={() => setSensorLabels((value) => !value)}
              >
                <CircleDot size={15} />
                Labels
              </button>
              <button onClick={() => setSensorResetKey((value) => value + 1)}>
                <RotateCcw size={15} />
                Reset view
              </button>
              <button
                className="sensor-fullscreen-button"
                onClick={toggleSensorFullscreen}
                aria-label={
                  sensorFullscreen || sensorFullscreenFallback
                    ? 'Exit sensor full screen'
                    : 'Enter sensor full screen'
                }
              >
                {sensorFullscreen || sensorFullscreenFallback ? (
                  <Minimize2 size={15} />
                ) : (
                  <Maximize2 size={15} />
                )}
                {sensorFullscreen || sensorFullscreenFallback ? 'Exit' : 'Full screen'}
              </button>
            </div>
            <Suspense fallback={<div className="scene-loading">Loading sensor internals…</div>}>
              <SensorModelScene
                selected={selectedSensorComponent}
                exploded={sensorExploded}
                showLabels={sensorLabels}
                resetKey={sensorResetKey}
                onSelect={setSelectedSensorComponent}
              />
            </Suspense>
          </div>
          <aside className="sensor-component-details">
            <span className="eyebrow">{sensorComponentInfo.category}</span>
            <h3>{sensorComponentInfo.name}</h3>
            <p>{sensorComponentInfo.description}</p>
            <dl>
              <div>
                <dt>Function</dt>
                <dd>{sensorComponentInfo.function}</dd>
              </div>
            </dl>
            <div className="sensor-color-legend">
              <span className="eyebrow">Accurate color code</span>
              <div><i style={{ background: '#176b4b' }} />PCB solder mask</div>
              <div><i style={{ background: '#d6a84f' }} />Copper traces / pads</div>
              <div><i style={{ background: '#20242a' }} />IC package</div>
              <div><i style={{ background: '#d7b27a' }} />Precision resistor</div>
              <div><i style={{ background: '#1c5fa8' }} />Ceramic / electrolytic capacitor</div>
              <div><i style={{ background: '#b87333' }} />Copper RF antenna</div>
              <div><i style={{ background: '#aeb7bf' }} />Silver / stainless hardware</div>
              <div><i style={{ background: '#17191b' }} />Nitrile gasket</div>
              <div><i style={{ background: '#61d58a' }} />Status LED / selected component</div>
            </div>
            <div className="sensor-component-list">
              {SENSOR_COMPONENTS.map((component) => (
                <button
                  key={component.id}
                  className={selectedSensorComponent === component.id ? 'active' : ''}
                  onClick={() => setSelectedSensorComponent(component.id)}
                >
                  {component.name}
                </button>
              ))}
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}

function ReferenceView() {
  const state = useAppStore()
  const [error, setError] = useState('')
  const updateParameter = (
    key: keyof TransformerParameters,
    value: number,
  ) => {
    try {
      state.updateParameter(key, value)
      setError('')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Invalid value')
    }
  }

  return (
    <div className="reference-layout">
      <section className="panel">
        <SectionHeader
          eyebrow="Illustrative model"
          title="Reference assumptions"
          description="These values are educational assumptions and not manufacturer specifications."
        />
        <div className="reference-table">
          {[
            ['Rated apparent power', `${state.parameters.ratedPowerVA} VA`],
            ['Primary voltage', `${state.parameters.primaryVoltage} V`],
            ['Secondary voltage', `${state.parameters.secondaryVoltage} V`],
            ['Frequency', `${state.parameters.frequencyHz} Hz`],
            ['Primary resistance', `${state.parameters.primaryResistance} Ω`],
            ['Secondary resistance', `${state.parameters.secondaryResistance} Ω`],
            ['Core loss', `${state.parameters.coreLossW} W`],
            ['Ambient temperature', `${state.parameters.ambientTemperatureC} °C`],
          ].map(([label, value]) => (
            <div key={label}>
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </div>
        {error && <div className="input-error reference-error">{error}</div>}
        <div className="reference-controls">
          <ParameterControl
            label="Rated apparent power"
            unit="VA"
            value={state.parameters.ratedPowerVA}
            min={1}
            step={10}
            onChange={(value) => updateParameter('ratedPowerVA', value)}
          />
          <ParameterControl
            label="Primary voltage"
            unit="V"
            value={state.parameters.primaryVoltage}
            min={1}
            step={1}
            onChange={(value) => updateParameter('primaryVoltage', value)}
          />
          <ParameterControl
            label="Secondary voltage"
            unit="V"
            value={state.parameters.secondaryVoltage}
            min={1}
            step={1}
            onChange={(value) => updateParameter('secondaryVoltage', value)}
          />
          <ParameterControl
            label="Frequency"
            unit="Hz"
            value={state.parameters.frequencyHz}
            min={1}
            step={1}
            onChange={(value) => updateParameter('frequencyHz', value)}
          />
          <ParameterControl
            label="Primary resistance"
            unit="Ω"
            value={state.parameters.primaryResistance}
            min={0}
            step={0.1}
            onChange={(value) => updateParameter('primaryResistance', value)}
          />
          <ParameterControl
            label="Secondary resistance"
            unit="Ω"
            value={state.parameters.secondaryResistance}
            min={0}
            step={0.1}
            onChange={(value) => updateParameter('secondaryResistance', value)}
          />
          <ParameterControl
            label="Core loss"
            unit="W"
            value={state.parameters.coreLossW}
            min={0}
            step={1}
            onChange={(value) => updateParameter('coreLossW', value)}
          />
          <ParameterControl
            label="Ambient temperature"
            unit="°C"
            value={state.parameters.ambientTemperatureC}
            min={-50}
            step={1}
            onChange={(value) =>
              updateParameter('ambientTemperatureC', value)
            }
          />
        </div>
      </section>
      <section className="panel">
        <SectionHeader eyebrow="Methodology" title="Model limitations" />
        <ul className="reference-list">
          <li>No physical transformer or sensor telemetry is connected.</li>
          <li>All telemetry is deterministic simulation.</li>
          <li>Voltage regulation is not calculated because impedance data is incomplete.</li>
          <li>The thermal model is a first-order educational lumped model.</li>
          <li>Diagnostic thresholds are illustrative and not standards.</li>
          <li>External API data is not required for core operation.</li>
        </ul>
      </section>
      <section className="panel reference-full">
        <SectionHeader eyebrow="Equations" title="Calculation chain" />
        <div className="equation-grid">
          <article className="equation-card">
            <span className="equation-index">01</span>
            <strong>Turns ratio</strong>
            <div className="equation" aria-label="a equals primary voltage over secondary voltage">
              <i>a</i><b>=</b>
              <span className="fraction">
                <span>V<sub>p</sub></span>
                <span>V<sub>s</sub></span>
              </span>
            </div>
            <p>Relates the primary and secondary voltage levels.</p>
          </article>
          <article className="equation-card">
            <span className="equation-index">02</span>
            <strong>Rated currents</strong>
            <div className="equation-stack">
              <div className="equation">
                <i>I<sub>p</sub></i><b>=</b>
                <span className="fraction">
                  <span>S</span><span>V<sub>p</sub></span>
                </span>
              </div>
              <div className="equation">
                <i>I<sub>s</sub></i><b>=</b>
                <span className="fraction">
                  <span>S</span><span>V<sub>s</sub></span>
                </span>
              </div>
            </div>
            <p>Rated current derived from apparent power and voltage.</p>
          </article>
          <article className="equation-card">
            <span className="equation-index">03</span>
            <strong>Copper loss</strong>
            <div className="equation equation-long" aria-label="Copper loss equals primary current squared times primary resistance plus secondary current squared times secondary resistance">
              <i>P<sub>cu</sub></i><b>=</b>
              <span>I<sub>p</sub><sup>2</sup>R<sub>p</sub></span>
              <b>+</b>
              <span>I<sub>s</sub><sup>2</sup>R<sub>s</sub></span>
            </div>
            <p>Resistive winding loss at the selected load.</p>
          </article>
          <article className="equation-card">
            <span className="equation-index">04</span>
            <strong>Total loss</strong>
            <div className="equation">
              <i>P<sub>loss</sub></i><b>=</b>
              <span>P<sub>cu</sub></span><b>+</b><span>P<sub>core</sub></span>
            </div>
            <p>Copper loss combined with the configured core loss.</p>
          </article>
          <article className="equation-card">
            <span className="equation-index">05</span>
            <strong>Efficiency</strong>
            <div className="equation equation-wide" aria-label="Efficiency equals output power over output power plus total loss">
              <i>η</i><b>=</b>
              <span className="fraction">
                <span>P<sub>out</sub></span>
                <span>P<sub>out</sub> + P<sub>loss</sub></span>
              </span>
            </div>
            <p>Output power divided by output plus all losses.</p>
          </article>
          <article className="equation-card">
            <span className="equation-index">06</span>
            <strong>Thermal step</strong>
            <div className="equation equation-wide" aria-label="Temperature change over time equals heat generation minus cooling conductance times temperature difference over thermal capacity">
              <span className="fraction">
                <span>dT</span><span>dt</span>
              </span>
              <b>=</b>
              <span className="fraction">
                <span>P<sub>heat</sub> − K(T − T<sub>a</sub>)</span>
                <span>C</span>
              </span>
            </div>
            <p>Bounded first-order thermal update per timestep.</p>
          </article>
        </div>
      </section>
    </div>
  )
}

function App() {
  const [view, setView] = useState<ViewName>('overview')
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = window.localStorage.getItem('twinlab-theme')
    if (saved === 'light' || saved === 'dark') return saved
    return window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark'
  })
  const state = useAppStore()
  const title = VIEW_TITLES[view]
  const activeSeverity = useMemo(
    () =>
      state.diagnostics.some((item) => item.severity === 'critical')
        ? 'critical'
        : state.diagnostics.some((item) => item.severity === 'warning')
          ? 'warning'
          : 'normal',
    [state.diagnostics],
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('twinlab-theme', theme)
  }, [theme])

  const content: Record<ViewName, ReactNode> = {
    overview: <OverviewView />,
    explorer: <ExplorerView />,
    electrical: <ElectricalView />,
    thermal: <ThermalView />,
    simulation: <SimulationView />,
    diagnostics: <DiagnosticsView />,
    reference: <ReferenceView />,
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark"><Zap size={19} /></span>
          <div>
            <strong>Transformer AI</strong>
            <small>Monitoring + Fault Prediction</small>
          </div>
        </div>
        <nav aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              className={view === item.id ? 'active' : ''}
              onClick={() => setView(item.id)}
            >
              <item.icon size={18} />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-note">
          <span>Model status</span>
          <strong>Illustrative simulation</strong>
          <small>No live sensor telemetry</small>
        </div>
      </aside>
      <main>
        <header className="topbar">
          <div>
            <span className="eyebrow">AI monitoring / 001</span>
            <h1>{title.title}</h1>
            <p>{title.subtitle}</p>
          </div>
          <div className="topbar-status">
            <span className={`status-dot ${activeSeverity}`} />
            <div>
              <strong>{activeSeverity === 'normal' ? 'Nominal' : 'Attention'}</strong>
              <small>Scenario {state.scenarioId}</small>
            </div>
            <button
              className="theme-toggle"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              onClick={() =>
                setTheme((current) => (current === 'dark' ? 'light' : 'dark'))
              }
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>
        </header>
        <motion.div
          key={view}
          className="view-content"
          initial={{ opacity: 0, y: 10, filter: 'blur(7px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
        >
          {content[view]}
        </motion.div>
        <footer className="site-credit">Built by Prithvi Veeresh</footer>
      </main>
    </div>
  )
}

export default App
