import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { dequantize, meshopt, prune, simplifyPrimitive } from '@gltf-transform/functions'
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer'

const input = resolve(process.argv[2] ?? 'public/models')
const output = resolve(process.argv[3] ?? 'optimized-models')
if (input === output) throw new Error('Use a separate output directory.')

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready])
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.decoder': MeshoptDecoder,
  'meshopt.encoder': MeshoptEncoder,
})
await mkdir(output, { recursive: true })

for (const file of (await readdir(input)).filter((name) => name.endsWith('.glb')).sort()) {
  const path = join(input, file)
  const original = await readFile(path)
  const document = await io.readBinary(original)
  const root = document.getRoot()
  if (root.getExtras().atlasOptimization === 'meshopt-v1') {
    await writeFile(join(output, file), original)
    continue
  }
  root.setExtras({ ...root.getExtras(), atlasOptimization: 'meshopt-v1' })
  await document.transform(
    dequantize(),
    () => {
      if (file !== 'cialo.glb') return
      const nodes = document.getRoot().listNodes()
      const educationalMeshes = new Set(nodes.filter((node) => !node.getExtras().context).map((node) => node.getMesh()))
      const contextMeshes = new Set(nodes.filter((node) => node.getExtras().context).map((node) => node.getMesh()))
      for (const mesh of contextMeshes) {
        if (!mesh || educationalMeshes.has(mesh)) continue
        for (const primitive of mesh.listPrimitives()) {
          if ((primitive.getIndices()?.getCount() ?? 0) < 1500) continue
          simplifyPrimitive(primitive, { simplifier: MeshoptSimplifier, ratio: 0.45, error: 0.003, lockBorder: true })
        }
      }
    },
    prune({ keepExtras: true }),
    meshopt({ encoder: MeshoptEncoder, level: 'high', quantizePosition: 16, quantizeColor: 8 }),
  )
  const optimized = await io.writeBinary(document)
  const result = optimized.length < original.length ? optimized : original
  await writeFile(join(output, file), result)
  console.log(file, original.length, '→', result.length, 'bytes')
}