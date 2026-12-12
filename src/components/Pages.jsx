import { useMemo, useState } from 'react'
import { ArrowRight, BookOpen, Check, ChevronRight, ClipboardList, Clock3, Layers3, Target, Trophy } from 'lucide-react'
import { categories, modules, levels } from '../data/modules.js'
import { catalog } from '../data/catalog.js'
import { duration, learned, percent } from '../data/progress.js'
import { questionPool, sampleExam } from '../data/quiz.js'
import { assetUrl } from '../asset-url.js'
import { QuestionSession } from './Sessions.jsx'

export function Specimen({ id }) {
  return <span className={'module-art art-' + id} aria-hidden="true">
    <img src={assetUrl('models/' + id + '.webp')} alt="" />
  </span>
}

export function AnatomyIcon({ type, size = 27 }) {
  const shapes = {
    skull: <><path d="M5 15a8 8 0 1 1 14 0c-1 1-2 1.5-2 3v2H7v-2c0-1.5-1-2-2-3Z" /><circle cx="9" cy="12" r="1.3"/><circle cx="15" cy="12" r="1.3"/><path d="M12 15v1m-2 2v2m4-2v2"/></>,
    spine: <><path d="M9 3c3 1 4 3 4 5 0 3-3 4-3 7 0 2 1 4 4 6"/><path d="m7 5 6-1m-4 4 6-1m-6 4 6 1m-7 3 5 1m-3 3 5-1"/></>,
    joint: <><path d="M8 2v6c0 2 1 3.5 2.5 4.5a2.5 2.5 0 0 0 2.5-4V2M16 22v-6c0-2-1-3.5-2.5-4.5a2.5 2.5 0 0 0-2.5 4V22"/><path d="M5 9c-1.5 2.5-1 5 1 7m13-8c2 2 2 5 1 7"/></>,
    fiber: <><path d="M3 16c3 0 3-5 7-8 4-3 7-1 11-4-2 4-1 7-5 11-3 3-8 2-11 5"/><path d="M8 15c3-1 6-4 9-7m-6 9c3-1 5-3 7-6"/></>,
    body: <><circle cx="12" cy="4" r="2"/><path d="m5 13 3-5h8l3 5m-8-4-1 6-2 6m5-12 1 6 2 6m-6-7h4"/></>,
    face: <><path d="M19 10c0 5-3 11-7 11s-7-6-7-11a7 7 0 1 1 14 0Z"/><path d="M8 10h2m4 0h2m-4 1-1 4h2m-3 2h4"/></>,
  }
  return <svg width={size} height={size} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round">{shapes[type]}</svg>
}

export function Home({ progress, navigate }) {
  const attempts = progress.attempts.length
  const mastery = modules.filter((item) => learned(progress, item.id, catalog[item.id].items) === 100).length
  return <div className="content-inner home">
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-copy">
        <p className="hero-kicker">Interaktywny atlas człowieka</p>
        <h1 id="home-title">Anatomia 3D <em>z każdej strony.</em></h1>
        <p className="hero-description">Obracaj modele, odkrywaj budowę ciała i sprawdzaj swoją wiedzę w quizach.</p>
        <div className="hero-actions">
          <button className="button primary" onClick={() => navigate('czaszka')}>Otwórz atlas <ArrowRight size={17} /></button>
          <button className="hero-link" onClick={() => navigate('egzamin')}>Przejdź do egzaminu <ArrowRight size={15} /></button>
        </div>
      </div>
      <div className="hero-art">
        <button className="specimen specimen-spine" onClick={() => navigate('kregoslup')} aria-label="Otwórz model kręgosłupa">
          <img src={assetUrl('models/kregoslup.webp')} alt="" width={350} height={690} />
          <span>Kręgosłup</span>
        </button>
        <button className="specimen specimen-skull" onClick={() => navigate('czaszka')} aria-label="Otwórz model czaszki">
          <img src={assetUrl('models/czaszka.webp')} alt="" width={425} height={556} />
          <span>Czaszka</span>
        </button>
        <span className="hero-orbit" aria-hidden="true" />
      </div>
    </section>
    <section className="home-library" id="moduly" aria-labelledby="module-title">
      <div className="section-heading"><div><h2 id="module-title">Moduły nauki</h2><p>Wybierz obszar, który chcesz poznać.</p></div><span>{mastery} / {modules.length} ukończonych</span></div>
      {categories.map(({ title, items }) => <section className="module-shelf" key={title}>
        <h3 className="category-title">{title}</h3>
        <div className="module-grid">
          {items.map(item => {
            const value = learned(progress, item.id, catalog[item.id].items)
            return <button className={'module-card accent-' + item.color} key={item.id} onClick={() => navigate(item.id)}>
              <div className="module-card-top">
                <Specimen id={item.id} />
                <span className="module-arrow"><ArrowRight size={17} /></span>
              </div>
              <h4>{item.title}</h4><p>{item.description}</p>
              <div className="card-progress"><progress value={value} max="100" aria-label={'Postęp · ' + item.title} /><span>{value}%</span></div>
            </button>
          })}
        </div>
      </section>)}
      {attempts > 0 && <button className="history-link" onClick={() => navigate('statystyki')}>Historia quizów ({attempts}) <ChevronRight size={16} /></button>}
    </section>
    <footer className="home-footer"><span>Anatomia 3D</span><a href={assetUrl('models/ATTRIBUTION.md')} target="_blank" rel="noreferrer">Źródła i licencje</a></footer>
  </div>
}

