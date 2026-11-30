const storageKey = 'atlas-anatomia-3d.v1'
const initial = { attempts: [], study: {}, inspected: {}, theme: 'light' }

export function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}')
    return { ...initial, ...saved, theme: saved?.theme === 'dark' ? 'dark' : 'light' }
  }
  catch { return initial }
}

export function saveProgress(progress) {
  try { localStorage.setItem(storageKey, JSON.stringify(progress)) } catch { /* Browsing with storage disabled. */ }
}

export function percent(value, total) {
  return total ? Math.round(value * 100 / total) : 0
}

export function learned(progress, id, items) {
  const seen = new Set(progress.inspected[id] ?? [])
  return percent(items.filter((item) => !item.context && seen.has(item.id)).length, items.filter((item) => !item.context).length)
}

export function duration(seconds) {
  const minutes = Math.floor(seconds / 60)
  const remainder = Math.floor(seconds % 60)
  return minutes ? minutes + ' min ' + remainder + ' s' : remainder + ' s'
}