import { Html, Line } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

interface SensorModelProps {
  selected: string
  exploded: boolean
  showLabels: boolean
  onSelect: (id: string) => void
}

interface SensorPartProps {
  id: string
  selected: string
  exploded: boolean
  basePosition: [number, number, number]
  offset: [number, number, number]
  onSelect: (id: string) => void
  children: React.ReactNode
}

const SENSOR_BASE_POSITIONS: Record<string, [number, number, number]> = {
  enclosure: [0, 0, 0],
  gasket: [0, 0, -0.58],
  pcb: [0, 0, 0],
  'sensing-element': [-1.18, 0.48, -0.42],
  adc: [-0.52, 0.46, -0.42],
  mcu: [0.34, 0.46, -0.42],
  'power-regulator': [1.08, 0.46, -0.42],
  'terminal-block': [0, -0.68, -0.42],
  wireless: [0.88, -0.36, -0.42],
  antenna: [1.46, 0.1, -0.42],
  'status-led': [1.28, -0.66, -0.42],
  'cable-harness': [-0.92, -0.56, -0.42],
  crystal: [-0.12, 0.08, -0.42],
  capacitors: [0.72, -0.12, -0.42],
  resistors: [-0.82, -0.12, -0.42],
  'rf-shield': [0.88, 0.18, -0.42],
  connector: [0, -0.94, -0.42],
  screws: [1.5, -0.82, -0.42],
}

const SENSOR_EXPLODED_OFFSETS: Record<string, [number, number, number]> = {
  enclosure: [0, 0, 1.55],
  gasket: [0, 0, -0.58],
  pcb: [0, 0, -0.16],
  'sensing-element': [-1.18, 0.48, -0.42],
  adc: [-0.52, 0.46, -0.42],
  mcu: [0.34, 0.46, -0.42],
  'power-regulator': [1.08, 0.46, -0.42],
  'terminal-block': [0, -0.68, -0.42],
  wireless: [0.88, -0.36, -0.42],
  antenna: [1.46, 0.1, -0.42],
  'status-led': [1.28, -0.66, -0.42],
  'cable-harness': [-0.92, -0.56, -0.42],
  crystal: [-0.12, 0.08, -0.42],
  capacitors: [0.72, -0.12, -0.42],
  resistors: [-0.82, -0.12, -0.42],
  'rf-shield': [0.88, 0.18, -0.42],
  connector: [0, -0.94, -0.42],
  screws: [1.5, -0.82, -0.42],
}

function SensorPart({
  id,
  selected,
  exploded,
  basePosition,
  offset,
  onSelect,
  children,
}: SensorPartProps) {
  const groupRef = useRef<THREE.Group>(null)
  const innerRef = useRef<THREE.Group>(null)
  const isSelected = selected === id

  useFrame((_, delta) => {
    if (!groupRef.current || !innerRef.current) return
    const target = exploded
      ? [
          basePosition[0] + offset[0],
          basePosition[1] + offset[1],
          basePosition[2] + offset[2],
        ]
      : basePosition
    const smoothing = 1 - Math.exp(-delta * 5.5)
    groupRef.current.position.lerp(
      new THREE.Vector3(target[0], target[1], target[2]),
      smoothing,
    )
    const scale = THREE.MathUtils.lerp(
      innerRef.current.scale.x,
      isSelected ? 1.065 : 1,
      smoothing,
    )
    innerRef.current.scale.setScalar(scale)
  })

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation()
    onSelect(id)
  }

  return (
    <group
      ref={groupRef}
      onClick={handleClick}
      onPointerOver={(event) => {
        event.stopPropagation()
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'default'
      }}
    >
      <group ref={innerRef}>
        {children}
        {isSelected && (
          <>
            <mesh rotation={[Math.PI / 2, 0, 0]} scale={1.1}>
              <torusGeometry args={[0.58, 0.025, 12, 64]} />
              <meshBasicMaterial
                color="#61d58a"
                transparent
                opacity={0.92}
                depthWrite={false}
                toneMapped={false}
              />
            </mesh>
            <pointLight color="#61d58a" intensity={1.35} distance={2.4} />
          </>
        )}
      </group>
    </group>
  )
}

