import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { disc, spine } from '../src/data/bones.js'
import { bodyMuscles, faceMuscles } from '../src/data/muscles.js'
import { knee, kneeGroup } from '../src/data/joint-model.js'

const z = JSON.parse(readFileSync(process.argv[2] ?? 'scripts/z-geometry.json'))
const manifestPath = 'src/data/models.generated.json'
const manifest = JSON.parse(readFileSync(manifestPath))
const boneColor = '#d9cbb3'
const diskColor = '#77a9bd'
const muscleColor = '#ab4656'
const center = (positions) => [0, 1, 2].map((i) => {
  const values = positions.map((position) => position[i])
  return (Math.min(...values) + Math.max(...values)) / 2
})

function readGlb(file) {
  if (!file || !existsSync(file)) return {
    doc: { asset: { version: '2.0', copyright: 'Z-Anatomy, CC BY-SA 4.0. See ATTRIBUTION.md.' }, scene: 0, scenes: [{ nodes: [0] }],
      nodes: [{ name: 'Anatomia', scale: [.0001, .0001, .0001], children: [] }], meshes: [], accessors: [], materials: [], bufferViews: [], buffers: [{ byteLength: 0 }] },
    binary: Buffer.alloc(0),
  }
  const data = readFileSync(file)
  const jsonLength = data.readUInt32LE(12)
  return { doc: JSON.parse(data.subarray(20, 20 + jsonLength)), binary: data.subarray(28 + jsonLength) }
}

function fitTranslation(doc, pairs) {
  const offsets = pairs.map(([existing, original]) => {
    const node = doc.nodes.find((item) => item.extras?.name === existing)
    if (!node || !z[original]) throw new Error('Missing alignment landmark: ' + existing + ', ' + original)
    const pos = doc.accessors[doc.meshes[node.mesh].primitives[0].attributes.POSITION]
    return center(z[original].positions).map((value, axis) => (pos.min[axis] + pos.max[axis]) * .00005 - value)
  })
  return [0, 1, 2].map((axis) => {
    const values = offsets.map((offset) => offset[axis]).sort((a, b) => a - b)
    return values[Math.floor(values.length / 2)]
  })
}

function extend(path, nodes, offset = [0, 0, 0], base) {
  const { doc, binary } = base ?? readGlb(path)
  let length = binary.length
  const buffers = [binary]
  const pack = (values, width, componentType, target, bounds = false) => {
    const index = doc.accessors.length
    const buffer = Buffer.from(values.buffer)
    const padding = (4 - buffer.length % 4) % 4
    doc.bufferViews.push({ buffer: 0, byteOffset: length, byteLength: buffer.length, target })
    buffers.push(buffer, Buffer.alloc(padding))
    length += buffer.length + padding
    const accessor = { bufferView: doc.bufferViews.length - 1, componentType, count: values.length / width, type: width === 3 ? 'VEC3' : 'SCALAR' }
    if (bounds) {
      accessor.min = [Infinity, Infinity, Infinity]
      accessor.max = [-Infinity, -Infinity, -Infinity]
      for (let i = 0; i < values.length; i++) {
        accessor.min[i % 3] = Math.min(accessor.min[i % 3], values[i])
        accessor.max[i % 3] = Math.max(accessor.max[i % 3], values[i])
      }
    }
    doc.accessors.push(accessor)
    return index
  }

  for (const [source, id, deep, color, context, alpha, sourceAtlas = 'Z-Anatomy'] of nodes) {
    const geometry = z[source]
    if (!geometry) throw new Error('Missing geometry: ' + source)
    const position = Float32Array.from(geometry.positions.flatMap((point) => point.map((value, axis) => (value + offset[axis]) * 10000)))
    const normals = Float32Array.from(geometry.normals.flat())
    const wide = geometry.positions.length > 65535
    const indices = (wide ? Uint32Array : Uint16Array).from(geometry.faces.flat())
    const attributes = {
      POSITION: pack(position, 3, 5126, 34962, true),
      NORMAL: pack(normals, 3, 5126, 34962),
    }
    const material = doc.materials.length
    doc.materials.push({ name: source, pbrMetallicRoughness: { metallicFactor: 0, roughnessFactor: .75 }, doubleSided: true })
    doc.nodes[0].children.push(doc.nodes.length)
    doc.nodes.push({ name: source, mesh: doc.meshes.length, extras: { source: sourceAtlas, name: source, structureId: id, deep, color, context, alpha } })
    doc.meshes.push({ name: source, primitives: [{ attributes, indices: pack(indices, 1, wide ? 5125 : 5123, 34963), material }] })
  }
  doc.buffers[0].byteLength = length
  const docBuffer = Buffer.from(JSON.stringify(doc))
  const json = Buffer.concat([docBuffer, Buffer.alloc((4 - docBuffer.length % 4) % 4, 32)])
  const header = Buffer.alloc(20)
  header.write('glTF')
  header.writeUInt32LE(2, 4)
  header.writeUInt32LE(28 + json.length + length, 8)
  header.writeUInt32LE(json.length, 12)
  header.write('JSON', 16)
  const bin = Buffer.alloc(8)
  bin.writeUInt32LE(length)
  bin.write('BIN\0', 4)
  writeFileSync(path, Buffer.concat([header, json, bin, ...buffers]))
}

