import { useEffect, useMemo, useState } from 'react'
import { ArrowDownToLine, ArrowLeft, ArrowRight, BookOpen, ChevronRight, Crosshair, Eye, EyeOff, Focus, Layers3, Pause, Play, Search, X } from 'lucide-react'
import Viewer from './LazyViewer.jsx'
import { assetUrl } from '../asset-url.js'
import { catalog, modelFile } from '../data/catalog.js'
import { searchKey, levels, modes } from '../data/modules.js'
import { examples } from '../data/examples.js'
import { MatchQuiz, QuestionSession } from './Sessions.jsx'
import { questionPool, shuffle } from '../data/quiz.js'

function useStudy(module, update) {
  useEffect(() => {
    let checkpoint = Date.now()
    const flush = () => {
      const now = Date.now()
      const seconds = Math.floor((now - checkpoint) / 1000)
      checkpoint += seconds * 1000
      if (seconds > 0) update(module, seconds)
    }
    const tick = () => { if (!document.hidden) flush() }
    const visibility = () => {
      if (document.hidden) flush()
      checkpoint = Date.now()
    }
    const timer = setInterval(tick, 15000)
    document.addEventListener('visibilitychange', visibility)
    return () => {
      if (!document.hidden) flush()
      clearInterval(timer)
      document.removeEventListener('visibilitychange', visibility)
    }
  }, [module, update])
}

function InfoPanel({ selected, hidden, isolate, onHide, onIsolate, onClear, items, onSelect, group }) {
  const [query, setQuery] = useState('')
  const term = searchKey(query)
  const results = items.filter((item) => {
    if (!term) return !group || item.group === group
    return searchKey(item.name + ' ' + item.latin + ' ' + item.group).includes(term)
  })

  return <aside className="info-panel">
    <div className="info-top"><div className="info-icon"><BookOpen size={18} /></div><div><strong>Atlas struktur</strong><small>{items.length} opisanych struktur</small></div></div>
    <label className="search-field"><Search size={17} /><input type="search" placeholder="Szukaj struktury…" value={query} onChange={(e) => setQuery(e.target.value)} /></label>
    {selected && <article className="structure-detail">
      <div className="detail-top"><span>{selected.group}</span><button className="icon-button bare" title="Zamknij opis" aria-label="Zamknij opis" onClick={onClear}><X size={16} /></button></div>
      <h2>{selected.name}</h2><em>{selected.latin}</em>
      {[
        ['Położenie', selected.location], ['Budowa', selected.anatomy], [selected.origin ? 'Funkcja i ruch' : 'Funkcja', selected.functionText],
        ['Przyczep początkowy', selected.origin], ['Przyczep końcowy', selected.insertion],
      ].filter(([, value]) => value).map(([label, value]) => <div className="detail-line" key={label}><strong>{label}</strong><p>{value}</p></div>)}
      <div className="detail-actions">
        <button className="button small" onClick={onIsolate}><Focus size={15} />{isolate === selected.id ? 'Zakończ izolację' : 'Izoluj'}</button>
        <button className="button small" onClick={onHide}>{hidden.has(selected.id) ? <Eye size={15} /> : <EyeOff size={15} />}{hidden.has(selected.id) ? 'Pokaż' : 'Ukryj'}</button>
      </div>
    </article>}
    {!selected && <div className="info-empty"><div><Crosshair size={22} /></div><strong>Wybierz strukturę</strong><p>Kliknij na modelu lub wybierz nazwę z listy, aby zobaczyć opis.</p></div>}
    <div className="structure-list" aria-label="Struktury anatomiczne">
      {results.map((item) => <button key={item.id} onClick={() => onSelect(item.id, true)} className={selected?.id === item.id ? 'selected' : ''}>
        <span><strong>{item.name}</strong><small>{item.latin}</small></span>
        {hidden.has(item.id) ? <EyeOff size={14} /> : <ChevronRight size={15} />}
      </button>)}
      {!results.length && <p className="muted list-message">Brak pasujących struktur.</p>}
    </div>
  </aside>
}