const kinds = [
  ['match', 'Przyporządkowanie nazw'],
  ['recognize', 'Rozpoznanie struktury'],
  ['point', 'Wskazanie struktury'],
  ['theory', 'Pytania teoretyczne'],
]

export function Exam({ onComplete }) {
  const [selected, setSelected] = useState(['czaszka'])
  const [types, setTypes] = useState(['theory', 'point'])
  const [level, setLevel] = useState(0)
  const [count, setCount] = useState(10)
  const [minutes, setMinutes] = useState(0)
  const [run, setRun] = useState(null)
  const [key, setKey] = useState(0)
  const pool = useMemo(() => selected.flatMap((module) => {
    const items = catalog[module].items.filter(item => !catalog[module].include?.some(id => selected.includes(id) && catalog[id].items.includes(item)))
    return types.flatMap((type) => questionPool(module, type, level, items))
  }), [selected, types, level])
  const toggle = (values, setter, value) => setter(values.includes(value) ? values.filter((item) => item !== value) : [...values, value])
  const start = (questions, limit) => { setRun({ questions, limit }); setKey(key + 1) }
  const requested = Math.min(count || 1, pool.length)
  return <div className="content-inner">
    <div className="page-heading"><div><h1>Egzamin</h1><p>Ułóż zestaw pytań z wybranych modułów i sprawdź swoją wiedzę.</p></div></div>
    {run ? <QuestionSession key={key} questions={run.questions} limit={run.limit} onRestart={() => setRun(null)} onRetry={(wrong) => start(wrong, 0)}
      onComplete={(results, seconds) => onComplete({ mode: 'exam', modules: [...new Set(results.map((item) => item.module))], level, results, seconds })} /> :
      <form className="exam-grid" onSubmit={(event) => { event.preventDefault(); if (requested > 0) start(sampleExam(pool, requested), minutes * 60) }}>
        <div className="panel form-panel"><h2><BookOpen size={21} /> Moduły</h2>
          <div className="choice-grid">{modules.map((module) => <label key={module.id} className={selected.includes(module.id) ? 'checked' : ''}>
            <input type="checkbox" checked={selected.includes(module.id)} onChange={() => toggle(selected, setSelected, module.id)} /><AnatomyIcon type={module.icon} size={20} />{module.title}</label>)}</div>
          <h2><Layers3 size={21} /> Rodzaje pytań</h2>
          <div className="choice-grid">{kinds.map(([id, title]) => <label key={id} className={types.includes(id) ? 'checked' : ''}>
            <input type="checkbox" checked={types.includes(id)} onChange={() => toggle(types, setTypes, id)} />{title}</label>)}</div>
        </div>
        <div className="panel form-panel exam-settings"><h2><ClipboardList size={21} /> Ustawienia</h2>
          <label>Poziom trudności<select value={level} onChange={(event) => setLevel(Number(event.target.value))}>{levels.map((item, index) => <option key={item} value={index}>{item}</option>)}</select></label>
          <label>Liczba pytań<input type="number" min="1" max={Math.max(1, pool.length)} value={count === '' ? '' : Math.max(1, requested)} onChange={(event) => setCount(event.target.value === '' ? '' : Math.max(1, Math.min(Number(event.target.value), pool.length)))} /></label>
          <label>Limit czasu (min) <input type="number" min="0" max="180" value={minutes === '' ? '' : minutes} onChange={(event) => setMinutes(event.target.value === '' ? '' : Number(event.target.value))} /><small>0 oznacza egzamin bez limitu.</small></label>
          <p className="muted">Dostępne pytania: {pool.length}</p>
          <button className="button primary" type="submit" disabled={!requested}>Rozpocznij egzamin <ArrowRight size={16} /></button>
        </div>
      </form>}
  </div>
}

