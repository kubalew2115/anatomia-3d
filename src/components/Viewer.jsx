import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import { Component, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Box3, Group, Raycaster, Vector2, Vector3 } from 'three'
import { ChevronDown, Crosshair, Expand, Focus, Layers3, LoaderCircle, Maximize, Minus, Move, Plus, RotateCcw, ScanLine } from 'lucide-react'
import Diagram from './Diagram.jsx'

function Loader() {
  return <div className="viewer-message"><LoaderCircle className="spin" size={26} /><span>Wczytywanie modelu…</span></div>
}

class ViewerBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) return <div className="viewer-message">Model 3D jest niedostępny. Sprawdź WebGL i odśwież stronę.</div>
    return this.props.children
  }
}

const axes = {
  Domyślny: [0.52, 0.16, 1], Przód: [0, 0, 1], Tył: [0, 0, -1],
  'Prawy bok': [-1, 0, 0], 'Lewy bok': [1, 0, 0], Góra: [0, 1, 0.0001], Dół: [0, -1, 0.0001],
}
const raycaster = new Raycaster()
const coordinate = new Vector2()
const normalSize = 2.55
const initialBounds = () => new Box3(new Vector3(-1.58, -1.35, -0.6), new Vector3(1.58, 1.35, 0.6))

function updateModel(meshes, showNode, state) {
  for (const mesh of meshes) {
    const { structureId, color: materialColor, alpha, context } = mesh.userData
    mesh.visible = showNode(mesh.userData)
    const color = structureId === state.wrong ? '#ff536d' : state.completed?.has(structureId) ? '#53df9d' : structureId === state.active ? '#60acff' : null
    const mat = mesh.material
    const painted = color === null && Boolean(mesh.geometry.attributes.color)
    if (mat.vertexColors !== painted) {
      mat.vertexColors = painted
      mat.needsUpdate = true
    }
    mat.color.set(color ?? (painted ? '#ffffff' : materialColor ?? (context === 'skin' ? '#e6b4a9' : '#d8cab3')))
    mat.emissive.set(color ?? '#000000')
    mat.emissiveIntensity = color ? 0.17 : 0
    mat.opacity = state.opacity * (alpha ?? 1)
    const transparent = mat.opacity < 0.98
    if (mat.transparent !== transparent) {
      mat.transparent = transparent
      mat.needsUpdate = true
    }
    mat.depthWrite = !transparent
    // Tiny attachment patches lie flush with the bone, beneath the tendon.
    if (structureId === 'origin' || structureId === 'insertion') {
      mesh.renderOrder = 2
      mat.depthTest = false
    }
  }
}

const forearmAxis = new Vector3(-.005, .223, -.045).normalize()

function positionStudy(pivot, muscles, motion, time) {
  const phase = (1 - Math.cos(time * 1.65)) / 2
  const swing = Math.sin(time * 1.65)
  switch (motion) {
    case 'hinge': pivot.rotation.x = -1.12 * phase; break
    case 'pivot': pivot.quaternion.setFromAxisAngle(forearmAxis, -1.42 * phase); break
    case 'ball': pivot.rotation.set(-.42 * swing, -.27 * swing, .64 * phase); break
    case 'saddle': pivot.rotation.set(-.27 * swing, -.22 * phase, .32 * phase); break
    case 'ellipsoid': pivot.rotation.set(.36 * swing, 0, .22 * Math.sin(time * 1.1)); break
    case 'plane': pivot.position.y = .95 * swing; break
    case 'biceps':
    case 'antagonists':
      pivot.rotation.x = -1.05 * phase
      for (const mesh of muscles) {
        const weights = mesh.morphTargetInfluences
        for (let i=0; i<weights.length; i++) weights[i] = Math.max(0, 1 - Math.abs(phase * weights.length - i - 1))
      }
  }
}