function register(module, datum, meshNames, color, items) {
  const { source, ...data } = datum
  const partId = module + '-' + source.replaceAll(/[^a-z0-9]+/g, '-')
  const assets = meshNames.map((name) => [name, partId, !!data.deep, color])
  const entry = manifest[module]
  const old = entry.items.find((item) => item.id === partId)
  const meshes = meshNames.map((name) => ({ name, source: 'Z-Anatomy' }))
  if (old) old.meshes.push(...meshes)
  else {
    items.push({ ...data, id: partId, source, meshes })
    entry.missing = entry.missing.filter((name) => name !== data.name)
  }
  return assets
}

const root = 'public/models/'
const spineFile = root + 'kregoslup.glb'
const bodyFile = root + 'cialo.glb'
const faceFile = root + 'twarz.glb'
const kneeFile = root + 'kolano.glb'
const spineBase = readGlb(spineFile)
const bodyBase = readGlb(bodyFile)
const faceBase = readGlb(faceFile)
const sacrum = fitTranslation(spineBase.doc, [['Sacrum', 'Sacrum']])
const foot = fitTranslation(bodyBase.doc, [['Left calcaneus', 'Calcaneus.l'], ['Right calcaneus', 'Calcaneus.r']])
const face = fitTranslation(faceBase.doc, [['Left zygomaticus major', 'Zygomaticus major muscle.l'], ['Right zygomaticus major', 'Zygomaticus major muscle.r'],
  ['Left depressor anguli oris', 'Depressor anguli oris.l'], ['Right depressor anguli oris', 'Depressor anguli oris.r'], ['Left levator labii superioris', 'Levator labii superioris.l']])

extend(spineFile, register('kregoslup', spine.find((item) => item.source === 'coccyx'), ['Coccyx'], boneColor, manifest.kregoslup.items), sacrum, spineBase)
const junction = fitTranslation(spineBase.doc, [['Intervertebral disk of eleventh thoracic vertebra', 'Intervertebral disc T11-T12'], ['Intervertebral disk of first lumbar vertebra', 'Intervertebral disc L1-L2']])
extend(spineFile, register('kregoslup', disc('intervertebral disk of twelfth thoracic vertebra', 'T12–L1', 'Piersiowy'), ['Intervertebral disc T12-L1'], diskColor, manifest.kregoslup.items), junction)
const bodyAssets = ['left', 'right'].flatMap((side) => register('cialo', bodyMuscles.find((item) => item.source === side + ' quadratus plantae'), ['Quadratus plantae muscle.' + side[0]], muscleColor, manifest.cialo.items))
extend(bodyFile, bodyAssets, foot, bodyBase)
const faceAssets = ['left', 'right'].flatMap((side) => [['buccinator', 'Bucinator'], ['levator anguli oris', 'Levator anguli oris'], ['levator labii superioris alaeque nasi', 'Levator nasolabialis']].flatMap(([name, source]) =>
  register('twarz', faceMuscles.find((item) => item.source === side + ' ' + name), [source + '.' + side[0]], muscleColor, manifest.twarz.items)))
faceAssets.push(...register('twarz', faceMuscles.find((item) => item.source === 'occipitofrontalis'),
  ['Occipitalis muscle.l', 'Occipitalis muscle.r', 'Epicranial aponeurosis.l', 'Epicranial aponeurosis.r'], muscleColor, manifest.twarz.items))
extend(faceFile, faceAssets, face, faceBase)

if (z['Skin FMA7163']) {
  const skin = ['Skin FMA7163', 'twarz-skin', false, '#e3b4a7', 'skin', 0.64, 'BodyParts3D']
  extend(faceFile, [skin], [0, .0781112, -.0793])
  manifest.twarz.skin = true
}
extend(kneeFile, knee.map((item) => [item.source, item.id, false, item.color, null, item.alpha]), [0, 0, 0], readGlb())
manifest.polaczenia = { files: { [kneeGroup]: 'models/kolano.glb' }, items: knee }
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n')