function Learn({ module, onInspect, group, setGroup }) {
  const entry = catalog[module.id]
  const groups = useMemo(() => [...new Set(entry.items.map((item) => item.group))], [entry])
  const [selected, setSelected] = useState(null)
  const [hidden, setHidden] = useState(new Set())
  const [isolate, setIsolate] = useState('')
  const [opacity, setOpacity] = useState(1)
  const [surface, setSurface] = useState(true)
  const [deep, setDeep] = useState(true)
  const [context, setContext] = useState(true)
  const [bones, setBones] = useState(false)
  const [skin, setSkin] = useState(false)
  const [animate, setAnimate] = useState(false)
  const [offline, setOffline] = useState('')

  const selectedItem = entry.items.find((item) => item.id === selected)
  const usableGroup = group || groups[0]
  const file = modelFile(entry, bones ? '' : group)
  const groupIds = useMemo(() => new Set(entry.items.filter((item) => item.group === group).map((item) => item.id)), [entry.items, group])
  const example = examples[module.id]?.[usableGroup]?.[1]
  const canAnimate = module.id === 'polaczenia' ? ['Zawiasowy', 'Obrotowy', 'Kulisty', 'Siodełkowy', 'Elipsoidalny', 'Płaski'].includes(usableGroup) : ['Budowa mięśnia', 'Sarkomer', 'Antagoniści'].includes(usableGroup)
  const visible = (id) => (!isolate || id === isolate) && !hidden.has(id)
  const showNode = (data) => {
    if (isolate) return data.structureId === isolate
    if (data.context === 'skin') return skin
    if (data.context === 'skeleton') return bones
    const matches = !group || groupIds.has(data.structureId)
    return (data.context ? context && (!entry.file || !group) : visible(data.structureId) && matches) && (data.deep ? deep : surface)
  }
  const choose = (id, fromList = false) => {
    const item = entry.items.find((value) => value.id === id)
    if (!item) return
    setSelected(id)
    onInspect(module.id, id)
    if (fromList && (!entry.file || group && group !== item.group)) {
      setGroup(item.group)
      setOffline('')
    }
    if (fromList && isolate) setIsolate(id)
    if (fromList && item.deep) {
      setDeep(true)
      setSurface(false)
    } else if (fromList) setSurface(true)
    if (fromList && hidden.has(id)) setHidden((previous) => new Set([...previous].filter((part) => part !== id)))
  }
  const changeGroup = (next) => { setIsolate(''); setSelected(null); setGroup(next); setSurface(true); setDeep(true); setAnimate(false); setOffline('') }
  const reset = () => {
    setGroup(entry.file ? '' : entry.defaultGroup)
    setHidden(new Set())
    setIsolate('')
    setOpacity(1)
    setSurface(true)
    setDeep(true)
    setContext(true)
    setBones(false)
    setSkin(false)
    setSelected(null)
    setAnimate(false)
    setOffline('')
  }
  async function saveOffline() {
    const worker = navigator.serviceWorker?.controller
    if (!worker || !file) {
      setOffline('Zapis offline działa w wersji produkcyjnej.')
      return
    }
    setOffline('Pobieranie…')
    try {
      const channel = new MessageChannel()
      const result = new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error('Przekroczono czas pobierania')), 30000)
        channel.port1.onmessage = ({ data }) => {
          clearTimeout(timer)
          channel.port1.close()
          if (data.ok) resolve()
          else reject(new Error('Błąd zapisu'))
        }
      })
      worker.postMessage({ type: 'cache-model', file }, [channel.port2])
      await result
      setOffline('Dostępny offline')
    } catch { setOffline('Zapis się nie udał. Spróbuj ponownie.') }
  }

  const layers = <div className="layer-fields">
    <strong><Layers3 size={16} /> Warstwy modelu</strong>
    {file && <label><input type="checkbox" checked={context} onChange={(e) => setContext(e.target.checked)} /> Struktury otaczające</label>}
    {['cialo', 'twarz'].includes(module.id) && <>
      <label><input type="checkbox" checked={surface} onChange={(e) => setSurface(e.target.checked)} /> Warstwa powierzchowna</label>
      <label><input type="checkbox" checked={deep} onChange={(e) => setDeep(e.target.checked)} /> Warstwa głęboka</label>
    </>}
    {module.id === 'cialo' && <label><input type="checkbox" checked={bones} onChange={(e) => { setBones(e.target.checked); setOffline('') }} /> Szkielet</label>}
    {entry.skin && <label><input type="checkbox" checked={skin} onChange={(e) => setSkin(e.target.checked)} /> Skóra</label>}
    <label className="slider-label"><span>Przezroczystość</span><input type="range" min="0.15" max="1" step="0.05" value={opacity} onChange={(e) => setOpacity(Number(e.target.value))} /></label>
    {!!hidden.size && <button className="button small" onClick={() => setHidden(new Set())}>Pokaż ukryte</button>}
  </div>

  return <div className="workspace-grid">
    <div className="workspace-main">
      <div className="viewer-toolbar">
        <label className="region-filter">{entry.file ? 'Obszar' : 'Model lub schemat'} <select value={entry.file ? group : usableGroup} onChange={(e) => changeGroup(e.target.value)}>
          {entry.file && <option value="">Wszystkie struktury</option>}
          {groups.map((name) => <option key={name}>{name}</option>)}
        </select></label>
        {!entry.file && canAnimate && <button className="button small" onClick={() => setAnimate(!animate)}>{animate ? <Pause size={15} /> : <Play size={15} />}{animate ? 'Zatrzymaj ruch' : 'Pokaż ruch'}</button>}
      </div>
      <Viewer key={file ?? module.id} module={module.id} file={file} group={usableGroup} state={{ active: selected, visible, opacity }} isolate={isolate || group} showNode={showNode}
        animate={animate && canAnimate} tools={layers} onPick={choose} onReset={reset} title={module.title} />
      {file ? <div className="model-meta">{example && <span>{example}{canAnimate ? ' · Ruch poglądowy' : ''}</span>}<a href={assetUrl('models/ATTRIBUTION.md')} target="_blank" rel="noreferrer">Źródła i licencje modeli</a><button className="text-button" onClick={saveOffline}><ArrowDownToLine size={14} />{offline || 'Zapisz offline'}</button></div> :
        <p className="model-meta">Schemat edukacyjny. Proporcje i amplitudy ruchu są uproszczone.</p>}
      {!!entry.missing?.length && <details className="missing"><summary>Zakres modelu · brakujące struktury ({entry.missing.length})</summary><p>{entry.missing.join(', ')}.</p></details>}
    </div>
    <InfoPanel {...{ selected: selectedItem, hidden, isolate, items: entry.items, group }} onSelect={choose} onClear={() => { setSelected(null); setIsolate('') }}
      onIsolate={() => {
        if (hidden.has(selected)) setHidden(new Set([...hidden].filter((id) => id !== selected)))
        setIsolate(isolate === selected ? '' : selected)
      }}
      onHide={() => {
        const next = new Set(hidden)
        if (next.has(selected)) next.delete(selected)
        else next.add(selected)
        setHidden(next)
        if (isolate === selected) setIsolate('')
      }} />
  </div>
}

