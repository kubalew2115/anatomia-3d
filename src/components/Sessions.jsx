import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ArrowRight, Check, CircleAlert, Clock3, Grip, RotateCcw, Trophy, X } from 'lucide-react'
import Viewer from './LazyViewer.jsx'
import { catalog, modelFile } from '../data/catalog.js'
import { eligibleStructures, modules, structureLabel } from '../data/modules.js'
import { duration, percent } from '../data/progress.js'
import { knownName, record, sameStructure, shuffle } from '../data/quiz.js'

const emptySet = new Set()
const always = () => true
const unanswered = 'Brak odpowiedzi'

function useNameDrag(bridge, choose, drop, format) {
  const pendingRef = useRef(null)
  const [ghost, setGhost] = useState(null)
  const props = (item) => ({
    onClick(event) {
      if (event.detail === 0) choose(item)
    },
    onPointerDown(event) {
      if (event.button !== 0 || !event.isPrimary) return
      choose(item)
      event.currentTarget.setPointerCapture(event.pointerId)
      pendingRef.current = { id: event.pointerId, item, x: event.clientX, y: event.clientY, moved: false }
    },
    onPointerMove(event) {
      const pending = pendingRef.current
      if (pending?.id !== event.pointerId) return
      if (Math.hypot(event.clientX - pending.x, event.clientY - pending.y) > 7) pending.moved = true
      if (pending.moved) setGhost({ name: format(item), x: event.clientX, y: event.clientY })
    },
    onPointerUp(event) {
      const pending = pendingRef.current
      if (pending?.id !== event.pointerId) return
      if (pending.moved) {
        const id = bridge.current?.(event.clientX, event.clientY)
        if (id) drop(id, pending.item)
      }
      pendingRef.current = null
      setGhost(null)
    },
    onPointerCancel() {
      pendingRef.current = null
      setGhost(null)
    },
  })
  return { props, pendingRef, ghost }
}

function DragGhost({ item }) {
  return item ? <span className="drag-ghost" style={{ left: item.x + 10, top: item.y + 10 }}>{item.name}</span> : null
}

function formatCorrect(question) {
  if (question.item) return question.item.name + ' · ' + question.item.latin
  if (question.pairs) return question.pairs.map(([subject, match]) => subject + ' – ' + match).join('; ')
  if (question.options) return question.answer.map((index) => question.options[index]).join(', ')
  return catalog[question.module].items.find((item) => item.id === question.target)?.name
}

function ModelQuestion({ question, active, wrong, completed = emptySet, bridge, dragBridge, onPick, requireTarget, style = '', challengeItems }) {
  const entry = catalog[question.module]
  const target = entry.items.find((item) => item.id === question.target)
  const [surfaceOverride, setSurface] = useState(null)
  const surface = surfaceOverride ?? !target?.deep
  const [contextOverride, setContext] = useState(null)
  const joint = question.module === 'polaczenia' && !!target?.source
  const context = contextOverride ?? (joint || !!target && ['Budowa mięśnia', 'Antagoniści', 'Więzozrost', 'Chrząstkozrost', 'Szew czaszki', 'Szwy sklepienia czaszki'].includes(target.group))
  const [opacity, setOpacity] = useState(1)

  const group = target?.group ?? entry.items[0]?.group
  const file = modelFile(entry, group)
  const challengeIds = useMemo(() => challengeItems && new Set(challengeItems.map((item) => item.id)), [challengeItems])
  const specialSkull = ['ethmoid', 'sphenoid', 'palatine', 'vomer', 'concha', 'lacrimal'].some((name) => target?.source?.includes(name))
  const showNode = useCallback((data) => {
    if (data.context) return context && data.context !== 'skin' && data.context !== 'skeleton' && (!data.deep || !surface)
    // A transparent capsule still intercepts rays aimed at the structures within.
    if (joint && data.alpha < 1 && data.structureId !== target.id && !target.name.startsWith('Torebka')) return false
    if (challengeIds && !context && !challengeIds.has(data.structureId)) return false
    if (!challengeIds && !context && question.module === 'czaszka' && requireTarget && specialSkull) {
      const structure = entry.items.find((item) => item.id === data.structureId)
      if (structure?.level === 0 && structure.id !== target.id) return false
    }
    return surface || data.deep || !target?.deep || data.structureId === target.id
  }, [challengeIds, context, joint, entry.items, question.module, requireTarget, specialSkull, surface, target])
  const layers = <div className="layer-fields">
    <strong>Warstwy modelu</strong>
    {file && <label><input type="checkbox" checked={context} onChange={(event) => setContext(event.target.checked)} /> Pozostałe struktury</label>}
    {target?.deep && <label><input type="checkbox" checked={surface} onChange={(event) => setSurface(event.target.checked)} /> Warstwa powierzchowna</label>}
    <label className="slider-label"><span>Przezroczystość</span><input type="range" min="0.15" max="1" step=".05" value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} /></label>
  </div>
  return <div className={style}><Viewer key={file ?? question.module} module={question.module} file={file} group={group} state={{ active, wrong, completed, visible: always, opacity }}
    isolate={!!entry.files} showNode={showNode} title="Model do zadania" bridge={bridge} dragBridge={dragBridge} onPick={onPick} tools={layers}
    onReset={() => { setSurface(null); setContext(null); setOpacity(1) }} /></div>
}

