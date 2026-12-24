import { OrbitControls } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { SensorModel } from './SensorModel'

interface SensorModelSceneProps {
  selected: string
  exploded: boolean
  showLabels: boolean
  resetKey: number
  onSelect: (id: string) => void
}

export function SensorModelScene({
  selected,
  exploded,
  showLabels,
  resetKey,
  onSelect,
}: SensorModelSceneProps) {
  return (
    <div className="sensor-model-scene" aria-label="Interactive 3D sensor internals">
      <Canvas
        key={resetKey}
        camera={{ position: [4.8, 3.1, 5.8], fov: 35, near: 0.1, far: 60 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        onPointerMissed={() => onSelect('pcb')}
        fallback={
          <div className="webgl-fallback" role="status">
            WebGL is unavailable. Sensor component details remain available.
          </div>
        }
      >
        <color attach="background" args={['#08090b']} />
        <fog attach="fog" args={['#08090b', 8, 17]} />
        <ambientLight intensity={1.35} />
        <directionalLight position={[4, 7, 6]} intensity={2.25} />
        <pointLight position={[-4, 2, -3]} intensity={1.1} color="#6ddcff" />
        <SensorModel
          selected={selected}
          exploded={exploded}
          showLabels={showLabels}
          onSelect={onSelect}
        />
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.06}
          minDistance={3.5}
          maxDistance={18}
          zoomSpeed={0.7}
          maxPolarAngle={Math.PI * 0.49}
          minPolarAngle={Math.PI * 0.12}
        />
      </Canvas>
    </div>
  )
}
