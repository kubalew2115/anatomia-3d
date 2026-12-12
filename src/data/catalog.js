import { assetUrl } from '../asset-url.js'
import models from './models.generated.json'
import { exampleFiles } from './examples.js'
import { diagrams } from './diagrams.js'

export const catalog = { ...models }

for (const [id, entry] of Object.entries(models)) {
  if (entry.include) catalog[id] = { ...entry, items: [...entry.items, ...entry.include.flatMap(key => models[key].items)] }
}

for (const [id, items] of Object.entries(diagrams)) {
  const model = models[id]
  catalog[id] = { ...model, files: { ...model.files, ...exampleFiles(id) }, items: [...model.items, ...items], defaultGroup: model.items[0].group }
}

export function modelFile(entry, group) {
  const file = entry.files?.[group] ?? entry.file
  return file ? assetUrl(file) : undefined
}