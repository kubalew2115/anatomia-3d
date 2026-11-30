import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { skull, spine, disc } from '../src/data/bones.js'
import { bodyMuscles, faceMuscles } from '../src/data/muscles.js'

const input = readFileSync(process.argv[2] ?? 'scripts/ecorche.meshopt.glb')
const jsonLength = input.readUInt32LE(12)
const gltf = JSON.parse(input.subarray(20, 20 + jsonLength).toString())
const binary = input.subarray(28 + jsonLength)
const normalize = (value) => value.toLowerCase().replace(/\s*\(\d+\)$/, '')
const candidates = gltf.nodes.filter((node) => node.mesh !== undefined)
const names = candidates.map((node) => normalize(node.extras.name))
const find = (predicate) => candidates.filter((node, index) => predicate(names[index], node))
const sides = ['left', 'right']
const specific = {
  'ethmoid bone': ['ethmoid'],
  'coccyx': ['coccygeal vertebra', 'coccygeal bone'],
  'occipitofrontalis': ['left frontalis', 'right frontalis', 'left occipitalis', 'right occipitalis'],
  'orbicularis oris': ['left orbicularis oris', 'right orbicularis oris'],
}

for (const side of sides) {
  for (const [name, alternatives] of Object.entries({
    'anterior scalene': [side + ' scalenus anterior'],
    'pectoralis major': ['clavicular part of ' + side + ' pectoralis major', 'sternocostal part of ' + side + ' pectoralis major', 'abdominal part of ' + side + ' pectoralis major'],
    'orbicularis oculi': [side + ' orbital part of orbicularis oculi', side + ' palpebral part of orbicularis oculi'],
    'masseter': [side + ' deep part of masseter', side + ' superficial part of masseter'],
    'lateral pterygoid': [side + ' superior head of lateral pterygoid', side + ' inferior head of lateral pterygoid'],
  })) specific[side + ' ' + name] = alternatives
}

function mapRows(rows) {
  return rows.map(({ source, aliases = [], ...item }) => {
    const accepted = [source, ...aliases, ...specific[source] ?? []]
    const muscles = !!item.origin && !!item.side
    const root = muscles ? source.slice(item.side.length + 1) : ''
    const nodes = find((name, node) => {
      if (accepted.includes(name)) return true
      if (!muscles || node.extras.side !== item.side) return false
      return name.endsWith(' of ' + source) || name.endsWith(' of ' + root) || normalize(node.extras.group ?? '') === source
    })
    return { source, item, nodes }
  })
}

const vertebraCodes = [...Array.from({ length: 7 }, (_, i) => 'C' + (i + 1)), ...Array.from({ length: 12 }, (_, i) => 'T' + (i + 1)), ...Array.from({ length: 5 }, (_, i) => 'L' + (i + 1)), 'S1']
const disks = spine.slice(1, 24).flatMap((item, index) => {
  const upper = index + 1
  const source = 'intervertebral disk of ' + (upper === 1 ? 'axis' : item.source)
  return names.includes(source) ? [disc(source, vertebraCodes[upper] + '–' + vertebraCodes[upper + 1], item.group)] : []
})

