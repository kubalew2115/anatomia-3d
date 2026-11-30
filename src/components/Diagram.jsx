import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import { BufferAttribute, PlaneGeometry, Quaternion, Vector3 } from 'three'

const bone = '#ddd0b3'
const cartilage = '#54d6cf'
const muscle = '#aa4259'
const tendon = '#f2d9bb'
const actin = '#60c4e9'
const myosin = '#e38993'
const up = new Vector3(0, 1, 0)
const range = (length) => Array.from({ length }, (_, index) => index)

function Shape({ id, color, state, position, rotation, scale, geometry, alpha = 1 }) {
  const { active, completed, wrong, visible, opacity } = state
  const highlight = !id ? color : id === wrong ? '#ff536d' : completed?.has(id) ? '#53df9d' : id === active ? '#60acff' : color
  if (!visible(id)) return null
  return <mesh position={position} rotation={rotation} scale={scale} userData={{ structureId: id }}>
    {geometry}
    <meshStandardMaterial color={highlight} roughness={0.73} side={2} transparent={alpha * opacity < 1} opacity={alpha * opacity} depthWrite={alpha * opacity >= 0.98} />
  </mesh>
}

const sphere = <sphereGeometry args={[1, 32, 20]} />
const box = <boxGeometry />
const cylinder = <cylinderGeometry args={[1, 1, 1, 24]} />

function saddleSurface(sign) {
  const geometry = new PlaneGeometry(1.12, .94, 22, 18)
  const positions = geometry.attributes.position
  for (let i = 0; i < positions.count; i++) {
    const x = positions.getX(i)
    const z = positions.getY(i)
    positions.setXYZ(i, x, sign * (0.60 * x * x - 0.73 * z * z), z)
  }
  geometry.setAttribute('position', new BufferAttribute(positions.array, 3))
  geometry.computeVertexNormals()
  return geometry
}

const lowerSaddle = saddleSurface(1)
const upperSaddle = saddleSurface(1)

function Rod({ from, to, radius, ...props }) {
  const start = new Vector3(...from)
  const end = new Vector3(...to)
  const direction = end.clone().sub(start)
  const midpoint = start.addScaledVector(direction, 0.5)
  const rotation = new Quaternion().setFromUnitVectors(up, direction.clone().normalize())
  return <group position={midpoint} quaternion={rotation}>
    <Shape scale={[radius, direction.length(), radius]} geometry={cylinder} {...props} />
  </group>
}