function score(attempt) {
  return percent(attempt.results.filter((item) => item.correct).length, attempt.results.length)
}

export function Statistics({ progress, navigate }) {
  const attempts = progress.attempts
  const totalSeconds = Object.values(progress.study).reduce((sum, value) => sum + value, 0) + attempts.filter((attempt) => attempt.mode === 'exam').reduce((sum, attempt) => sum + attempt.seconds, 0)
  const all = attempts.flatMap((value) => value.results)
  const mistakes = new Map()
  const mastered = new Map()
  for (const entry of all) {
    const name = entry.question.item?.name ?? entry.question.prompt
    if (!entry.correct) mistakes.set(name, (mistakes.get(name) ?? 0) + 1)
    if (entry.structure) {
      if (entry.correct) mastered.set(entry.structure, entry.expected)
      else mastered.delete(entry.structure)
    }
  }
  const frequent = [...mistakes].sort((a, b) => b[1] - a[1]).slice(0, 8)
  const overall = percent(modules.reduce((sum, item) => sum + catalog[item.id].items.filter((part) => progress.inspected[item.id]?.includes(part.id)).length, 0),
    modules.reduce((sum, item) => sum + catalog[item.id].items.length, 0))
  const persistLabels = { match: 'Przyporządkuj', recognize: 'Rozpoznaj', point: 'Wskaż', theory: 'Teoria', exam: 'Egzamin' }
  return <div className="content-inner">
    <div className="page-heading"><div><h1>Statystyki</h1><p>Śledź postępy atlasu, wyniki quizów i zagadnienia do powtórzenia.</p></div></div>
    <div className="metrics">
      {[[Clock3, 'Czas nauki', duration(totalSeconds)], [Check, 'Poprawne odpowiedzi', all.filter((entry) => entry.correct).length], [Trophy, 'Najlepszy wynik', attempts.length ? Math.max(...attempts.map(score)) + '%' : '—'], [Target, 'Postęp ogólny', overall + '%']].map(([Icon, title, value]) =>
        <div className="panel metric" key={title}><Icon size={21} /><strong>{value}</strong><span>{title}</span></div>)}
    </div>
    <div className="stats-grid">
      <section className="panel stats-panel"><h2>Postęp w modułach</h2><div className="chart">
        {modules.map((module) => {
          const value = learned(progress, module.id, catalog[module.id].items)
          return <button className={'chart-row accent-' + module.color} key={module.id} onClick={() => navigate(module.id)}><span>{module.title}</span><progress aria-label={module.title} value={value} max={100} /><strong>{value}%</strong></button>
        })}
      </div></section>
      <section className="panel stats-panel"><h2>Najczęstsze błędy</h2>
        {frequent.length ? <div className="chart">{frequent.map(([name, count]) => <div className="chart-row" key={name}><span>{name}</span><progress aria-label={name} value={count} max={frequent[0][1]} /><strong>{count}</strong></div>)}</div> : <p className="muted">Brak zapisanych błędów.</p>}
      </section>
      <section className="panel stats-panel"><h2>Ostatnie sesje</h2>
        {attempts.length ? <div className="history">{[...attempts].reverse().slice(0, 12).map((item) => <div key={item.id}>
          <span><strong>{persistLabels[item.mode]}</strong><small>{item.modules.map((id) => modules.find((module) => module.id === id)?.title).join(', ')} · {new Date(item.date).toLocaleDateString('pl-PL')}</small></span><b>{score(item)}%</b>
        </div>)}</div> : <p className="muted">Po ukończeniu pierwszego quizu pojawi się tutaj wynik.</p>}
      </section>
      <section className="panel stats-panel"><h2>Opanowane struktury <span>{mastered.size}</span></h2>
        {mastered.size ? <div className="mastered">{[...mastered.values()].map((name, index) => <span key={name + index}>{name}</span>)}</div> : <p className="muted">Poprawnie rozpoznane struktury pojawią się w tym miejscu.</p>}
      </section>
    </div>
  </div>
}