function ProgressStrip({ current, total, errors, timeLeft }) {
  return <div className="quiz-progress">
    <div className="quiz-count"><b><Check size={16} /> {current} / {total}</b><span><X size={16} /> {errors} {errors === 1 ? 'błąd' : 'błędów'}</span>
      {timeLeft !== undefined && <span><Clock3 size={16} /> {duration(timeLeft)}</span>}</div>
    <progress aria-label="Postęp quizu" value={current} max={total || 1} />
  </div>
}

export function Result({ results, seconds, restart, retry, misses }) {
  const correct = results.filter((entry) => entry.correct).length
  const total = results.length
  const score = percent(correct, misses !== undefined ? total + misses : total)
  const topics = [...new Set(results.filter((entry) => !entry.correct).map((entry) => {
    const module = modules.find((item) => item.id === entry.module)?.title
    return entry.question.item?.group ? module + ' · ' + entry.question.item.group : module
  }))]
  return <section className="panel result">
    <div className="score-ring" style={{ '--score': score + '%' }}><div><Trophy size={21} /><strong>{score}%</strong></div></div>
    <h2>Wynik sesji</h2>
    <div className="result-summary"><span><Check size={16} /> {correct} poprawnych / {total}</span><span><X size={16} /> {misses ?? total - correct} błędów</span><span><Clock3 size={16} /> {duration(seconds)}</span></div>
    {!!topics.length && <p className="review-topics"><b>Do powtórzenia</b> {topics.join(', ')}</p>}
    <div className="result-actions">
      {retry && topics.length > 0 && <button className="button primary" onClick={retry}>Powtórz błędne <ArrowRight size={16} /></button>}
      <button className="button" onClick={restart}><RotateCcw size={16} /> Nowa sesja</button>
    </div>
    <details className="result-review"><summary>Odpowiedzi i wyjaśnienia</summary>
      {results.map((result, index) => <article key={result.question.id + ':' + index}>
        {result.correct ? <Check size={17} className="green" /> : <X size={17} className="red" />}
        <div><strong>{result.question.prompt}</strong><p>Twoja odpowiedź: {result.selected}</p><p>Poprawna odpowiedź: {result.expected}</p><p>{result.explanation}</p></div>
      </article>)}
    </details>
  </section>
}

