import { eligibleStructures, searchKey, structureLabel } from './modules.js'
import { theory } from './questions.js'

export function shuffle(values) {
  const ordered = [...values]
  for (let i = ordered.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[ordered[i], ordered[j]] = [ordered[j], ordered[i]]
  }
  return ordered
}

export function sameStructure(target, answer, level) {
  return !!answer && (target.id === answer.id || (level === 0 && target.baseName && target.baseName === answer.baseName))
}

export function knownName(target, answer, level) {
  const terms = [target.name, target.latin, ...(target.latinAliases ?? []), ...(level === 0 ? [target.baseName, target.baseLatin] : [])]
  const shortLatin = terms.map((value) => value?.replace(/^musculus /i, ''))
  return Boolean(answer.trim() && [...terms, ...shortLatin].some((value) => value && searchKey(value) === searchKey(answer)))
}

export function questionPool(module, type, level, items, region) {
  const eligible = eligibleStructures(items, level)
  if (type === 'theory') return theory.filter((q) => q.module === module && q.level <= level).map((q) => ({
    ...q, level, choices: q.pairs ? shuffle(q.pairs.map((pair, index) => ({ label: pair[1], value: String(index) }))) : undefined,
  }))
  const groups = new Map()
  for (const item of eligible) {
    if (!groups.has(item.group)) groups.set(item.group, [])
    groups.get(item.group).push(item)
  }
  const targets = region ? groups.get(region) ?? [] : eligible
  return targets.map((item) => {
    const alternatives = new Map()
    const collect = (pool) => {
      for (const other of shuffle(pool)) {
        const label = structureLabel(other, level)
        if (label === structureLabel(item, level) || (item.baseName && item.baseName === other.baseName)) continue
        alternatives.set(label, other)
        if (alternatives.size === 3) break
      }
    }
    if (type === 'recognize') {
      collect(groups.get(item.group))
      if (alternatives.size < 3) collect(eligible)
    }
    const distractors = [...alternatives.values()]
    return {
      id: module + '-' + type + '-' + item.id, module, type, level, target: item.id, item,
      prompt: type === 'recognize' ? 'Jak nazywa się wyróżniona struktura?' : type === 'match' ? 'Przyporządkuj nazwę do struktury.' : 'Wskaż na modelu: ' + structureLabel(item, level),
      choices: shuffle([item, ...distractors].map((other) => ({ label: structureLabel(other, level), value: other.id }))),
      explanation: item.name + '. ' + item.location,
    }
  }).filter((q) => type !== 'recognize' || q.choices.length === 4)
}

export function sampleExam(pool, count) {
  const groups = new Map()
  for (const question of shuffle(pool)) {
    if (!groups.has(question.module)) groups.set(question.module, [])
    groups.get(question.module).push(question)
  }
  const queues = shuffle([...groups.values()])
  const selected = []
  while (selected.length < Math.min(count, pool.length)) {
    for (const queue of queues) {
      const question = queue.pop()
      if (question) selected.push(question)
      if (selected.length === count) break
    }
  }
  return shuffle(selected)
}

export function record(question, correct, selected, expected) {
  return { question, structure: question.target, correct, selected, expected, explanation: question.explanation, module: question.module }
}