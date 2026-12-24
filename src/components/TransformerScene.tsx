import { Canvas } from '@react-three/fiber'
import {
  ContactShadows,
  Environment,
  Grid,
  Lightformer,
  OrbitControls,
} from '@react-three/drei'
import {
  Component,
  Suspense,
  useEffect,
  useRef,
  type ElementRef,
  type ErrorInfo,
  type ReactNode,
} from 'react'
import { TransformerModel } from './TransformerModel'
import type { FaultStage } from '../core/fault'

interface SceneProps {
  selected: string
  exploded: boolean
  cutaway: boolean
  showLabels: boolean
  thermalLevel: number
  faultStage: FaultStage
  primaryVoltage: number
  secondaryVoltage: number
  resetKey: number
  onSelect: (id: string) => void
}

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('3D scene unavailable', error, info)
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="webgl-fallback" role="status">
          <strong>3D view unavailable</strong>
          <span>
            Your browser could not initialize WebGL. Calculations and
            diagnostics remain available.
          </span>
        </div>
      )
    }
    return this.props.children
  }
}

const componentTargets: Record<string, [number, number, number]> = {
  core: [0, 0.05, 0],
  primary: [-1.15, 0.05, 0],
  secondary: [1.15, 0.05, 0],
  tank: [0, 0.05, 0],
  oil: [0, 0.05, 0],
  bushings: [0, 1.9, 0],
  radiators: [2.15, 0.15, 0],
  base: [0, -1.55, 0],
  conservator: [0, 2.75, 0],
  earthing: [-2.16, -1.15, 1.18],
}

function SceneContent({
  selected,
  exploded,
  cutaway,
  showLabels,
  thermalLevel,
  faultStage,
  primaryVoltage,
  secondaryVoltage,
  onSelect,
}: Omit<SceneProps, 'resetKey'>) {
  const controlsRef = useRef<ElementRef<typeof OrbitControls>>(null)

  useEffect(() => {
    const target = componentTargets[selected] ?? componentTargets.core
    controlsRef.current?.target.set(...target)
    controlsRef.current?.update()
  }, [selected])

  return (
    <>
      <color attach="background" args={['#08090b']} />
      <fog attach="fog" args={['#08090b', 8, 17]} />
      <ambientLight intensity={1.25} />
      <directionalLight position={[4, 7, 6]} intensity={2.2} />
      <pointLight position={[-5, 2, -4]} intensity={1.1} color="#6ddcff" />
      <Environment resolution={128}>
        <Lightformer
          position={[3, 5, 4]}
          scale={[8, 8, 1]}
          intensity={2}
          color="#ffffff"
        />
        <Lightformer
          position={[-5, 2, -3]}
          scale={[5, 5, 1]}
          intensity={1.2}
          color="#ffffff"
        />
      </Environment>
      <Suspense fallback={null}>
        <TransformerModel
          selected={selected}
          exploded={exploded}
          cutaway={cutaway}
          showLabels={showLabels}
          thermalLevel={thermalLevel}
          faultStage={faultStage}
          primaryVoltage={primaryVoltage}
          secondaryVoltage={secondaryVoltage}
          onSelect={onSelect}
        />
      </Suspense>
      <Grid
        position={[0, -1.68, 0]}
        args={[14, 14]}
        cellSize={0.5}
        cellThickness={0.35}
        sectionSize={2}
        sectionThickness={0.7}
        fadeDistance={12}
        fadeStrength={1}
        infiniteGrid
        cellColor="#29313a"
        sectionColor="#4a5661"
      />
      <ContactShadows
        position={[0, -1.66, 0]}
        opacity={0.42}
        scale={10}
        blur={2.2}
        far={4}
      />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.06}
        minDistance={5}
        maxDistance={12}
        maxPolarAngle={Math.PI * 0.49}
        minPolarAngle={Math.PI * 0.12}
        autoRotate={false}
      />
    </>
  )
}

export function TransformerScene(props: SceneProps) {
  return (
    <SceneErrorBoundary>
      <div className="scene-shell" aria-label="Interactive 3D transformer model">
        <Canvas
          key={props.resetKey}
          camera={{ position: [6.4, 4.1, 7.2], fov: 34, near: 0.1, far: 60 }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
          onPointerMissed={() => props.onSelect('core')}
          fallback={
            <div className="webgl-fallback" role="status">
              WebGL is unavailable. The engineering analysis remains available.
            </div>
          }
        >
          <SceneContent {...props} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  )
}
