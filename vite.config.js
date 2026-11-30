import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { relative, resolve, sep } from 'node:path'
import { defineConfig } from 'vite'

function offlineAtlas() {
  let output
  let publicDir
  let files
  return {
    name: 'offline-atlas',
    apply: 'build',
    configResolved(config) {
      output = resolve(config.root, config.build.outDir)
      publicDir = config.publicDir
    },
    generateBundle(_, bundle) {
      files = Object.keys(bundle).filter((file) => !file.endsWith('.map'))
    },
    async closeBundle(error) {
      if (error || !files) return
      const publicFiles = (await readdir(publicDir, { recursive: true, withFileTypes: true }))
        .filter((entry) => entry.isFile() && entry.name !== 'sw.js')
        .map((entry) => relative(publicDir, resolve(entry.parentPath, entry.name)).split(sep).join('/'))
        .sort()
      const models = publicFiles.filter((file) => file.endsWith('.glb'))
      const assets = [...new Set(['index.html', ...files, ...publicFiles.filter((file) => !file.endsWith('.glb'))])].sort()
      const worker = await readFile(resolve(publicDir, 'sw.js'), 'utf8')
      const hash = createHash('sha256').update(worker)
      for (const file of [...assets, ...models]) {
        hash.update(file).update(await readFile(resolve(output, file)))
      }
      await writeFile(resolve(output, 'sw.js'), worker
        .replace('__ATLAS_ARCHIVE__', hash.digest('hex').slice(0, 12))
        .replace('__ATLAS_FILES__', JSON.stringify(assets))
        .replace('__ATLAS_MODELS__', JSON.stringify(models)))
    },
  }
}

export default defineConfig(({ mode }) => ({
  base: mode === 'netlify' ? '/' : '/anatomia-3d/',
  plugins: [react(), offlineAtlas()],
  build: {
    rollupOptions: {
      output: { manualChunks(source) { if (/[\\/](?:three|meshoptimizer)[\\/]/.test(source) && source.includes('node_modules')) return 'three' } },
    },
    chunkSizeWarningLimit: 1050,
  },
}))