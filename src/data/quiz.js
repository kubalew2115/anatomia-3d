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

export function questionPool(module, type, level, items) {
  const eligible = eligibleStructures(items, level)
  if (type === 'theory') return theory.filter((q) => q.module === module && q.level <= level).map((q) => ({
    ...q, level, choices: q.pairs ? shuffle(q.pairs.map((pair, index) => ({ label: pair[1], value: String(index) }))) : undefined,
  }))
  return eligible.map((item) => {
    const distractors = [...new Map(shuffle(eligible.filter((other) => other.id !== item.id && structureLabel(other, level) !== structureLabel(item, level) && (!item.baseName || other.baseName !== item.baseName))).map((other) => [structureLabel(other, level), other])).values()].slice(0, 3)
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