function Model({ file, showNode, state, animate }) {
  const { scene } = useGLTF(file, false, true)
  const invalidate = useThree((store) => store.invalidate)
  const { model, meshes, base, pivot, muscles, motion } = useMemo(() => {
    const copy = scene.clone(true)
    const found = []
    copy.traverse((node) => {
      if (!node.isMesh) return
      node.material = node.material.clone()
      found.push(node)
    })
    const pivot = new Group()
    const moving = found.filter(node => node.userData.motion)
    const motion = moving[0]?.userData.motion
    if (motion) {
      copy.add(pivot)
      for (const node of moving) pivot.add(node)
    }
    const muscles = found.filter(node => node.userData.deform)
    const base = new Box3().setFromObject(copy, true)
    return { model: copy, meshes: found, base, pivot, muscles, motion }
  }, [scene])
  const elapsed = useRef(0)
  useFrame((_, delta) => {
    if (!motion || !animate) return
    elapsed.current += Math.min(delta, .05)
    positionStudy(pivot, muscles, motion, elapsed.current)
  })
  useLayoutEffect(() => {
    if (!animate && motion) {
      elapsed.current = 0
      positionStudy(pivot, muscles, motion, 0)
    }
  }, [animate, motion, muscles, pivot])
  useLayoutEffect(() => {
    updateModel(meshes, showNode, state)
    invalidate()
  }, [invalidate, meshes, state, showNode])

  useEffect(() => () => meshes.forEach((mesh) => mesh.material.dispose()), [meshes])
  const center = base.getCenter(new Vector3())
  const size = base.getSize(new Vector3())
  const scale = normalSize / Math.max(size.x, size.y, size.z, 0.001)
  return <group scale={scale} position={center.multiplyScalar(-scale)}><primitive object={model} dispose={null} /></group>
}