export function MatchQuiz({ module, entry, level, onComplete, onRestart }) {
  const [items] = useState(() => shuffle(eligibleStructures(entry.items, level)).slice(0, 8))
  const [active, setActive] = useState(null)
  const [lastGroup, setLastGroup] = useState(items[0])
  const [solved, setSolved] = useState(new Set())
  const [wrong, setWrong] = useState(null)
  const [results, setResults] = useState([])
  const [ended, setEnded] = useState(null)
  const bridge = useRef(null)
  const wrongTimer = useRef(null)
  const [start] = useState(Date.now)
  const question = { module: module.id, target: active?.id ?? lastGroup?.id, level }
  const choose = useCallback((item) => { setActive(item); setLastGroup(item) }, [])

  useEffect(() => () => clearTimeout(wrongTimer.current), [])

  const answer = useCallback((structureId, chosen = active) => {
    if (!chosen || ended !== null || solved.has(chosen.id)) return
    const hit = entry.items.find((item) => item.id === structureId)
    if (!hit) return
    const correct = sameStructure(chosen, hit, level)
    const current = { module: module.id, level, id: 'match-' + chosen.id, target: chosen.id, item: chosen,
      prompt: 'Przyporządkuj: ' + structureLabel(chosen, level), explanation: chosen.location }
    const updated = [...results, record(current, correct, hit.name, chosen.name)]
    setResults(updated)
    if (!correct) {
      setWrong(hit.id)
      clearTimeout(wrongTimer.current)
      wrongTimer.current = setTimeout(() => setWrong(null), 550)
      return
    }
    setWrong(null)
    const next = new Set([...solved, chosen.id, hit.id])
    setSolved(next)
    setActive(null)
    if (items.every((item) => next.has(item.id))) {
      const seconds = Math.round((Date.now() - start) / 1000)
      setEnded(seconds)
      onComplete(updated, seconds)
    }
  }, [active, ended, entry.items, items, level, module.id, onComplete, results, solved, start])

  const drag = useNameDrag(bridge, choose, answer, (item) => structureLabel(item, level))
  const correctCount = items.filter((item) => solved.has(item.id)).length
  const errors = results.filter((entry) => !entry.correct).length
  if (ended !== null) {
    const final = items.map((item) => results.findLast((value) => value.structure === item.id && value.correct)).filter(Boolean)
    return <Result results={final} seconds={ended} restart={onRestart} misses={errors} />
  }
  if (!items.length) return <p className="panel">Brak dostępnych struktur na tym poziomie.</p>

  const allowed = entry.file ? entry.items.filter((item) => item.level <= level) : undefined
  return <section className="quiz-area">
    <ProgressStrip current={correctCount} total={items.length} errors={errors} />
    <ModelQuestion question={question} active={null} wrong={wrong} completed={solved} bridge={bridge} dragBridge={drag.pendingRef} onPick={answer} challengeItems={allowed} />
    <div className="quiz-tray"><strong>{active ? 'Wskaż: ' + structureLabel(active, level) : 'Wybierz lub przeciągnij nazwę'}</strong>
      <div className="name-chips">
        {items.filter((item) => !solved.has(item.id)).map((item) => <button key={item.id} className={item.id === active?.id ? 'selected' : ''} aria-pressed={item.id === active?.id}
          {...drag.props(item)}><Grip size={14} />{structureLabel(item, level)}</button>)}
      </div>
      <p className="quiz-status" role="status">{wrong ? 'Spróbuj ponownie.' : level === 0 && active ? 'Podpowiedź: ' + active.location : ' '}</p>
    </div>
    <DragGhost item={drag.ghost} />
  </section>
}

function Question({ question, feedback, onCheck, onNext, final }) {
  const [typed, setTyped] = useState(false)
  const [input, setInput] = useState('')
  const [selected, setSelected] = useState([])
  const [matched, setMatched] = useState({})
  const [hit, setHit] = useState(null)
  const [matchReady, setMatchReady] = useState(false)
  const bridge = useRef(null)
  const entry = catalog[question.module]
  const spatial = ['recognize', 'point', 'section', 'match'].includes(question.type)
  const point = ['point', 'section', 'match'].includes(question.type)
  const target = entry.items.find((item) => item.id === question.target)
  const options = question.choices ?? question.options?.map((label, index) => ({ label, value: String(index) }))
  const multiple = question.type === 'multi'
  const matching = question.type === 'match'
  const drag = useNameDrag(bridge, () => setMatchReady(true), setHit, (item) => structureLabel(item, question.level))
  const ready = point ? !!hit : question.pairs ? Object.keys(matched).length === question.pairs.length : typed ? !!input.trim() : !!selected.length
  const setChoice = (value) => setSelected(multiple ? selected.includes(value) ? selected.filter((item) => item !== value) : [...selected, value] : [value])
  const check = () => {
    const expected = formatCorrect(question)
    if (point) {
      const item = entry.items.find((value) => value.id === hit)
      return onCheck(record(question, sameStructure(target, item, question.level), item.name, expected))
    }
    if (typed) return onCheck(record(question, knownName(target, input, question.level), input.trim(), expected))
    if (question.pairs) {
      const values = question.pairs.map((_, index) => matched[index])
      const answer = question.pairs.map(([name], index) => name + ' – ' + question.pairs[values[index]][1]).join('; ')
      return onCheck(record(question, values.every((value, index) => value === String(index)), answer, expected))
    }
    const correct = target ? selected[0] === target.id : selected.length === question.answer.length && selected.every((value) => question.answer.includes(value))
    return onCheck(record(question, correct, selected.map((value) => options.find((item) => item.value === value).label).join(', '), expected))
  }

  return <section className="question-layout">
    <div className="question-head"><span>{modules.find((item) => item.id === question.module)?.title}</span><h2>{question.prompt}</h2></div>
    {spatial && <ModelQuestion question={question} active={question.type === 'recognize' ? question.target : feedback ? null : hit} wrong={feedback && !feedback.correct ? hit : null}
      completed={feedback ? new Set([target.id]) : emptySet} requireTarget={true} bridge={bridge} dragBridge={drag.pendingRef} onPick={point && !feedback && (!matching || matchReady) ? setHit : undefined} />}
    <form className="quiz-tray question-tray" onSubmit={(event) => { event.preventDefault(); if (feedback) onNext(); else if (ready) check() }}>
      {question.type === 'recognize' && !feedback && <div className="segmented">
        <button type="button" className={!typed ? 'active' : ''} onClick={() => setTyped(false)}>Cztery odpowiedzi</button>
        <button type="button" className={typed ? 'active' : ''} onClick={() => setTyped(true)}>Wpisz nazwę</button>
      </div>}
      {typed ? <label className="typed-answer">Nazwa po polsku lub łacinie<input value={input} onChange={(event) => setInput(event.target.value)} disabled={!!feedback} /></label> :
        question.pairs ? <div className="pair-options">{question.pairs.map(([name], index) => <label key={name}>{name}
          <select disabled={!!feedback} value={matched[index] ?? ''} onChange={(event) => {
            const next = { ...matched }
            if (event.target.value) next[index] = event.target.value
            else delete next[index]
            setMatched(next)
          }}>
            <option value="">Wybierz pojęcie</option>
            {question.choices.map(({ value, label }) => <option key={value} value={value} disabled={Object.entries(matched).some(([other, used]) => Number(other) !== index && used === value)}>{label}</option>)}
          </select></label>)}</div> :
          !point && <div className="quiz-options">{options.map(({ label, value }, index) => <button type="button" key={value} className={selected.includes(value) ? 'selected' : ''} aria-pressed={selected.includes(value)}
            disabled={!!feedback} onClick={() => setChoice(value)}><b>{String.fromCharCode(65 + index)}</b><span>{label}</span></button>)}</div>}
      {matching && !feedback && <div className="name-chips">
        <button type="button" className={matchReady ? 'selected' : ''} aria-pressed={matchReady} {...drag.props(target)}><Grip size={14} />{structureLabel(target, question.level)}</button>
      </div>}
      {point && !feedback && <p className="muted">{hit ? 'Struktura wybrana. Zatwierdź odpowiedź.' : matching && !matchReady ? 'Wybierz lub przeciągnij nazwę.' : 'Dotknij struktury na modelu.'}</p>}
      <DragGhost item={drag.ghost} />
      {target && !feedback && question.level === 0 && <p className="muted">Podpowiedź: {target.location}</p>}
      {feedback && <div className={'feedback ' + (feedback.correct ? 'correct' : 'incorrect')} role="status">
        {feedback.correct ? <Check size={19} /> : <CircleAlert size={19} />}<div><strong>{feedback.correct ? 'Poprawna odpowiedź' : 'Poprawna odpowiedź: ' + feedback.expected}</strong><p>{feedback.explanation}</p></div>
      </div>}
      <button className="button primary" type="submit" disabled={!ready && !feedback}>{feedback ? final ? 'Zobacz wynik' : 'Następne pytanie' : 'Sprawdź odpowiedź'} <ArrowRight size={16} /></button>
    </form>
  </section>
}

