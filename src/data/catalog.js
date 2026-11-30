import { assetUrl } from '../asset-url.js'
import models from './models.generated.json'
import { diagrams } from './diagrams.js'

export const catalog = { ...models }

for (const [id, items] of Object.entries(diagrams)) {
  const model = models[id]
  catalog[id] = { ...model, items: [...items, ...model?.items ?? []], defaultGroup: items[0].group }
}

export function modelFile(entry, group) {
  const file = entry.file ?? entry.files?.[group]
  return file ? assetUrl(file) : undefined
}