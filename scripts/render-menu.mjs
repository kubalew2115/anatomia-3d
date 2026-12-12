// Transparent thumbnails from the same GLBs as the atlas, generated offline.
import { writeFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

const server = await createServer({ server: { host: '127.0.0.1', port: 5291 }, base: '/' })
await server.listen()
const browser = await chromium.launch({
  ...(process.env.BROWSER_PATH ? { executablePath: process.env.BROWSER_PATH } : { channel: 'msedge' }),
  args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage()
  await page.route('**/preview.html', route => route.fulfill({ contentType: 'text/html', body: '<html></html>' }))
  await page.goto(server.resolvedUrls.local[0] + 'preview.html')
  const images = await page.evaluate(async () => {
    const T = await import('/node_modules/three/build/three.module.js')
    const { GLTFLoader } = await import('/node_modules/three/examples/jsm/loaders/GLTFLoader.js')
    const { MeshoptDecoder } = await import('/node_modules/meshoptimizer/meshopt_decoder.mjs')
    const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
    const renderer = new T.WebGLRenderer({ alpha: true, antialias: true })
    renderer.setSize(300, 360)
    const images = {}
    for (const [id, file, turn, height] of [
      ['szkielet','szkielet',-.53,.44],
      ['cialo','cialo',-.58,.44],
      ['szkieletowe','ramie',-.9,.79],
      ['polaczenia','kolano',-.68,1.08],
      ['twarz','twarz',-.58,1.1],
    ]) {
      const { scene } = await loader.loadAsync('/models/'+file+'.glb')
      scene.traverse(mesh => {
        if (!mesh.isMesh) return
        const { context, color, alpha } = mesh.userData
        mesh.visible = context !== 'skin' && !(id === 'cialo' && context === 'skeleton')
        const painted = !!mesh.geometry.attributes.color
        mesh.material = new T.MeshStandardMaterial({
          color: painted ? '#ffffff' : color ?? '#eadbc8', vertexColors: painted,
          side: T.DoubleSide, roughness: .8, opacity: alpha ?? 1, transparent: !!alpha,
        })
      })
      scene.rotation.y = turn
      const box = new T.Box3().setFromObject(scene,true)
      const h = box.getSize(new T.Vector3()).y * height
      const centre = box.getCenter(new T.Vector3())
      if (id === 'szkieletowe') centre.x += .15*h
      centre.y = box.max.y - h * .46
      scene.position.copy(centre).multiplyScalar(-1)
      const camera = new T.OrthographicCamera(-h*5/12,h*5/12,h/2,-h/2,.01,20)
      camera.position.z = 5
      const world = new T.Scene()
      world.add(scene,new T.HemisphereLight('#fff8fa','#987887',1.45))
      for (const [x,y,z,power] of [[-3,5,4,2.4],[2,1,-2,2],[4,2,2,.6]]) {
        const lamp = new T.DirectionalLight('#fff5ec',power)
        lamp.position.set(x,y,z)
        world.add(lamp)
      }
      renderer.render(world,camera)
      images[id] = renderer.domElement.toDataURL('image/webp',.94).split(',')[1]
    }
    renderer.dispose()
    return images
  })
  for (const [id, data] of Object.entries(images)) await writeFile('public/models/'+id+'.webp', Buffer.from(data, 'base64'))
} finally {
  await browser.close()
  await server.close()
}