function Joint({ group, state, animate }) {
  const moving = useRef()
  useFrame(({ clock }) => {
    const object = moving.current
    if (!object) return
    const t = animate ? clock.elapsedTime : 0
    object.rotation.set(0, 0, 0)
    object.position.x = 0
    if (group === 'Zawiasowy') object.rotation.z = Math.sin(t * 2) * 0.67
    if (group === 'Obrotowy') object.rotation.y = Math.sin(t * 2) * 0.9
    if (group === 'Kulisty') object.rotation.set(Math.sin(t * 2) * 0.45, (1 - Math.cos(t * 2)) * 0.35, Math.sin(t * 1.7) * 0.58)
    if (group === 'Elipsoidalny' || group === 'Siodełkowy') object.rotation.set(Math.sin(t * 2) * 0.35, 0, Math.sin(t * 1.2) * 0.45)
    if (group === 'Płaski') object.position.x = Math.sin(t * 2) * 0.24
  })
  const section = group === 'Przekrój stawu'
  const tight = ['Więzozrost', 'Chrząstkozrost', 'Kościozrost', 'Szew czaszki'].includes(group)
  const groupIds = { 'Więzozrost': 'syndesmosis', 'Chrząstkozrost': 'synchondrosis', 'Kościozrost': 'synostosis', 'Szew czaszki': 'suture', Zawiasowy: 'hinge', Obrotowy: 'pivot', Kulisty: 'ball', Siodełkowy: 'saddle', Elipsoidalny: 'ellipsoid', 'Płaski': 'plane' }
  const id = section ? 'joint-bone' : groupIds[group]
  const shape = (color, position, scale, geometry = sphere, extra = {}) =>
    <Shape id={id} state={state} color={color} position={position} scale={scale} geometry={geometry} {...extra} />
  if (tight) {
    const bridges = group === 'Szew czaszki' ? 13 : group === 'Więzozrost' ? 9 : 1
    const gap = group === 'Kościozrost' ? 0.1 : group === 'Więzozrost' ? 0.38 : 0.2
    const length = group === 'Więzozrost' ? 1.3 : 0.72
    return <group>
      {[-1, 1].map((side) => <group key={side}>{shape(bone, [side * (0.46 + gap / 2), 0, 0], [0.91, length * 2, 0.55], box)}</group>)}
      {range(bridges).map((index) => {
        const y = bridges === 1 ? 0 : ((index / (bridges - 1)) * 2 - 1) * length * 0.91
        return <group key={index}>{shape(group === 'Chrząstkozrost' ? cartilage : group === 'Kościozrost' ? bone : '#9575ce', [0, y, 0.025], [gap + 0.05, bridges === 1 ? length * 2 : 0.09, 0.57], box, { rotation: [0, 0, bridges > 1 ? (index % 2 ? 0.27 : -0.27) : 0] })}</group>
      })}
    </group>
  }
  if (section) return <group>
    {[-1, 1].map((side) => <group key={side}>
      {shape(bone, [0, side * 0.69, -0.03], [0.65, 0.46, 0.49])}
      {shape(bone, [0, side * 1.13, -0.03], [0.37, 0.54, 0.38], cylinder)}
      <Shape id="cartilage" state={state} color={cartilage} position={[0, side * 0.31, 0.025]} scale={[0.53, 0.13, 0.45]} geometry={sphere} />
    </group>)}
    <Shape id="cavity" state={state} color="#337ca5" position={[0, 0, 0]} scale={[0.59, 0.15, 0.43]} geometry={sphere} alpha={0.8} />
    <Shape id="capsule" state={state} color="#b4a1dd" position={[0, 0, 0]} scale={[0.75, 0.62, 0.55]} geometry={<sphereGeometry args={[1, 28, 20, 0, Math.PI]} />} alpha={0.42} />
    <Rod id="ligament" state={state} color="#e4a66a" from={[0.66, -0.64, 0.34]} to={[0.66, 0.65, 0.34]} radius={0.09} />
  </group>
  const flat = group === 'Płaski'
  const pivot = group === 'Obrotowy'
  const hinge = group === 'Zawiasowy'
  const saddle = group === 'Siodełkowy'
  if (saddle) return <group>
    {shape(bone, [0, -0.72, 0], [0.49, 0.62, 0.42])}
    {shape(cartilage, [0, -0.1, 0], [1, 1, 1], <primitive object={lowerSaddle} attach="geometry" dispose={null} />)}
    <group ref={moving}>
      {shape(cartilage, [0, .08, 0], [1, 1, 1], <primitive object={upperSaddle} attach="geometry" dispose={null} />)}
      {shape(bone, [0, .74, 0], [0.46, .63, .40])}
    </group>
  </group>
  return <group>
    {shape(bone, [0, -0.82, 0], flat ? [1.1, 0.38, 0.8] : [0.49, 0.61, 0.48], flat ? box : sphere)}
    {shape(cartilage, [0, -0.34, 0], flat ? [1.1, 0.12, 0.8] : pivot ? [1, 0.28, 1] : [0.65, 0.21, 0.48], pivot ? <torusGeometry args={[0.42, 0.1, 18, 36]} /> : flat ? box : sphere, pivot ? { rotation: [Math.PI / 2, 0, 0] } : {})}
    <group ref={moving}>
      {shape(bone, [0, 0.78, 0], flat ? [1.0, 0.44, 0.75] : [0.41, 0.62, 0.4], flat ? box : sphere)}
      {shape(cartilage, [0, 0.12, 0], pivot ? [0.24, 0.67, 0.24] : hinge ? [0.62, 0.44, 0.4] : flat ? [1, 0.12, 0.75] : [0.54, 0.48, 0.45], pivot ? cylinder : flat ? box : sphere)}
      {pivot && shape('#d9a45a', [0.22, 0.42, 0], [0.14, 0.16, 0.14])}
    </group>
  </group>
}