function Interaction({ root, command, bridgeRef, dragBridge, onPick }) {
  const { camera, gl, size, events, invalidate } = useThree()
  const controls = useRef()
  const previousCommand = useRef(null)
  const pointer = useRef({ values: new Map(), moved: false })

  useEffect(() => {
    const canvas = gl.domElement
    const input = events.connected ?? canvas
    const pick = (x, y) => {
      if (!root.current) return null
      const bounds = canvas.getBoundingClientRect()
      if (x < bounds.left || y < bounds.top || x > bounds.right || y > bounds.bottom) return null
      coordinate.set((x - bounds.left) / bounds.width * 2 - 1, -(y - bounds.top) / bounds.height * 2 + 1)
      camera.updateMatrixWorld()
      root.current.updateWorldMatrix(true, true)
      raycaster.setFromCamera(coordinate, camera)
      const candidates = []
      root.current.traverseVisible((node) => {
        if (node.isMesh && node.userData.structureId && !node.userData.context) candidates.push(node)
      })
      const hits = raycaster.intersectObjects(candidates, false)
      const intersection = hits.find(hit => hit.object.renderOrder === 2) ?? hits[0]
      return intersection?.object.userData.structureId ?? null
    }
    if (bridgeRef) bridgeRef.current = pick
    if (!onPick) return () => { if (bridgeRef) bridgeRef.current = null }
    const down = (event) => {
      if (!pointer.current.values.size) pointer.current.moved = false
      pointer.current.values.set(event.pointerId, { x: event.clientX, y: event.clientY })
      if (pointer.current.values.size > 1) pointer.current.moved = true
    }
    const move = (event) => {
      const start = pointer.current.values.get(event.pointerId)
      if (start && Math.hypot(event.clientX - start.x, event.clientY - start.y) > 6) pointer.current.moved = true
    }
    const up = (event) => {
      move(event)
      const tracked = pointer.current.values.delete(event.pointerId)
      if (tracked && event.button === 0 && !pointer.current.moved && !dragBridge?.current) {
        const id = pick(event.clientX, event.clientY)
        if (id) onPick(id)
      }
    }
    const cancel = () => { pointer.current.values.clear(); pointer.current.moved = true }
    input.addEventListener('pointerdown', down)
    input.addEventListener('pointermove', move)
    input.addEventListener('pointerup', up)
    input.addEventListener('pointercancel', cancel)
    return () => {
      if (bridgeRef) bridgeRef.current = null
      input.removeEventListener('pointerdown', down)
      input.removeEventListener('pointermove', move)
      input.removeEventListener('pointerup', up)
      input.removeEventListener('pointercancel', cancel)
    }
  }, [bridgeRef, camera, dragBridge, events.connected, gl, onPick, root])

  useLayoutEffect(() => {
    const orbit = controls.current
    if (!orbit || !root.current) return
    const { view, action, isolate, tag, group } = command
    const arm = ['Budowa mięśnia', 'Antagoniści'].includes(group)
    const skull = ['Szew czaszki', 'Szwy sklepienia czaszki'].includes(group)
    const fitContext = arm || skull || ['Więzozrost','Chrząstkozrost','Mięśnie ramienia · model anatomiczny'].includes(group)
    const focus = isolate && (!fitContext || isolate !== group && isolate !== true)
    const newCommand = previousCommand.current !== tag
    previousCommand.current = tag
    if (newCommand && (action === 'in' || action === 'out')) {
      const offset = camera.position.clone().sub(orbit.target)
      offset.multiplyScalar(action === 'in' ? 0.81 : 1.23)
      offset.clampLength(0.25, 20)
      camera.position.copy(orbit.target).add(offset)
      orbit.update()
      invalidate()
      return
    }
    root.current.updateWorldMatrix(true, true)
    const bounds = new Box3()
    root.current.traverseVisible((node) => {
      if (!node.isMesh || (focus && node.userData.context)) return
      if (node.morphTargetInfluences) {
        bounds.expandByObject(node, true)
        return
      }
      if (!node.geometry.boundingBox) node.geometry.computeBoundingBox()
      bounds.union(node.geometry.boundingBox.clone().applyMatrix4(node.matrixWorld))
    })
    const fitted = bounds.isEmpty() ? initialBounds() : bounds
    const center = fitted.getCenter(new Vector3())
    const dimensions = fitted.getSize(new Vector3())
    const vertical = Math.tan(camera.fov * Math.PI / 360)
    const horizontal = vertical * Math.max(0.2, size.width / Math.max(1, size.height))
    const sideView = view.includes('bok')
    const verticalView = view === 'Góra' || view === 'Dół'
    const width = sideView ? dimensions.z : dimensions.x
    const height = verticalView ? dimensions.z : dimensions.y
    const depth = sideView ? dimensions.x : verticalView ? dimensions.y : dimensions.z
    const distance = Math.max(height / (vertical * 2), width / (horizontal * 2), dimensions.length() * 0.23) * 1.24 + depth * 0.38
    orbit.target.copy(center)
    const direction = view !== 'Domyślny' ? axes[view] : skull ? [.12,1,.28] : arm ? [1,.11,.85] : axes[view]
    const margin = arm && !focus ? 1.04 : skull ? 1.1 : 1
    camera.position.copy(center).addScaledVector(new Vector3(...direction).normalize(), Math.max(0.34, distance * margin))
    orbit.update()
    invalidate()
  }, [camera, command, invalidate, root, size.width, size.height])

  return <OrbitControls ref={controls} makeDefault enableDamping dampingFactor={0.13} minDistance={0.23} maxDistance={22} />
}

function Scene({ module, file, command, state, showNode, group, animate, bridge, dragBridge, onPick }) {
  const root = useRef()
  return <>
    <ambientLight intensity={1.4} />
    <directionalLight position={[3, 5, 4]} intensity={2.9} color="#fff4ee" />
    <directionalLight position={[-3, 1, 1]} intensity={1.25} color="#c8bcff" />
    <directionalLight position={[1, 3, -5]} intensity={2.3} color="#a7baff" />
    <group ref={root}>
      {file ? <Model animate={animate} file={file} showNode={showNode} state={state} /> : <Diagram module={module} group={group} state={state} animate={animate} />}
    </group>
    <Interaction root={root} command={command} bridgeRef={bridge} dragBridge={dragBridge} onPick={onPick} />
  </>
}

