import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { Box3 } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { MeshoptDecoder } from 'meshoptimizer'

const data = JSON.parse(readFileSync('src/data/models.generated.json', 'utf8'))
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
const modelDir = process.argv[2] ?? 'public/models'
const baselineDir = process.argv[3]
const allIds = new Set()

async function inspect(dir, file) {
  const binary = readFileSync(join(dir, basename(file)))
  const { scene } = await loader.parseAsync(Uint8Array.from(binary).buffer, '')
  scene.updateWorldMatrix(true, true)
  assert.ok(!new Box3().setFromObject(scene).isEmpty(), file)
  const structures = new Map()
  scene.traverse((object) => {
    if (!object.isMesh) return
    const id = object.userData.structureId
    assert.ok(id, object.name)
    const positions = object.geometry.attributes.position
    assert.ok(positions.count >= 3, object.name)
    const triangles = (object.geometry.index?.count ?? positions.count) / 3
    assert.ok(Number.isInteger(triangles) && triangles > 0, object.name)
    const structure = structures.get(id) ?? { triangles: 0, bounds: new Box3(), meshes: 0 }
    structure.triangles += triangles
    structure.bounds.union(new Box3().setFromObject(object))
    structure.meshes++
    structures.set(id, structure)
  })
  return structures
}

assert.equal(data.czaszka.items.length, 22)
assert.equal(data.kregoslup.items.filter((item) => item.source.startsWith('intervertebral disk')).length, 23)
assert.equal(data.kregoslup.items.length, 49)
assert.equal(new Set(data.cialo.items.map((item) => item.group)).size, 12)

for (const [id, { file, files, items, skin, missing }] of Object.entries(data)) {
  assert.equal(missing?.length ?? 0, 0, id)
  for (const item of items) {
    for (const field of ['id', 'name', 'latin', 'location', 'anatomy', 'functionText']) assert.ok(item[field], id + ':' + field)
    assert.ok(!allIds.has(item.id), item.id)
    allIds.add(item.id)
    if (item.origin) assert.ok(item.insertion, item.id)
  }
  const source = file ?? Object.values(files)[0]
  const structures = await inspect(modelDir, source)
  for (const item of items) assert.ok(structures.has(item.id), 'No mesh for ' + item.id)
  if (skin) assert.ok(structures.has('twarz-skin'))

  if (baselineDir) {
    const baseline = await inspect(baselineDir, source)
    assert.deepEqual([...structures.keys()].sort(), [...baseline.keys()].sort(), source)
    const protectedIds = items.map((item) => item.id)
    if (skin) protectedIds.push('twarz-skin')
    for (const id of protectedIds) {
      const current = structures.get(id)
      const previous = baseline.get(id)
      assert.equal(current.meshes, previous.meshes, id + ' mesh count')
      assert.equal(current.triangles, previous.triangles, id + ' triangle count')
      assert.ok(current.bounds.min.distanceTo(previous.bounds.min) < 0.00015, id + ' minimum extent moved: ' + current.bounds.min.toArray() + ' vs ' + previous.bounds.min.toArray())
      assert.ok(current.bounds.max.distanceTo(previous.bounds.max) < 0.00015, id + ' maximum extent moved: ' + current.bounds.max.toArray() + ' vs ' + previous.bounds.max.toArray())
    }
  }

  const triangles = [...structures.values()].reduce((sum, structure) => sum + structure.triangles, 0)
  console.log(source, items.length + ' opisanych struktur,', structures.size + ' identyfikatorów,', triangles + ' trójkątów')
}