export function QuestionSession({ questions, onComplete, onRestart, limit = 0, onRetry }) {
  const [start] = useState(Date.now)
  const [now, setNow] = useState(start)
  const [results, setResults] = useState([])
  const [index, setIndex] = useState(0)
  const [ended, setEnded] = useState(null)
  const finished = useRef(false)
  const elapsed = Math.floor((now - start) / 1000)
  const left = Math.max(0, limit - elapsed)
  const feedback = results[index]
  const finish = useCallback((final) => {
    if (finished.current) return
    finished.current = true
    const seconds = Math.round((Date.now() - start) / 1000)
    setEnded({ final, seconds })
    onComplete(final, seconds)
  }, [onComplete, start])

  useEffect(() => {
    if (!limit || ended) return undefined
    const timer = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(timer)
  }, [limit, ended])

  useEffect(() => {
    if (limit && left === 0 && questions.length) {
      finish([...results, ...questions.slice(results.length).map((question) =>
        record(question, false, unanswered, formatCorrect(question)))])
    }
  }, [finish, left, limit, questions, results])

  if (ended) return <Result results={ended.final} seconds={ended.seconds} restart={onRestart}
    retry={onRetry && (() => onRetry(ended.final.filter((item) => !item.correct).map((item) => item.question)))} />
  if (!questions.length) return <div className="panel empty-panel"><p>Brak pytań dla tego poziomu.</p><button className="button" onClick={onRestart}>Wróć</button></div>
  return <section className="quiz-area">
    <ProgressStrip current={results.length} total={questions.length} errors={results.filter((entry) => !entry.correct).length} timeLeft={limit ? left : undefined} />
    <Question key={questions[index].id} question={questions[index]} feedback={feedback} final={index + 1 === questions.length}
      onCheck={(entry) => { if (!feedback) setResults((previous) => previous.length > index ? previous : [...previous, entry]) }}
      onNext={() => { if (index + 1 === questions.length) finish(results); else setIndex(index + 1) }} />
  </section>
}