export default function Learning({ module, back, onComplete, onInspect, onStudy, initialMode }) {
  const [mode, setMode] = useState(initialMode ?? 'learn')
  const [level, setLevel] = useState(0)
  const [run, setRun] = useState(0)
  const [running, setRunning] = useState(false)
  const [questions, setQuestions] = useState([])
  useStudy(module.id, onStudy)
  const entry = catalog[module.id]
  const [group, setGroup] = useState(entry.file ? '' : entry.defaultGroup)
  const regional = entry.include || !!examples[module.id]
  const [quizGroup, setQuizGroup] = useState('')
  const region = regional && mode !== 'theory' ? quizGroup : ''
  const items = region ? entry.items.filter(item => item.group === region) : entry.items
  const minimum = Math.min(...items.map(item => item.level ?? 0))
  const difficulty = Math.max(level, minimum)
  function start() {
    if (mode !== 'match') setQuestions(shuffle(questionPool(module.id, mode, difficulty, entry.items, region)).slice(0, mode === 'theory' ? 12 : 8))
    setRun((previous) => previous + 1)
    setRunning(true)
  }

  function complete(results, seconds) {
    onComplete({ modules: [module.id], mode, level: difficulty, results, seconds })
  }

  return <div className="content-inner">
    <button className="breadcrumb" onClick={back}><ArrowLeft size={15} /> Moduły <ChevronRight size={13} /> <span>{module.title}</span></button>
    <div className="page-heading"><div><h1>{module.title}</h1><p>{module.description}</p></div></div>
    <div className="mode-tabs" role="tablist" aria-label="Tryb modułu">
      {modes.map((item) => <button role="tab" aria-selected={mode === item.id} className={mode === item.id ? 'active' : ''} key={item.id} onClick={() => { if (mode === 'learn') setQuizGroup(group ?? ''); setMode(item.id); setRunning(false) }}>{item.title}</button>)}
    </div>
    {mode === 'learn' ? <Learn group={group} setGroup={setGroup} module={module} onInspect={onInspect} /> : !running ? <section className="session-intro panel">
      <div className="info-icon"><Crosshair size={22} /></div><h2>{modes.find((item) => item.id === mode).title}</h2>
      <p>{{
        match: 'Wybierz nazwę i kliknij właściwy element. Możesz też przeciągnąć nazwę bezpośrednio na model.',
        point: 'Przeczytaj polecenie i znajdź właściwą strukturę na modelu.',
        recognize: 'Rozpoznaj wyróżnioną strukturę. Wybierz odpowiedź lub wpisz nazwę.',
        theory: 'Sprawdź budowę, położenie i działanie struktur.',
      }[mode]}</p>
      {regional && mode !== 'theory' && <label>Obszar <select value={region} onChange={event => setQuizGroup(event.target.value)}>
        <option value="">Wszystkie struktury</option>
        {[...new Set(entry.items.map(item => item.group))].map(name => <option key={name}>{name}</option>)}
      </select></label>}
      <label>Poziom trudności <select value={difficulty} onChange={(event) => setLevel(Number(event.target.value))}>{levels.map((text, i) => <option key={text} value={i} disabled={i < minimum}>{text}</option>)}</select></label>
      <button className="button primary" onClick={start}>Rozpocznij <ArrowRight size={16} /></button>
    </section> : mode === 'match' ? <MatchQuiz key={run} module={module} entry={{ ...entry, items }} level={difficulty} onComplete={complete} onRestart={start} /> :
      <QuestionSession key={run} questions={questions} onComplete={complete} onRestart={start} />}
  </div>
}