function exportGlb(id, selected) {
  const output = {
    asset: { ...gltf.asset, copyright: 'Écorché, CC BY-SA 4.0, based on BodyParts3D and Z-Anatomy. See ATTRIBUTION.md.' },
    scene: 0, scenes: [{ nodes: [0] }], nodes: [{ name: 'Atlas', scale: [0.0001, 0.0001, 0.0001], children: [] }],
    extensionsUsed: gltf.extensionsUsed, extensionsRequired: gltf.extensionsRequired,
    materials: gltf.materials, meshes: [], accessors: [], bufferViews: [], buffers: [],
  }
  const chunks = []
  const accessors = new Map()
  const views = new Map()
  let binLength = 0
  let fallbackLength = 0

  function copyView(index) {
    if (views.has(index)) return views.get(index)
    const old = gltf.bufferViews[index]
    const view = structuredClone(old)
    const compressed = view.extensions?.EXT_meshopt_compression
    if (compressed) {
      chunks.push(binary.subarray(compressed.byteOffset, compressed.byteOffset + compressed.byteLength))
      compressed.byteOffset = binLength
      binLength += compressed.byteLength
      const padding = (4 - binLength % 4) % 4
      chunks.push(Buffer.alloc(padding))
      binLength += padding
      view.byteOffset = fallbackLength
      fallbackLength += Math.ceil(view.byteLength / 4) * 4
    } else {
      const offset = old.byteOffset ?? 0
      chunks.push(binary.subarray(offset, offset + old.byteLength))
      view.byteOffset = binLength
      binLength += old.byteLength
      const padding = (4 - binLength % 4) % 4
      chunks.push(Buffer.alloc(padding))
      binLength += padding
    }
    const result = output.bufferViews.push(view) - 1
    views.set(index, result)
    return result
  }

  function copyAccessor(index) {
    if (accessors.has(index)) return accessors.get(index)
    const accessor = { ...gltf.accessors[index], bufferView: copyView(gltf.accessors[index].bufferView) }
    const result = output.accessors.push(accessor) - 1
    accessors.set(index, result)
    return result
  }

  for (const { node, id: partId, context, deep } of selected) {
    const mesh = structuredClone(gltf.meshes[node.mesh])
    for (const primitive of mesh.primitives) {
      if (primitive.indices !== undefined) primitive.indices = copyAccessor(primitive.indices)
      for (const key of Object.keys(primitive.attributes)) primitive.attributes[key] = copyAccessor(primitive.attributes[key])
    }
    output.nodes[0].children.push(output.nodes.length)
    output.nodes.push({
      ...node, mesh: output.meshes.push(mesh) - 1,
      extras: { ...node.extras, structureId: partId, context: context ?? null, deep: Boolean(deep) },
    })
  }
  output.buffers = [{ byteLength: binLength }, { ...gltf.buffers[1], byteLength: fallbackLength }]
  const metadata = Buffer.from(JSON.stringify(output))
  const padded = Buffer.concat([metadata, Buffer.alloc((4 - metadata.length % 4) % 4, 32)])
  const header = Buffer.alloc(20)
  header.write('glTF')
  header.writeUInt32LE(2, 4)
  header.writeUInt32LE(28 + padded.length + binLength, 8)
  header.writeUInt32LE(padded.length, 12)
  header.write('JSON', 16)
  const binHeader = Buffer.alloc(8)
  binHeader.writeUInt32LE(binLength, 0)
  binHeader.write('BIN\0', 4)
  writeFileSync('public/models/' + id + '.glb', Buffer.concat([header, padded, binHeader, ...chunks]))
}

const manifest = {}
for (const [id, rows] of Object.entries({ czaszka: skull, kregoslup: [...spine, ...disks], cialo: bodyMuscles, twarz: faceMuscles })) {
  const mapped = mapRows(rows)
  const selected = []
  const used = new Set()
  const items = []
  const missing = []
  for (const { item, source, nodes } of mapped) {
    const fresh = nodes.filter((node) => !used.has(node))
    if (!fresh.length) {
      missing.push(item.name)
      console.log(id, 'missing', source)
      continue
    }
    const partId = id + '-' + source.replaceAll(/[^a-z0-9]+/g, '-')
    items.push({ ...item, id: partId, source, meshes: fresh.map((node) => ({ name: node.extras.name, fma: node.extras.fma, source: node.extras.source })) })
    for (const node of fresh) {
      used.add(node)
      selected.push({ node, id: partId, deep: item.deep })
    }
  }

  for (const node of candidates) {
    if (used.has(node)) continue
    const { layer, tissue, name } = node.extras
    const bounds = gltf.accessors[gltf.meshes[node.mesh].primitives[0].attributes.POSITION]
    const head = bounds.min[1] > 15100 && bounds.max[1] > 15400
    const headBone = layer === 'skeleton' && head
    const skullContext = tissue === 'tooth'
    if (id === 'czaszka' && !skullContext || id === 'kregoslup' || id === 'twarz' && !headBone) continue
    const context = layer === 'skeleton' ? id === 'cialo' ? 'skeleton' : 'reference' : 'surrounding'
    selected.push({ node, context, deep: layer === 'deep muscles', id: id + '-context-' + normalize(name).replaceAll(/[^a-z0-9]+/g, '-') })
  }
  exportGlb(id, selected)
  manifest[id] = { file: 'models/' + id + '.glb', items, missing }
  console.log(id, items.length, 'structures,', selected.length, 'meshes')
}
const armGroup = 'Mięśnie ramienia · model anatomiczny'
const armContext = new Set(['left scapula', 'left humerus', 'left radius', 'left ulna', 'left clavicle'])
const arm = mapRows(bodyMuscles.filter((item) => item.side === 'left' && item.group === 'Ramię'))
const armItems = arm.map(({ source, item, nodes }) => ({
  ...item, id: 'szkieletowe-' + source.replaceAll(' ', '-'), group: armGroup, source,
  meshes: nodes.map((node) => ({ name: node.extras.name, fma: node.extras.fma, source: node.extras.source })),
}))
const armMeshes = arm.flatMap(({ nodes }, index) => nodes.map((node) => ({ node, id: armItems[index].id, deep: armItems[index].deep })))
for (const node of find((name) => armContext.has(name))) armMeshes.push({ node, id: 'arm-context-' + normalize(node.name).replaceAll(' ', '-'), context: 'reference' })
exportGlb('ramie', armMeshes)
manifest.szkieletowe = { files: { [armGroup]: 'models/ramie.glb' }, items: armItems }

mkdirSync('src/data', { recursive: true })
writeFileSync('src/data/models.generated.json', JSON.stringify(manifest, null, 2) + '\n')