import { Line } from '@react-three/drei'
import { ThreeEvent, useFrame } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

interface ModelProps {
  selected: string
  exploded: boolean
  cutaway: boolean
  showLabels: boolean
  thermalLevel: number
  primaryVoltage: number
  secondaryVoltage: number
  onSelect: (id: string) => void
}

interface GroupProps {
  id: string
  selected: string
  exploded: boolean
  offset: [number, number, number]
  onSelect: (id: string) => void
  children: React.ReactNode
}

function SelectableGroup({
  id,
  selected,
  exploded,
  offset,
  onSelect,
  children,
}: GroupProps) {
  const groupRef = useRef<THREE.Group>(null)
  const innerRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (!groupRef.current || !innerRef.current) return
    const target = exploded ? offset : [0, 0, 0]
    const smoothing = 1 - Math.exp(-delta * 5.5)
    groupRef.current.position.lerp(
      new THREE.Vector3(target[0], target[1], target[2]),
      smoothing,
    )
    const scale = THREE.MathUtils.lerp(
      innerRef.current.scale.x,
      selected === id ? 1.04 : 1,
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
      <group ref={innerRef}>{children}</group>
    </group>
  )
}

function CalloutLabel({
  text,
  anchor,
  position,
}: {
  text: string
  anchor: [number, number, number]
  position: [number, number, number]
}) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 768
    canvas.height = 160
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas labels unavailable')
    context.fillStyle = 'rgba(10, 12, 15, 0.96)'
    context.roundRect(14, 14, 740, 132, 26)
    context.fill()
    context.strokeStyle = 'rgba(255, 255, 255, 0.22)'
    context.lineWidth = 4
    context.stroke()
    context.fillStyle = '#f4f6f8'
    context.font = '600 38px Arial'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText(text, 384, 80)
    const result = new THREE.CanvasTexture(canvas)
    result.colorSpace = THREE.SRGBColorSpace
    result.needsUpdate = true
    return result
  }, [text])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <group>
      <Line
        points={[anchor, position]}
        color="#ffffff"
        lineWidth={1.1}
        transparent
        opacity={0.64}
      />
      <sprite position={position} scale={[2.35, 0.49, 1]}>
        <spriteMaterial
          map={texture}
          transparent
          depthTest={false}
          depthWrite={false}
        />
      </sprite>
    </group>
  )
}

function temperatureColor(level: number): THREE.Color {
  const green = new THREE.Color('#61d58a')
  const amber = new THREE.Color('#ffb347')
  const coral = new THREE.Color('#ff7063')
  if (level < 0.45) {
    return green.lerp(amber, level / 0.45)
  }
  return amber.lerp(coral, (level - 0.45) / 0.55)
}

function temperatureColorForDegrees(temperatureC: number): THREE.Color {
  const normalized = THREE.MathUtils.clamp(
    (temperatureC - 30) / 80,
    0,
    1,
  )
  if (temperatureC < 90) {
    return temperatureColor(normalized)
  }
  const red = new THREE.Color('#ff3b30')
  const coral = new THREE.Color('#ff7063')
  const critical = THREE.MathUtils.clamp((temperatureC - 90) / 20, 0, 1)
  return coral.lerp(red, critical)
}