function CircuitDiagram() {
  const routes = useMemo(
    () => [
      { color: '#ff5f57', points: [[-1.35, 0.01, -0.48], [-0.78, 0.01, -0.48], [-0.78, 0.01, 0.28]] },
      { color: '#ffd166', points: [[-1.28, 0.01, 0.48], [-0.62, 0.01, 0.48], [-0.62, 0.01, 0.04]] },
      { color: '#6ddcff', points: [[-0.25, 0.01, -0.48], [-0.25, 0.01, 0.02], [0.38, 0.01, 0.02]] },
      { color: '#6ddcff', points: [[0.38, 0.01, 0.02], [0.38, 0.01, 0.48], [1.25, 0.01, 0.48]] },
      { color: '#c58cff', points: [[0.72, 0.01, -0.42], [0.72, 0.01, -0.08], [1.26, 0.01, -0.08]] },
      { color: '#aeb7bf', points: [[-1.26, 0.01, -0.08], [-0.82, 0.01, -0.08], [-0.82, 0.01, -0.58]] },
      { color: '#ffd166', points: [[-0.05, 0.01, -0.58], [0.15, 0.01, -0.58], [0.15, 0.01, 0.58]] },
    ],
    [],
  )
  return (
    <group>
      {routes.map((route, index) => (
        <Line
          key={index}
          points={route.points as [number, number, number][]}
          color={route.color}
          lineWidth={1.45}
          transparent
          opacity={0.9}
        />
      ))}
      {[
        [-1.35, -0.48, '#ff5f57'],
        [-0.78, 0.28, '#ff5f57'],
        [-1.28, 0.48, '#ffd166'],
        [-0.62, 0.04, '#ffd166'],
        [-0.25, -0.48, '#6ddcff'],
        [0.38, 0.02, '#6ddcff'],
        [1.25, 0.48, '#6ddcff'],
        [1.26, -0.08, '#c58cff'],
      ].map(([x, z, color], index) => (
        <mesh key={index} position={[x as number, 0.045, z as number]}>
          <sphereGeometry args={[0.038, 12, 8]} />
          <meshBasicMaterial color={color as string} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function PcbDetails() {
  const vias = useMemo(
    () =>
      Array.from({ length: 30 }, (_, index) => {
        const column = index % 6
        const row = Math.floor(index / 6)
        return [
          -1.24 + column * 0.49,
          -0.58 + row * 0.29,
        ] as [number, number]
      }),
    [],
  )
  return (
    <group>
      {vias.map(([x, z], index) => (
        <mesh key={index} position={[x, 0.075, z]}>
          <cylinderGeometry args={[0.032, 0.032, 0.018, 12]} />
          <meshStandardMaterial
            color={index % 3 === 0 ? '#d6a84f' : '#9ea7ad'}
            metalness={0.82}
            roughness={0.22}
          />
        </mesh>
      ))}
      {[-1.38, -0.92, -0.46, 0, 0.46, 0.92, 1.38].map((x) =>
        [-0.66, 0.66].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.08, z]}>
            <boxGeometry args={[0.12, 0.018, 0.08]} />
            <meshStandardMaterial
              color="#d6a84f"
              metalness={0.78}
              roughness={0.18}
            />
          </mesh>
        )),
      )}
      {[-1.2, -0.8, -0.4, 0.4, 0.8, 1.2].map((x) => (
        <mesh key={x} position={[x, 0.08, 0.2]}>
          <boxGeometry args={[0.075, 0.018, 0.11]} />
          <meshStandardMaterial color="#20242a" roughness={0.44} />
        </mesh>
      ))}
    </group>
  )
}

function WiringNetwork({ exploded }: { exploded: boolean }) {
  const paths = useMemo(
    () => [
      { color: '#ff5f57', points: [[0, -0.68, -0.34], [0.55, -0.42, -0.34], [1.08, 0.46, -0.34]] },
      { color: '#ff5f57', points: [[1.08, 0.46, -0.34], [0.72, 0.56, -0.34], [0.34, 0.46, -0.34]] },
      { color: '#ffd166', points: [[-1.18, 0.48, -0.34], [-0.86, 0.52, -0.34], [-0.52, 0.46, -0.34]] },
      { color: '#6ddcff', points: [[-0.52, 0.46, -0.34], [-0.12, 0.58, -0.34], [0.34, 0.46, -0.34]] },
      { color: '#6ddcff', points: [[0.34, 0.46, -0.34], [0.62, 0.12, -0.34], [0.88, -0.36, -0.34]] },
      { color: '#c58cff', points: [[0.88, -0.36, -0.34], [1.18, -0.12, -0.34], [1.46, 0.1, -0.34]] },
      { color: '#61d58a', points: [[0.34, 0.46, -0.34], [0.78, 0.02, -0.34], [1.28, -0.66, -0.34]] },
      { color: '#aeb7bf', points: [[-0.12, 0.08, -0.34], [0.1, 0.24, -0.34], [0.34, 0.46, -0.34]] },
      { color: '#d6a84f', points: [[0.72, -0.12, -0.34], [0.64, 0.18, -0.34], [1.08, 0.46, -0.34]] },
      { color: '#d7b27a', points: [[-0.82, -0.12, -0.34], [-0.68, 0.18, -0.34], [-0.52, 0.46, -0.34]] },
      { color: '#c58cff', points: [[0.88, -0.36, -0.34], [0.88, -0.05, -0.34], [0.88, 0.18, -0.34]] },
      { color: '#b87333', points: [[0.88, 0.18, -0.34], [1.2, 0.16, -0.34], [1.46, 0.1, -0.34]] },
      { color: '#ff5f57', points: [[0, -0.94, -0.34], [-0.15, -0.82, -0.34], [0, -0.68, -0.34]] },
      { color: '#1f2428', points: [[-0.92, -0.56, -0.34], [-0.55, -0.72, -0.34], [0, -0.68, -0.34]] },
    ],
    [],
  )
  const renderPaths = useMemo(() => {
    const explodePoint = (point: number[]) => {
      if (!exploded) return point
      const match = Object.entries(SENSOR_BASE_POSITIONS).find(
        ([, position]) =>
          Math.hypot(
            point[0] - position[0],
            point[1] - position[1],
            point[2] - position[2],
          ) < 0.24,
      )
      if (!match) return point
      const offset = SENSOR_EXPLODED_OFFSETS[match[0]]
      return [
        point[0] + offset[0],
        point[1] + offset[1],
        point[2] + offset[2],
      ]
    }
    return paths.map((path) => ({
      ...path,
      points: path.points.map(explodePoint),
    }))
  }, [exploded, paths])

  return (
    <group>
      {renderPaths.map((path, index) => (
        <Line
          key={index}
          points={path.points as [number, number, number][]}
          color={path.color}
          lineWidth={index === 13 ? 2.4 : 1.75}
          transparent
          opacity={0.92}
        />
      ))}
      {renderPaths.map((path, index) => {
        const endpoint = path.points[path.points.length - 1]
        return (
          <mesh key={`node-${index}`} position={endpoint as [number, number, number]}>
            <sphereGeometry args={[0.045, 12, 8]} />
            <meshBasicMaterial color={path.color} toneMapped={false} />
          </mesh>
        )
      })}
    </group>
  )
}

function ComponentLabel({
  text,
  anchor,
  position,
}: {
  text: string
  anchor: [number, number, number]
  position: [number, number, number]
}) {
  const direction = useMemo(
    () =>
      new THREE.Vector3(...position)
        .sub(new THREE.Vector3(...anchor))
        .normalize(),
    [anchor, position],
  )
  const quaternion = useMemo(
    () =>
      new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction,
      ),
    [direction],
  )
  return (
    <group>
      <Line
        points={[anchor, position]}
        color="#61d58a"
        lineWidth={1.35}
        transparent
        opacity={0.9}
      />
      <Html position={position} center distanceFactor={7}>
        <div className="sensor-component-label">
          <span />
          {text}
        </div>
      </Html>
      <mesh position={position} quaternion={quaternion}>
        <coneGeometry args={[0.075, 0.18, 12]} />
        <meshBasicMaterial color="#61d58a" toneMapped={false} />
      </mesh>
    </group>
  )
}

