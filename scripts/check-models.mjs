import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { diagrams } from '../src/data/diagrams.js'
import { exampleFiles } from '../src/data/examples.js'
import { questionPool, knownName, sameStructure } from '../src/data/quiz.js'
import { Box3, Raycaster, Triangle, Vector3 } from 'three'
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
    if (!object.userData.context) {
      // Click an isolated triangle from the front using the same mesh raycast as Viewer.
      const face = new Triangle()
      const direction = new Vector3()
      for (let i=0; i<triangles; i++) {
        const vertex = j => object.geometry.index?.getX(i*3+j) ?? i*3+j
        face.setFromAttributeAndIndices(positions, vertex(0), vertex(1), vertex(2))
        if (face.getArea() > 0) break
      }
      for (const p of [face.a,face.b,face.c]) p.applyMatrix4(object.matrixWorld)
      face.getNormal(direction)
      const origin = face.getMidpoint(new Vector3()).addScaledVector(direction, 0.001)
      assert.equal(new Raycaster(origin,direction.negate()).intersectObject(object,false)[0]?.object.userData.structureId,id,id)
    }
    const structure = structures.get(id) ?? { triangles: 0, bounds: new Box3(), meshes: 0, selectable: !object.userData.context, names: [] }
    structure.names.push(object.userData.name)
    assert.equal(structure.selectable, !object.userData.context, id)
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
assert.equal(new Set(data.cialo.items.map((item) => item.group)).size, 17)
assert.equal(data.cialo.items.length, 387)
assert.equal(data.twarz.items.length, 37)
assert.equal(data.szkielet.items.length, 156)
assert.equal(data.polaczenia.items.length, 129)

for (const [id, { file, files, items: own, include = [], skin, missing }] of Object.entries(data)) {
  assert.equal(missing?.length ?? 0, 0, id)
  for (const item of own) {
    for (const field of ['id', 'name', 'latin', 'location', 'anatomy', 'functionText']) assert.ok(item[field], id + ':' + field)
    assert.ok(!allIds.has(item.id), item.id)
    allIds.add(item.id)
    if (item.origin) assert.ok(item.insertion, item.id)
  }
  const catalog = [...own,...include.flatMap(key => data[key].items)]
  for (const key of ['id','name','latin']) assert.equal(new Set(catalog.map(i=>i[key])).size,catalog.length,id+' '+key)
  if (include.length || id === 'polaczenia') {
    const groups = new Set(catalog.map(item => item.group))
    assert.deepEqual(new Set(Object.keys(files)), groups, id)
    for (const group of groups) {
      const area = catalog.filter(item => item.group === group)
      for (let level = Math.min(...area.map(item => item.level)); level <= 2; level++) {
        const questions = questionPool(id, 'recognize', level, catalog, group)
        assert.ok(questions.length && questions.every(q => q.item.group === group && q.choices.length === 4), group)
      }
    }
    for (const type of ['point','recognize','match']) {
      const questions = questionPool(id,type,2,catalog)
      assert.equal(questions.length,catalog.length)
      for (const q of questions) {
        assert.equal(q.choices.find(c=>c.value===q.target)?.label,q.item.latin)
        assert.ok(knownName(q.item,q.item.name,2) && sameStructure(q.item,catalog.find(i=>i.id===q.target),2))
      }
    }
  }
  for (const [group,source] of [...(file ? [['',file]] : []),...Object.entries(files ?? {})]) {
    const items = catalog.filter(item=>!group || item.group===group)
    const structures = await inspect(modelDir, source)
    assert.deepEqual([...structures].filter(([,s])=>s.selectable).map(([key])=>key).sort(),items.map(i=>i.id).sort(),source)
    for (const item of items) {
      const s = structures.get(item.id)
      assert.ok(s.selectable && s.bounds.getSize(new Vector3()).length()>0,item.id)
      if (item.side) assert.ok(s.bounds.getCenter(new Vector3()).x * (item.side==='left'?1:-1)>0,item.id)
      if (own.includes(item) && item.meshes) assert.deepEqual(s.names.sort(),item.meshes.map(m=>m.name).sort(),item.id)
    }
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
}

for (const [module, concepts] of Object.entries(diagrams)) {
  for (const [group, file] of Object.entries(exampleFiles(module))) {
    const structures = await inspect(modelDir, file)
    const ids = concepts.filter(item => item.group === group).map(item => item.id)
    assert.ok(ids.length, group)
    assert.deepEqual([...structures].filter(([,s]) => s.selectable).map(([id]) => id).sort(), ids.sort(), file)
    console.log(file, group)
  }
}