function Winding({
  position,
  turns,
  radius,
  layers,
  thermalLevel,
}: {
  position: [number, number, number]
  turns: number
  radius: number
  layers: number
  thermalLevel: number
}) {
  const geometries = useMemo(
    () =>
      Array.from({ length: layers }, (_, layer) => {
        const points: THREE.Vector3[] = []
        const samples = turns * 7
        const layerRadius = radius + layer * 0.055
        for (let index = 0; index <= samples; index += 1) {
          const progress = index / samples
          const angle = progress * turns * Math.PI * 2
          const y = -1.08 + progress * 2.16
          points.push(
            new THREE.Vector3(
              Math.cos(angle) * layerRadius,
              y,
              Math.sin(angle) * layerRadius,
            ),
          )
        }
        const curve = new THREE.CatmullRomCurve3(points)
        return new THREE.TubeGeometry(curve, samples, 0.028, 8, false)
      }),
    [layers, radius, turns],
  )

  useEffect(
    () => () => {
      geometries.forEach((geometry) => geometry.dispose())
    },
    [geometries],
  )

  const color = temperatureColorForDegrees(30 + thermalLevel * 80)
  const hotIntensity = THREE.MathUtils.clamp(
    (thermalLevel - 0.45) / 0.55,
    0,
    1,
  )
  const isNeon = thermalLevel >= 0.625
  const glowColor = isNeon
    ? new THREE.Color('#ff3b30')
    : temperatureColorForDegrees(30 + thermalLevel * 80)

  return (
    <group position={position}>
      <mesh>
        <cylinderGeometry args={[radius + 0.14, radius + 0.14, 2.36, 64]} />
        <meshPhysicalMaterial
          color="#263039"
          transparent
          opacity={0.28}
          roughness={0.62}
          transmission={0.08}
        />
      </mesh>
      {geometries.map((geometry, index) => (
        <mesh key={index} geometry={geometry}>
          <meshPhysicalMaterial
            color={color}
            roughness={0.22}
            metalness={0.82}
            emissive={glowColor}
            emissiveIntensity={hotIntensity * (isNeon ? 2.2 : 1.15)}
            clearcoat={0.65}
            clearcoatRoughness={0.18}
          />
        </mesh>
      ))}
      {hotIntensity > 0.08 &&
        geometries.map((geometry, index) => (
          <mesh key={`glow-${index}`} geometry={geometry} scale={1.018}>
            <meshBasicMaterial
              color={glowColor}
              transparent
              opacity={hotIntensity * (isNeon ? 0.22 : 0.12)}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
            />
          </mesh>
        ))}
      {[-1.23, 1.23].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <torusGeometry args={[radius + 0.06, 0.055, 12, 64]} />
          <meshStandardMaterial color="#aeb7bf" metalness={0.78} />
        </mesh>
      ))}
      <mesh position={[radius + 0.12, -1.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.036, 0.036, 0.42, 16]} />
        <meshStandardMaterial color="#d6dde2" metalness={0.88} />
      </mesh>
      <mesh position={[radius + 0.12, 1.02, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.036, 0.036, 0.42, 16]} />
        <meshStandardMaterial color="#d6dde2" metalness={0.88} />
      </mesh>
    </group>
  )
}

function CoreAssembly() {
  const plates = useMemo(() => Array.from({ length: 15 }, (_, index) => index), [])
  return (
    <group>
      {plates.map((plate) => {
        const z = -1.12 + plate * (2.24 / 14)
        return (
          <group key={plate} position={[0, 0.05, z]}>
            {[-1.22, 0, 1.22].map((x) => (
              <mesh key={x} position={[x, 0, 0]}>
                <boxGeometry args={[0.64, 2.52, 0.055]} />
                <meshStandardMaterial
                  color="#77818a"
                  roughness={0.42}
                  metalness={0.68}
                />
              </mesh>
            ))}
            {[-1.05, 1.05].map((y) => (
              <mesh key={y} position={[0, y, 0]}>
                <boxGeometry args={[3.08, 0.33, 0.055]} />
                <meshStandardMaterial
                  color="#87919a"
                  roughness={0.38}
                  metalness={0.66}
                />
              </mesh>
            ))}
          </group>
        )
      })}
      {[-1.22, 1.22].map((x) => (
        <mesh key={x} position={[x, 0.05, 0]}>
          <boxGeometry args={[0.08, 2.6, 2.48]} />
          <meshStandardMaterial color="#545e66" metalness={0.82} />
        </mesh>
      ))}
    </group>
  )
}