function Component({
  id,
  selected,
  exploded,
  offset,
  onSelect,
  children,
}: Omit<SensorPartProps, 'children' | 'basePosition'> & {
  children: React.ReactNode
}) {
  return (
    <SensorPart
      id={id}
      selected={selected}
      exploded={exploded}
      basePosition={SENSOR_BASE_POSITIONS[id]}
      offset={offset}
      onSelect={onSelect}
    >
      {children}
    </SensorPart>
  )
}

function SmdChip({
  position,
  color,
}: {
  position: [number, number, number]
  color: string
}) {
  return (
    <mesh position={position}>
      <boxGeometry args={[0.18, 0.11, 0.08]} />
      <meshStandardMaterial color={color} roughness={0.42} metalness={0.28} />
    </mesh>
  )
}

function Capacitor({
  position,
}: {
  position: [number, number, number]
}) {
  return (
    <mesh position={position}>
      <cylinderGeometry args={[0.08, 0.08, 0.16, 20]} />
      <meshStandardMaterial color="#1c5fa8" roughness={0.38} />
    </mesh>
  )
}

export function SensorModel({
  selected,
  exploded,
  showLabels,
  onSelect,
}: SensorModelProps) {
  const label = (
    id: string,
    text: string,
    anchor: [number, number, number],
    position: [number, number, number],
  ) =>
    showLabels && (selected === id || exploded) ? (
      <ComponentLabel key={id} text={text} anchor={anchor} position={position} />
    ) : null

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'default'
    }
  }, [])

  return (
    <group rotation={[0, -0.16, 0]} scale={1.85}>
      <Component id="enclosure" selected={selected} exploded={exploded} offset={[0, 0, 1.55]} onSelect={onSelect}>
        <mesh>
          <boxGeometry args={[3.55, 2.38, 0.48]} />
          <meshPhysicalMaterial color="#62717b" transparent opacity={0.22} roughness={0.24} metalness={0.78} transmission={0.08} depthWrite={false} />
        </mesh>
        {[-1.48, 1.48].map((x) => [-0.88, 0.88].map((y) => (
          <mesh key={`${x}-${y}`} position={[x, y, 0.26]}>
            <cylinderGeometry args={[0.085, 0.085, 0.08, 20]} />
            <meshStandardMaterial color="#aeb7bf" metalness={0.88} roughness={0.22} />
          </mesh>
        )))}
        {label('enclosure', 'IP67 sealed enclosure', [0, 0, 0], [-1.55, 0.85, 0])}
      </Component>
      <WiringNetwork exploded={exploded} />

      <Component id="gasket" selected={selected} exploded={exploded} offset={[0, 0, -0.58]} onSelect={onSelect}>
        <mesh>
          <torusGeometry args={[1.54, 0.075, 14, 72]} />
          <meshStandardMaterial color="#17191b" roughness={0.86} />
        </mesh>
        {label('gasket', 'Nitrile environmental gasket', [1.54, 0, 0], [1.55, 0.75, 0])}
      </Component>

      <Component id="pcb" selected={selected} exploded={exploded} offset={[0, 0, -0.16]} onSelect={onSelect}>
        <mesh>
          <boxGeometry args={[3.08, 1.82, 0.13]} />
          <meshStandardMaterial color="#176b4b" roughness={0.48} metalness={0.08} />
        </mesh>
        <CircuitDiagram />
        <PcbDetails />
        {[-1.32, -0.92, -0.52, 0.52, 0.92, 1.32].map((x) => (
          <mesh key={x} position={[x, -0.72, 0.09]}>
            <boxGeometry args={[0.22, 0.06, 0.035]} />
            <meshStandardMaterial color="#d6a84f" metalness={0.72} roughness={0.25} />
          </mesh>
        ))}
        {label('pcb', 'Four-layer FR-4 PCB', [0, -0.9, 0], [-1.55, -0.75, 0])}
      </Component>

      <Component id="sensing-element" selected={selected} exploded={exploded} offset={[-1.18, 0.48, -0.42]} onSelect={onSelect}>
        <mesh>
          <boxGeometry args={[0.48, 0.38, 0.21]} />
          <meshStandardMaterial color="#dce3e7" metalness={0.66} roughness={0.22} />
        </mesh>
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[0.28, 0.05, 0.13]} />
          <meshStandardMaterial color="#b78a4a" metalness={0.55} />
        </mesh>
        {label('sensing-element', 'Calibrated sensing element', [-1.18, 0.48, 0], [-1.55, 0.35, 0])}
      </Component>

      <Component id="adc" selected={selected} exploded={exploded} offset={[-0.52, 0.46, -0.42]} onSelect={onSelect}>
        <mesh>
          <boxGeometry args={[0.42, 0.31, 0.18]} />
          <meshStandardMaterial color="#292d32" metalness={0.46} />
        </mesh>
        {[-0.16, 0.16].map((x) => [-0.11, 0.11].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0, z]}>
            <boxGeometry args={[0.035, 0.18, 0.035]} />
            <meshStandardMaterial color="#d7dde1" metalness={0.84} />
          </mesh>
        )))}
        {label('adc', '24-bit low-noise ADC', [-0.52, 0.46, 0], [-1.55, 0.6, 0])}
      </Component>

      <Component id="mcu" selected={selected} exploded={exploded} offset={[0.34, 0.46, -0.42]} onSelect={onSelect}>
        <mesh>
          <boxGeometry args={[0.62, 0.46, 0.19]} />
          <meshStandardMaterial color="#20242a" metalness={0.35} />
        </mesh>
        {[-0.25, 0.25].map((x) => [-0.17, 0.17].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0, z]}>
            <boxGeometry args={[0.038, 0.24, 0.038]} />
            <meshStandardMaterial color="#d7dde1" metalness={0.82} />
          </mesh>
        )))}
        {label('mcu', 'Diagnostic microcontroller', [0.34, 0.46, 0], [1.55, 0.35, 0])}
      </Component>

      <Component id="power-regulator" selected={selected} exploded={exploded} offset={[1.08, 0.46, -0.42]} onSelect={onSelect}>
        <mesh>
          <boxGeometry args={[0.46, 0.38, 0.19]} />
          <meshStandardMaterial color="#4a535a" metalness={0.56} />
        </mesh>
        <mesh position={[0.34, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 0.18, 20]} />
          <meshStandardMaterial color="#1c5fa8" />
        </mesh>
        {label('power-regulator', 'Buck power regulator', [1.08, 0.46, 0], [1.55, 0.6, 0])}
      </Component>

      <Component id="terminal-block" selected={selected} exploded={exploded} offset={[0, -0.68, -0.42]} onSelect={onSelect}>
        <mesh>
          <boxGeometry args={[1.28, 0.38, 0.25]} />
          <meshStandardMaterial color="#d7a23d" roughness={0.38} />
        </mesh>
        {[-0.42, 0, 0.42].map((x) => (
          <mesh key={x} position={[x, 0.18, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.12, 16]} />
            <meshStandardMaterial color="#aeb7bf" metalness={0.86} />
          </mesh>
        ))}
        {label('terminal-block', 'Field terminal block', [0, -0.68, 0], [-1.55, -0.32, 0])}
      </Component>

      <Component id="wireless" selected={selected} exploded={exploded} offset={[0.88, -0.36, -0.42]} onSelect={onSelect}>
        <mesh>
          <boxGeometry args={[0.62, 0.42, 0.19]} />
          <meshStandardMaterial color="#3b4652" metalness={0.42} />
        </mesh>
        {label('wireless', 'ISM-band wireless module', [0.88, -0.36, 0], [1.55, -0.32, 0])}
      </Component>

      <Component id="antenna" selected={selected} exploded={exploded} offset={[1.46, 0.1, -0.42]} onSelect={onSelect}>
        <mesh>
          <cylinderGeometry args={[0.07, 0.07, 0.68, 18]} />
          <meshStandardMaterial color="#b87333" metalness={0.82} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.36, 0]}>
          <sphereGeometry args={[0.11, 18, 14]} />
          <meshStandardMaterial color="#d9e1e6" metalness={0.82} />
        </mesh>
        {label('antenna', 'Copper RF antenna', [1.46, 0.1, 0], [1.55, 0.08, 0])}
      </Component>

      <Component id="status-led" selected={selected} exploded={exploded} offset={[1.28, -0.66, -0.42]} onSelect={onSelect}>
        <mesh>
          <sphereGeometry args={[0.13, 24, 18]} />
          <meshBasicMaterial color="#61d58a" toneMapped={false} />
        </mesh>
        <pointLight color="#61d58a" intensity={0.85} distance={1.4} />
        {label('status-led', 'Green status LED', [1.28, -0.66, 0], [1.55, -0.55, 0])}
      </Component>

      <Component id="cable-harness" selected={selected} exploded={exploded} offset={[-0.92, -0.56, -0.42]} onSelect={onSelect}>
        <Line points={[[-1.38, -0.58, 0], [-1.02, -0.76, 0], [-0.52, -0.65, 0], [0.02, -0.84, 0]]} color="#ff5f57" lineWidth={2.1} />
        <Line points={[[-1.38, -0.62, 0.02], [-1.02, -0.8, 0.02], [-0.52, -0.69, 0.02], [0.02, -0.88, 0.02]]} color="#1f2428" lineWidth={2.1} />
        {label('cable-harness', 'Red/black cable harness', [-0.92, -0.56, 0], [-1.55, -0.5, 0])}
      </Component>

      <Component id="crystal" selected={selected} exploded={exploded} offset={[-0.12, 0.08, -0.42]} onSelect={onSelect}>
        <mesh>
          <boxGeometry args={[0.32, 0.22, 0.12]} />
          <meshStandardMaterial color="#c8d0d5" metalness={0.78} roughness={0.18} />
        </mesh>
        {label('crystal', 'Clock crystal', [-0.12, 0.08, 0], [1.55, -0.05, 0])}
      </Component>

      <Component id="capacitors" selected={selected} exploded={exploded} offset={[0.72, -0.12, -0.42]} onSelect={onSelect}>
        {[-0.16, 0.16].map((x) => (
          <Capacitor key={x} position={[x, 0, 0]} />
        ))}
        {label('capacitors', 'Decoupling capacitors', [0.72, -0.12, 0], [1.55, -0.75, 0])}
      </Component>

      <Component id="resistors" selected={selected} exploded={exploded} offset={[-0.82, -0.12, -0.42]} onSelect={onSelect}>
        {[-0.18, 0, 0.18].map((x) => (
          <SmdChip key={x} position={[x, 0, 0]} color="#d7b27a" />
        ))}
        {label('resistors', 'Precision resistor array', [-0.82, -0.12, 0], [-1.55, -0.1, 0])}
      </Component>

      <Component id="rf-shield" selected={selected} exploded={exploded} offset={[0.88, 0.18, -0.42]} onSelect={onSelect}>
        <mesh>
          <boxGeometry args={[0.82, 0.62, 0.16]} />
          <meshStandardMaterial color="#aeb7bf" metalness={0.82} roughness={0.25} />
        </mesh>
        {label('rf-shield', 'RF EMI shield', [0.88, 0.18, 0], [1.55, 0.8, 0])}
      </Component>

      <Component id="connector" selected={selected} exploded={exploded} offset={[0, -0.94, -0.42]} onSelect={onSelect}>
        <mesh>
          <boxGeometry args={[0.72, 0.24, 0.22]} />
          <meshStandardMaterial color="#e1e6e9" roughness={0.32} />
        </mesh>
        {label('connector', 'Signal connector', [0, -0.94, 0], [-1.55, -0.85, 0])}
      </Component>

      <Component id="screws" selected={selected} exploded={exploded} offset={[1.5, -0.82, -0.42]} onSelect={onSelect}>
        {[-0.14, 0.14].map((x) => (
          <mesh key={x} position={[x, 0, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.16, 20]} />
            <meshStandardMaterial color="#aeb7bf" metalness={0.88} roughness={0.2} />
          </mesh>
        ))}
        {label('screws', 'Stainless enclosure screws', [1.5, -0.82, 0], [1.55, -0.85, 0])}
      </Component>
    </group>
  )
}
