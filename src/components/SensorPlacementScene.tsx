import { Html, Line, OrbitControls } from '@react-three/drei'
import { Canvas, useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { TransformerModel } from './TransformerModel'

interface SensorPlacementSceneProps {
  selectedSensor: string
  thermalLevel: number
  primaryVoltage: number
  secondaryVoltage: number
  onSelect: (sensorId: string) => void
}

interface SensorConfig {
  label: string
  component: string
  position: [number, number, number]
  anchor: [number, number, number]
  color: string
}

const SENSOR_CONFIG: Record<string, SensorConfig> = {
  windingTemperature: {
    label: 'Winding temperature',
    component: 'Primary winding',
    position: [-1.22, 0.55, 0.82],
    anchor: [-1.22, 0.05, 0],
    color: '#ff7063',
  },
  oilTemperature: {
    label: 'Oil temperature',
    component: 'Tank oil',
    position: [1.42, 0.2, 1.62],
    anchor: [1.15, 0.05, 1.28],
    color: '#ffb347',
  },
  voltage: {
    label: 'Voltage',
    component: 'HV bushing',
    position: [0, 2.35, 0],
    anchor: [0, 1.9, 0],
    color: '#61d58a',
  },
  current: {
    label: 'Current',
    component: 'Secondary terminal',
    position: [1.35, 1.42, 0],
    anchor: [1.15, 1.18, 0],
    color: '#6ddcff',
  },
  vibration: {
    label: 'Vibration',
    component: 'Structural base',
    position: [0, -1.62, 0],
    anchor: [0, -1.58, 0],
    color: '#c58cff',
  },
  gas: {
    label: 'Gas analysis',
    component: 'Conservator',
    position: [0, 3.05, 0],
    anchor: [0, 2.75, 0],
    color: '#ffd166',
  },
}

function SensorMarker({
  id,
  selected,
  onSelect,
}: {
  id: string
  selected: boolean
  onSelect: (sensorId: string) => void
}) {
  const groupRef = useRef<THREE.Group>(null)
  const config = SENSOR_CONFIG[id]

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    const pulse = selected ? 1.18 : 1 + Math.sin(clock.elapsedTime * 2.2) * 0.06
    groupRef.current.scale.setScalar(pulse)
  })

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'default'
    }
  }, [])

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    onSelect(id)
  }

  return (
    <group
      ref={groupRef}
      position={config.position}
      onClick={handleClick}
      onPointerOver={(event) => {
        event.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default'
      }}
    >
      <Line
        points={[
          [
            config.anchor[0] - config.position[0],
            config.anchor[1] - config.position[1],
            config.anchor[2] - config.position[2],
          ],
          [0, 0, 0],
        ]}
        color={config.color}
        lineWidth={selected ? 2 : 1.2}
        transparent
        opacity={selected ? 0.95 : 0.55}
      />
      <mesh>
        <sphereGeometry args={[0.11, 24, 18]} />
        <meshBasicMaterial color={config.color} toneMapped={false} />
      </mesh>
      <mesh>
        <torusGeometry args={[0.19, 0.025, 12, 32]} />
        <meshBasicMaterial
          color={config.color}
          transparent
          opacity={selected ? 0.9 : 0.48}
          depthWrite={false}
          toneMapped={false}
        />
      </mesh>
      {selected && (
        <>
          <pointLight color={config.color} intensity={1.4} distance={2.2} />
          <Html position={[0, 0.34, 0]} center distanceFactor={8}>
            <div className="sensor-node-label">
              <strong>{config.label}</strong>
              <span>{config.component}</span>
            </div>
          </Html>
        </>
      )}
    </group>
  )
}

function SensorMarkers({
  selectedSensor,
  onSelect,
}: {
  selectedSensor: string
  onSelect: (sensorId: string) => void
}) {
  return (
    <group rotation={[0, -0.16, 0]} scale={0.91}>
      {Object.keys(SENSOR_CONFIG).map((id) => (
        <SensorMarker
          key={id}
          id={id}
          selected={selectedSensor === id}
          onSelect={onSelect}
        />
      ))}
    </group>
  )
}

export function SensorPlacementScene({
  selectedSensor,
  thermalLevel,
  primaryVoltage,
  secondaryVoltage,
  onSelect,
}: SensorPlacementSceneProps) {
  return (
    <div className="sensor-scene-shell" aria-label="Interactive 3D sensor placement map">
      <Canvas
        camera={{ position: [6.6, 4.2, 7.4], fov: 34, near: 0.1, far: 60 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
        onPointerMissed={() => onSelect('windingTemperature')}
        fallback={
          <div className="webgl-fallback" role="status">
            WebGL is unavailable. Sensor details remain available.
          </div>
        }
      >
        <color attach="background" args={['#08090b']} />
        <fog attach="fog" args={['#08090b', 8, 17]} />
        <ambientLight intensity={1.15} />
        <directionalLight position={[4, 7, 6]} intensity={2.1} />
        <TransformerModel
          selected="core"
          exploded={false}
          cutaway={false}
          showLabels={false}
          thermalLevel={thermalLevel}
          primaryVoltage={primaryVoltage}
          secondaryVoltage={secondaryVoltage}
          onSelect={() => undefined}
        />
        <SensorMarkers selectedSensor={selectedSensor} onSelect={onSelect} />
        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.06}
          minDistance={5}
          maxDistance={12}
          maxPolarAngle={Math.PI * 0.49}
          minPolarAngle={Math.PI * 0.12}
        />
      </Canvas>
    </div>
  )
}