function TankHeatPropagation({ level }: { level: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Tank heat gradient unavailable')
    const gradient = context.createRadialGradient(256, 256, 8, 256, 256, 256)
    const hot = temperatureColorForDegrees(30 + level * 80)
    const warm = temperatureColorForDegrees(30 + level * 80 * 0.72)
    gradient.addColorStop(0, `#${hot.getHexString()}`)
    gradient.addColorStop(0.48, `#${warm.getHexString()}`)
    gradient.addColorStop(1, '#61d58a')
    context.fillStyle = gradient
    context.fillRect(0, 0, 512, 512)
    const result = new THREE.CanvasTexture(canvas)
    result.colorSpace = THREE.SRGBColorSpace
    result.needsUpdate = true
    return result
  }, [level])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={[0, 0.05, 1.56]} rotation={[0, 0, 0]}>
      <planeGeometry args={[4.12, 2.94]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={0.08 + level * 0.25}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

function CoreClamp({ y }: { y: number }) {
  return (
    <group position={[0, y, 0]}>
      <mesh>
        <boxGeometry args={[3.35, 0.16, 2.62]} />
        <meshStandardMaterial color="#68727b" roughness={0.34} metalness={0.82} />
      </mesh>
      {[-1.45, 1.45].map((x) =>
        [-1.12, 1.12].map((z) => (
          <mesh key={`${x}-${z}`} position={[x, 0.13, z]}>
            <cylinderGeometry args={[0.07, 0.07, 0.18, 18]} />
            <meshStandardMaterial color="#c2c9ce" metalness={0.9} />
          </mesh>
        )),
      )}
    </group>
  )
}

function RadiatorBank({ thermalLevel }: { thermalLevel: number }) {
  const finColor = temperatureColorForDegrees(30 + thermalLevel * 80)
  return (
    <group>
      {[-0.32, 0.32].map((z) => (
        <group key={z} position={[0, 0, z]}>
          {Array.from({ length: 14 }, (_, index) => (
            <group key={index} position={[2.28 + index * 0.16, 0.1, 0]}>
              <mesh rotation={[0, 0, Math.PI / 2]}>
                <boxGeometry args={[2.15, 0.045, 0.68]} />
                <meshStandardMaterial
                  color={finColor}
                  roughness={0.36}
                  metalness={0.74}
                />
              </mesh>
              <mesh position={[0, 1.11, 0]}>
                <boxGeometry args={[0.055, 0.08, 0.72]} />
                <meshStandardMaterial color="#727c85" metalness={0.82} />
              </mesh>
              <mesh position={[0, -1.11, 0]}>
                <boxGeometry args={[0.055, 0.08, 0.72]} />
                <meshStandardMaterial color="#727c85" metalness={0.82} />
              </mesh>
            </group>
          ))}
        </group>
      ))}
      {[-1.16, 1.16].map((y) => (
        <mesh key={y} position={[3.29, y, 0]}>
          <cylinderGeometry args={[0.12, 0.12, 0.58, 24]} />
          <meshStandardMaterial color="#77818a" metalness={0.82} />
        </mesh>
      ))}
    </group>
  )
}

function Bushing({ x, highVoltage }: { x: number; highVoltage: boolean }) {
  return (
    <group position={[x, 2.02, 0]}>
      <mesh>
        <cylinderGeometry args={[0.19, 0.27, 1.28, 48]} />
        <meshStandardMaterial
          color={highVoltage ? '#e1e5e8' : '#aeb8c1'}
          roughness={0.28}
          metalness={0.16}
        />
      </mesh>
      {[-0.42, -0.16, 0.1, 0.36].map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.33, 0.33, 0.07, 48]} />
          <meshStandardMaterial color="#9ca6ae" metalness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 0.76, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.22, 32]} />
        <meshStandardMaterial color="#dce2e6" metalness={0.86} />
      </mesh>
      <mesh position={[0, -0.69, 0]}>
        <cylinderGeometry args={[0.31, 0.31, 0.08, 48]} />
        <meshStandardMaterial color="#7f8992" metalness={0.76} />
      </mesh>
    </group>
  )
}

function TankAssembly({
  cutaway,
  thermalLevel,
}: {
  cutaway: boolean
  thermalLevel: number
}) {
  return (
    <group>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[4.38, 3.18, 3.05]} />
        <meshPhysicalMaterial
          color={temperatureColorForDegrees(30 + thermalLevel * 80)}
          metalness={0.76}
          roughness={0.27}
          transparent
          opacity={cutaway ? 0.12 : 0.86}
          depthWrite={!cutaway}
        />
      </mesh>
      {[-1.55, 1.55].map((x) => (
        <mesh key={x} position={[x, 1.67, 0]}>
          <boxGeometry args={[0.28, 0.24, 2.76]} />
          <meshStandardMaterial color="#7e8790" metalness={0.78} />
        </mesh>
      ))}
      {[-1.68, -0.84, 0, 0.84, 1.68].map((x) => (
        <mesh key={x} position={[x, 0.05, 1.54]}>
          <boxGeometry args={[0.035, 2.66, 0.045]} />
          <meshStandardMaterial color="#6d7780" metalness={0.72} />
        </mesh>
      ))}
      {[-1.18, 1.18].map((y) =>
        [-1.65, -0.82, 0, 0.82, 1.65].map((x) => (
          <mesh key={`${x}-${y}`} position={[x, y, 1.57]}>
            <cylinderGeometry args={[0.055, 0.055, 0.06, 16]} />
            <meshStandardMaterial color="#d2d7db" metalness={0.9} />
          </mesh>
        )),
      )}
      <TankHeatPropagation level={thermalLevel} />
    </group>
  )
}

