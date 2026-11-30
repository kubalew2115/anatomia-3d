const BASE = new URL(self.registration.scope)
const CACHE_PREFIX = 'anatomia-3d:' + BASE.pathname + ':'
const ARCHIVE = CACHE_PREFIX + '__ATLAS_ARCHIVE__'
const ASSETS = new Set(__ATLAS_FILES__.map((file) => new URL(file, BASE).href))
const MODELS = new Set(__ATLAS_MODELS__.map((file) => new URL(file, BASE).href))
const SHELL = new URL('index.html', BASE).href

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(ARCHIVE)
    .then((cache) => cache.addAll([...ASSETS].map((url) => new Request(url, { cache: 'reload' }))))
    .then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== ARCHIVE).map((key) => caches.delete(key))))
    .then(() => self.clients.claim()))
})

async function downloaded(request) {
  const cache = await caches.open(ARCHIVE)
  const stored = await cache.match(request, { ignoreVary: true })
  if (stored) return stored
  const response = await fetch(request)
  if (response.ok && response.status === 200) await cache.put(request, response.clone())
  return response
}

async function navigate(request) {
  try {
    return await fetch(request)
  } catch {
    const cache = await caches.open(ARCHIVE)
    return await cache.match(SHELL, { ignoreVary: true }) ?? Response.error()
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || request.headers.has('range')) return
  const url = new URL(request.url)
  if (url.origin !== BASE.origin || !url.pathname.startsWith(BASE.pathname)) return
  if (request.mode === 'navigate') event.respondWith(navigate(request))
  else if (ASSETS.has(url.href) || MODELS.has(url.href)) event.respondWith(downloaded(request))
})

self.addEventListener('message', (event) => {
  const port = event.ports[0]
  const { type, file } = event.data ?? {}
  if (type !== 'cache-model' || !port || typeof file !== 'string') return
  let url
  try { url = new URL(file, BASE) } catch { /* Rejected below. */ }
  if (!url || !MODELS.has(url.href)) {
    port.postMessage({ ok: false })
    return
  }
  event.waitUntil(downloaded(new Request(url))
    .then((response) => port.postMessage({ ok: response.ok }))
    .catch(() => port.postMessage({ ok: false })))
})