function Muscle({ group, state, animate }) {
  const moving = useRef()
  const left = useRef()
  const right = useRef()
  const first = useRef()
  const second = useRef()
  useFrame(({ clock }) => {
    const phase = animate ? (1 - Math.cos(clock.elapsedTime * 2)) * 0.5 : 0
    if (group === 'Sarkomer') {
      left.current.position.x = -1.38 + 0.34 * phase
      right.current.position.x = 1.38 - 0.34 * phase
    } else if (group === 'Antagoniści') {
      moving.current.rotation.z = 1.48 * phase
      first.current.scale.set(1 + 0.22 * phase, 1 - 0.29 * phase, 1 + 0.22 * phase)
      second.current.scale.set(1 - 0.10 * phase, 1 + 0.18 * phase, 1 - 0.1 * phase)
    } else if (moving.current) {
      moving.current.scale.set(1 - 0.24 * phase, 1 + 0.19 * phase, 1 + 0.19 * phase)
      left.current.position.x = 0.24 * phase
      right.current.position.x = -0.24 * phase
    }
  })
  if (group === 'Sarkomer') return <group>
    {[-1, 1].map((side, index) => <group key={side} ref={index === 0 ? left : right} position={[side * 1.38, 0, 0]}>
      <Shape id="sarcomere" color="#cdaee6" state={state} geometry={box} scale={[0.08, 1.07, 0.62]} />
      {range(6).map((n) => <Rod key={n} id="actin" state={state} color={actin} from={[0, (n % 3 - 1) * 0.36, n > 2 ? 0.23 : -0.23]} to={[-side * 1.06, (n % 3 - 1) * 0.36, n > 2 ? 0.23 : -0.23]} radius={0.035} />)}
    </group>)}
    {[-0.25, 0.25].map((y) => <group key={y}>
      <Rod id="myosin" state={state} color={myosin} from={[-0.72, y, 0]} to={[0.72, y, 0]} radius={0.07} />
      {range(10).map((i) => <Rod key={i} id="myosin" state={state} color={myosin} from={[-0.64 + i * 0.14, y, 0]} to={[-0.61 + i * 0.14, y + (i % 2 ? 0.085 : -0.085), i % 2 ? -0.13 : 0.13]} radius={0.023} />)}
    </group>)}
  </group>
  if (group === 'Antagoniści') return <group position={[0, 0.14, 0]}>
    <Rod id={null} color={bone} state={state} from={[0, -0.25, 0]} to={[0, 1.50, 0]} radius={0.16} />
    <group ref={moving} position={[0, -0.24, 0]}>
      <Rod id={null} color={bone} state={state} from={[0, 0, 0]} to={[0, -1.12, 0]} radius={0.13} />
      <Rod id={null} color={bone} state={state} from={[-0.12, -0.1, 0]} to={[-0.15, -1.12, 0]} radius={0.09} />
    </group>
    <group ref={first} position={[0.31, 0.58, 0]}>
      <Shape id="flexor" color={muscle} state={state} geometry={sphere} scale={[0.25, 0.73, 0.28]} />
    </group>
    <group ref={second} position={[-0.31, 0.55, 0]}>
      <Shape id="extensor" color="#7658b8" state={state} geometry={sphere} scale={[0.21, 0.71, 0.26]} />
    </group>
  </group>
  if (group === 'Budowa wewnętrzna') return <group>
    <Shape id="fascicle" color="#7d324b" state={state} position={[-0.71, 0, 0]} geometry={cylinder} scale={[0.58, 0.92, 0.58]} rotation={[0, 0, Math.PI / 2]} alpha={0.55} />
    {range(7).map((i) => {
      const angle = i * Math.PI / 3
      const y = i === 6 ? 0 : Math.sin(angle) * 0.35
      const z = i === 6 ? 0 : Math.cos(angle) * 0.35
      return <Rod key={i} id="fiber" color="#c5526b" state={state} from={[-1.1, y, z]} to={[i === 0 ? 0.76 : 0.19, y, z]} radius={0.13} />
    })}
    {range(6).map((i) => <Rod key={i} id="myofibril" color="#e998a1" state={state} from={[0.72, Math.sin(i) * 0.08, 0.35 + Math.cos(i) * 0.08]} to={[1.43, Math.sin(i) * 0.08, 0.35 + Math.cos(i) * 0.08]} radius={0.022} />)}
  </group>
  if (group === 'Układ włókien') return <group>
    <Shape id="fusiform" color={muscle} state={state} position={[0, 0.62, 0]} geometry={sphere} scale={[1.28, 0.3, 0.32]} />
    <Rod id="pennate" color={tendon} state={state} from={[-1.33, -0.48, 0]} to={[1.35, -0.48, 0]} radius={0.067} />
    {range(13).flatMap((n) => [-1, 1].map((side) => <Rod key={n + ':' + side} id="pennate" color={muscle} state={state} from={[-0.95 + n * 0.15, -0.48 + side * 0.31, 0]} to={[-0.72 + n * 0.15, -0.48, 0]} radius={0.05} />))}
  </group>
  return <group>
    <group ref={moving}><Shape id="belly" color={muscle} state={state} geometry={sphere} scale={[1.0, 0.46, 0.43]} /></group>
    {[-1, 1].map((side) => <group key={side} ref={side < 0 ? left : right}>
      <Rod id="tendon" color={tendon} state={state} from={[side * 0.79, 0, 0]} to={[side * 1.47, 0, 0]} radius={0.09} />
      <Shape id={side < 0 ? 'origin' : 'insertion'} color={bone} state={state} position={[side * 1.53, 0, 0]} geometry={sphere} scale={[0.17, 0.24, 0.22]} />
    </group>)}
  </group>
}

export default function Diagram({ module, group, state, animate }) {
  return module === 'polaczenia' ? <Joint group={group} state={state} animate={animate} /> : <Muscle group={group} state={state} animate={animate} />
}