function Conservator() {
  return (
    <group>
      <mesh position={[0, 2.75, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.44, 0.44, 2.15, 48]} />
        <meshStandardMaterial color="#9da7af" roughness={0.32} metalness={0.72} />
      </mesh>
      {[-1.05, 1.05].map((x) => (
        <mesh key={x} position={[x, 2.75, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.44, 0.07, 12, 48]} />
          <meshStandardMaterial color="#737d85" metalness={0.82} />
        </mesh>
      ))}
      <mesh position={[0, 2.28, 0]}>
        <cylinderGeometry args={[0.09, 0.09, 0.72, 24]} />
        <meshStandardMaterial color="#7f8992" metalness={0.82} />
      </mesh>
      <mesh position={[0, 3.28, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.34, 24]} />
        <meshStandardMaterial color="#8f99a2" metalness={0.78} />
      </mesh>
      <mesh position={[0.72, 2.75, 0]}>
        <cylinderGeometry args={[0.12, 0.12, 0.36, 24]} />
        <meshStandardMaterial color="#aeb7be" metalness={0.78} />
      </mesh>
    </group>
  )
}

function ThermalGradient({ level }: { level: number }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 256
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Thermal gradient unavailable')
    const gradient = context.createLinearGradient(0, 256, 256, 0)
    gradient.addColorStop(0, '#61d58a')
    gradient.addColorStop(0.5, '#ffb347')
    gradient.addColorStop(0.82, '#ff7063')
    gradient.addColorStop(1, '#ff3b30')
    context.fillStyle = gradient
    context.fillRect(0, 0, 256, 256)
    const result = new THREE.CanvasTexture(canvas)
    result.colorSpace = THREE.SRGBColorSpace
    result.needsUpdate = true
    return result
  }, [])

  useEffect(() => () => texture.dispose(), [texture])

  return (
    <mesh position={[0, 0.12, 0]}>
      <boxGeometry args={[3.56, 2.34, 2.26]} />
      <meshBasicMaterial
        map={texture}
        transparent
        opacity={0.055 + level * 0.16}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

export function TransformerModel({
  selected,
  exploded,
  cutaway,
  showLabels,
  thermalLevel,
  primaryVoltage,
  secondaryVoltage,
  onSelect,
}: ModelProps) {
  const oilColor = temperatureColorForDegrees(30 + thermalLevel * 80)
  return (
    <group rotation={[0, -0.16, 0]} scale={0.91}>
      <SelectableGroup
        id="base"
        selected={selected}
        exploded={exploded}
        offset={[0, -2.05, 0]}
        onSelect={onSelect}
      >
        <mesh position={[0, -1.58, 0]}>
          <boxGeometry args={[5.24, 0.26, 3.58]} />
          <meshStandardMaterial color="#515960" metalness={0.82} roughness={0.32} />
        </mesh>
        {[-1.92, 1.92].map((x) =>
          [-1.18, 1.18].map((z) => (
            <mesh key={`${x}-${z}`} position={[x, -1.33, z]}>
              <boxGeometry args={[0.28, 0.52, 0.28]} />
              <meshStandardMaterial color="#747d86" metalness={0.78} />
            </mesh>
          )),
        )}
        {showLabels && (
          <CalloutLabel
            text="Structural base"
            anchor={[0, -1.58, 0]}
            position={[2.65, -1.58, 0]}
          />
        )}
      </SelectableGroup>

      <SelectableGroup
        id="core"
        selected={selected}
        exploded={exploded}
        offset={[0, 0.9, 0]}
        onSelect={onSelect}
      >
        <CoreAssembly />
        <CoreClamp y={-1.22} />
        <CoreClamp y={1.22} />
        {showLabels && (
          <CalloutLabel
            text="Laminated magnetic core"
            anchor={[0, 0.05, 0]}
            position={[2.65, 0.05, 0]}
          />
        )}
      </SelectableGroup>

      <SelectableGroup
        id="primary"
        selected={selected}
        exploded={exploded}
        offset={[-1.62, 0, 0]}
        onSelect={onSelect}
      >
        <Winding
          position={[-1.22, 0.05, 0]}
          turns={24}
          radius={0.72}
          layers={3}
          thermalLevel={thermalLevel}
        />
        {showLabels && (
          <CalloutLabel
            text={`Primary winding · ${primaryVoltage} V`}
            anchor={[-1.22, 0.05, 0]}
            position={[-2.65, 0.65, 0]}
          />
        )}
      </SelectableGroup>

      <SelectableGroup
        id="secondary"
        selected={selected}
        exploded={exploded}
        offset={[1.62, 0, 0]}
        onSelect={onSelect}
      >
        <Winding
          position={[1.22, 0.05, 0]}
          turns={18}
          radius={0.72}
          layers={2}
          thermalLevel={thermalLevel}
        />
        {showLabels && (
          <CalloutLabel
            text={`Secondary winding · ${secondaryVoltage} V`}
            anchor={[1.22, 0.05, 0]}
            position={[2.65, 0.65, 0]}
          />
        )}
      </SelectableGroup>

      <SelectableGroup
        id="oil"
        selected={selected}
        exploded={exploded}
        offset={[0, 0, -1.55]}
        onSelect={onSelect}
      >
        <mesh position={[0, 0.05, 0]}>
          <boxGeometry args={[3.72, 2.82, 2.43]} />
          <meshPhysicalMaterial
            color={oilColor}
            transparent
            opacity={0.13}
            transmission={0.22}
            roughness={0.18}
          />
        </mesh>
        {showLabels && (
          <CalloutLabel
            text="Insulating oil region"
            anchor={[0, 0.05, -1.2]}
            position={[2.65, -0.55, -1.2]}
          />
        )}
      </SelectableGroup>

      <SelectableGroup
        id="tank"
        selected={selected}
        exploded={exploded}
        offset={[0, 0, 2.1]}
        onSelect={onSelect}
      >
        <TankAssembly cutaway={cutaway} thermalLevel={thermalLevel} />
        {showLabels && (
          <CalloutLabel
            text="Sealed transformer tank"
            anchor={[0, 0.05, 1.5]}
            position={[2.65, 1.15, 1.5]}
          />
        )}
      </SelectableGroup>

      <SelectableGroup
        id="radiators"
        selected={selected}
        exploded={exploded}
        offset={[2.75, 0, 0]}
        onSelect={onSelect}
      >
        <RadiatorBank thermalLevel={thermalLevel} />
        {showLabels && (
          <CalloutLabel
            text="Cooling radiator bank"
            anchor={[3.25, 0.1, 0]}
            position={[4.15, 1.15, 0]}
          />
        )}
      </SelectableGroup>

      <SelectableGroup
        id="bushings"
        selected={selected}
        exploded={exploded}
        offset={[0, 2.35, 0]}
        onSelect={onSelect}
      >
        <Bushing x={-1.22} highVoltage />
        <Bushing x={1.22} highVoltage={false} />
        {showLabels && (
          <CalloutLabel
            text="HV / LV bushings"
            anchor={[0, 2.02, 0]}
            position={[2.65, 2.7, 0]}
          />
        )}
      </SelectableGroup>

      <SelectableGroup
        id="conservator"
        selected={selected}
        exploded={exploded}
        offset={[0, 2.75, 0]}
        onSelect={onSelect}
      >
        <Conservator />
        {showLabels && (
          <CalloutLabel
            text="Conservator tank"
            anchor={[0, 2.75, 0]}
            position={[2.65, 3.35, 0]}
          />
        )}
      </SelectableGroup>

      <SelectableGroup
        id="earthing"
        selected={selected}
        exploded={exploded}
        offset={[0, -2.15, 0]}
        onSelect={onSelect}
      >
        <mesh position={[-2.16, -1.15, 1.18]}>
          <cylinderGeometry args={[0.07, 0.07, 1.15, 24]} />
          <meshStandardMaterial color="#d7dde1" metalness={0.88} />
        </mesh>
        <mesh position={[-2.16, -1.69, 1.18]}>
          <torusGeometry args={[0.33, 0.055, 10, 32]} />
          <meshStandardMaterial color="#d7dde1" metalness={0.88} />
        </mesh>
        {showLabels && (
          <CalloutLabel
            text="Earthing terminal"
            anchor={[-2.16, -1.15, 1.18]}
            position={[-3.05, -1.15, 1.18]}
          />
        )}
      </SelectableGroup>

      <ThermalGradient level={thermalLevel} />
    </group>
  )
}
