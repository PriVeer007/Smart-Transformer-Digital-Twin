# AI-Based Smart Transformer Monitoring and Fault Prediction

A production-oriented educational web application for AI-assisted transformer
health monitoring and fault prediction. It combines a component-based Three.js
transformer model, a detailed sensor internals model, deterministic electrical
calculations, a first-order thermal model, scenario controls, explainable
rule-based diagnostics, and responsive analysis views.

## Sensor engineering view

The Diagnostics view includes a dedicated, interactive 3D sensor assembly
designed to show how an AI-assisted transformer health sensor is structured.

- Select any sensor component to inspect it.
- Use the exploded view to separate the enclosure, gasket, PCB, electronics,
  antenna, terminal block, cable harness, and mechanical hardware.
- Explore color-coded circuit routes for power, analog, digital, RF, ground,
  and status signals.
- Inspect a detailed PCB with vias, solder pads, test points, resistors,
  capacitors, crystal, ADC, microcontroller, regulator, wireless module, and
  EMI shield.
- Use labels, orbit controls, reset view, and fullscreen mode.
- The model is illustrative and does not represent a specific commercial
  sensor or live telemetry device.

## Live thermal fault model

The Thermal view contains the same live 3D transformer model used by the 3D
Explorer. Temperature presets drive thermal stress, arc-core, and catastrophic
fault visualization in real time.

- 150–220°C: thermal stress and fire particles.
- 1,200–10,000°C: severe arc-core effects and sparks.
- Above 10,000°C: catastrophic explosion with fire, smoke, sparks, debris,
  gravity, ground collision, bounce, friction, and rolling motion.
- Fault sounds are synthesized in the browser:
  - Thermal stress: metal-heating rumble and hiss
  - Arc core: unstable arc tone and sparkling crackles
  - Explosion: low-frequency boom, impact noise, and fire rumble
- Sound is disabled until the user clicks **Enable fault sounds** because
  browser audio policies require a user gesture.
- The explosion uses component-specific velocities and angular momentum for
  an Euphoria-like, game-style rigid-body presentation.

## Important scope

- This project is software-only and uses illustrative AI-assisted workflows.
- No physical transformer, sensor hardware, or live telemetry is connected.
- The application does not perform real AI inference or fault prediction.
- The "fault prediction" capability is represented by explainable, deterministic
  rule-based diagnostics for educational demonstration.
- All readings are deterministic simulation values.
- The 1,000 VA reference model is an illustrative educational assumption, not
  manufacturer data.
- Diagnostic thresholds are illustrative and are not engineering standards.
- The thermal model is a first-order educational model, not a manufacturer
  thermal or insulation-life model.

## Development

Requirements: Node.js 20 or newer and npm.

```powershell
npm install
npm run dev
```

The development server runs at `http://localhost:5173`.

## Quality commands

```powershell
npm run typecheck
npm run lint
npm test
npm run test:e2e
npm run build
npm run preview
```

Playwright requires Chromium:

```powershell
npx playwright install chromium
```

## Architecture

- `src/core`: pure engineering, thermal, scenario, and diagnostic logic.
- `src/store.ts`: one coherent Zustand application state.
- `src/components/TransformerModel.tsx`: component-based Three.js model.
- `src/components/TransformerScene.tsx`: WebGL scene, controls, and fallback.
- `src/components/SensorModel.tsx`: detailed selectable sensor internals,
  circuit routes, wiring paths, exploded positions, and neon highlighting.
- `src/components/SensorModelScene.tsx`: sensor WebGL scene and camera controls.
- `src/components/SensorPlacementScene.tsx`: 3D transformer sensor-placement
  map.
- `src/components/sensorComponentData.ts`: sensor component descriptions.
- `src/components/Charts.tsx`: lazy-loaded time-series visualizations.
- `src/App.tsx`: responsive application views and interaction orchestration.
- `src/styles.css`: design tokens and responsive presentation.
- `e2e`: Playwright browser tests.

The 3D and chart paths are lazy-loaded. The core dashboard remains usable
offline and does not require credentials or external APIs.

## Engineering model

The reference model uses:

- Rated apparent power: 1,000 VA
- Primary voltage: 230 V
- Secondary voltage: 115 V
- Frequency: 50 Hz
- Primary resistance: 2 Ω
- Secondary resistance: 0.5 Ω
- Core loss: 25 W
- Ambient temperature: 30 °C

The application calculates turns ratio, rated currents, copper loss, core loss,
total loss, output power, and efficiency. Voltage regulation is intentionally
omitted because the required impedance data is not available.

###Built by Prithvi Veeresh###