const standardCommand = { action: 'fit', view: 'Domyślny', isolate: false }

export default function Viewer({ module, file, group, state, showNode, isolate, animate, bridge, dragBridge, onPick, onReset, tools, title, allowLayers = true }) {
  const viewer = useRef()
  const [command, setCommand] = useState(standardCommand)
  const [panel, setPanel] = useState(false)
  const [full, setFull] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === viewer.current)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  const action = (kind, view = command.view) => setCommand({ action: kind, view })
  const fittedCommand = useMemo(() => ({ ...command, isolate, group, tag: command }), [command, isolate, group])

  async function fullscreen() {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => setFull(false))
    } else if (full) {
      setFull(false)
    } else if (viewer.current.requestFullscreen) {
      await viewer.current.requestFullscreen().catch(() => setFull(true))
    } else {
      setFull(true)
    }
  }

  return <div ref={viewer} className={'viewer' + (full ? ' viewer-full' : '')} aria-label={title}>
    <div className="viewer-top">
      <span className="viewport-pill"><span className="live-dot" />{file ? 'Model 3D' : 'Schemat 3D'}</span>
      <div className="view-select">
        <ScanLine size={15} />
        <select aria-label="Kierunek widoku" value={command.view} onChange={(event) => action('fit', event.target.value)}>
          {Object.keys(axes).map((view) => <option key={view}>{view}</option>)}
        </select>
        <ChevronDown size={12} />
      </div>
    </div>
    <div className="canvas-frame">
      <ViewerBoundary key={file ?? module}>
        {loading && <Loader />}
        <Canvas camera={{ position: [0.5, 0.17, 5], fov: 35, near: 0.015, far: 60 }} dpr={[1, 1.6]} frameloop={animate ? 'always' : 'demand'} gl={{ antialias: true, alpha: true }}
          fallback={<div className="viewer-message">Ta przeglądarka nie obsługuje WebGL.</div>}>
          <Suspense fallback={null}>
            <Scene {...{ module, file, group, state, showNode, animate, bridge, dragBridge, onPick }} command={fittedCommand} />
            <Ready onReady={setLoading} />
          </Suspense>
        </Canvas>
      </ViewerBoundary>
    </div>
    <div className="viewer-controls" aria-label="Sterowanie modelem">
      {allowLayers && tools && <button className={panel ? 'active' : ''} title="Warstwy i przezroczystość" aria-label="Warstwy i przezroczystość" aria-expanded={panel} onClick={() => setPanel(!panel)}><Layers3 size={18} /></button>}
      <button title="Przybliż" aria-label="Przybliż" onClick={() => action('in')}><Plus size={18} /></button>
      <button title="Oddal" aria-label="Oddal" onClick={() => action('out')}><Minus size={18} /></button>
      <button title="Wycentruj" aria-label="Wycentruj" onClick={() => action('fit', command.view)}><Focus size={17} /></button>
      <button title="Przywróć domyślny widok" aria-label="Przywróć domyślny widok" onClick={() => { onReset?.(); action('fit', 'Domyślny') }}><RotateCcw size={17} /></button>
      <button title={full ? 'Zamknij pełny ekran' : 'Pełny ekran'} aria-label={full ? 'Zamknij pełny ekran' : 'Pełny ekran'} onClick={fullscreen}>{full ? <Maximize size={17} /> : <Expand size={17} />}</button>
    </div>
    {panel && tools && <div className="layer-popover">{tools}</div>}
    <div className="viewer-hint"><Move size={13} /> Przeciągnij, aby obrócić <span>·</span> <Crosshair size={13} /> Przybliż gestem lub kółkiem</div>
  </div>
}

function Ready({ onReady }) {
  useEffect(() => onReady(false), [onReady])
  return null
}