import { useCallback, useEffect, useState } from 'react'
import { BarChart3, Box, ChevronRight, ClipboardList, Home as HomeIcon, Moon, Sun } from 'lucide-react'
import { AnatomyIcon, Exam, Home, Statistics } from './components/Pages.jsx'
import Learning from './components/Learning.jsx'
import { modules } from './data/modules.js'
import { readProgress, saveProgress } from './data/progress.js'

const main = [
  ['start', 'Moduły nauki', HomeIcon, 'Moduły'],
  ['egzamin', 'Egzamin', ClipboardList, 'Egzamin'],
  ['statystyki', 'Statystyki', BarChart3, 'Statystyki'],
]
const routes = new Set([...main.map(([id]) => id), ...modules.map((item) => item.id)])
const readRoute = () => {
  const value = window.location.hash.slice(1)
  return routes.has(value) ? value : 'start'
}

function scrollToModules() {
  document.getElementById('moduly')?.scrollIntoView({
    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
  })
}

function ThemeToggle({ dark, toggle }) {
  return <button type="button" className="theme-toggle" role="switch" aria-checked={dark}
    aria-label="Ciemny motyw" title={dark ? 'Włącz jasny motyw' : 'Włącz ciemny motyw'} onClick={toggle}>
    <span className="theme-track" aria-hidden="true"><Sun size={15} /><Moon size={14} /></span>
  </button>
}

export default function App() {
  const [route, setRoute] = useState(readRoute)
  const [progress, setProgress] = useState(readProgress)

  useEffect(() => {
    const handler = () => { setRoute(readRoute()); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', handler)
    return () => window.removeEventListener('hashchange', handler)
  }, [])
  useEffect(() => {
    saveProgress(progress)
    document.documentElement.dataset.theme = progress.theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', progress.theme === 'dark' ? '#21171d' : '#fff0ee')
  }, [progress])

  const navigate = (id) => {
    if (id !== readRoute()) window.location.hash = id
  }
  const inspect = useCallback((module, id) => setProgress((previous) => {
    const seen = previous.inspected[module] ?? []
    if (seen.includes(id)) return previous
    return { ...previous, inspected: { ...previous.inspected, [module]: [...seen, id] } }
  }), [])
  const study = useCallback((module, seconds) => setProgress((previous) => ({
    ...previous, study: { ...previous.study, [module]: (previous.study[module] ?? 0) + seconds },
  })), [])
  const complete = useCallback((attempt) => {
    const date = Date.now()
    const id = globalThis.crypto?.randomUUID?.() ?? String(date) + '-' + Math.random().toString(36).slice(2)
    setProgress((previous) => ({ ...previous, attempts: [...previous.attempts, { ...attempt, date, id }] }))
  }, [])
  const theme = () => setProgress((previous) => ({ ...previous, theme: previous.theme === 'dark' ? 'light' : 'dark' }))
  const dark = progress.theme === 'dark'
  const home = route === 'start'
  const themeToggle = <ThemeToggle dark={dark} toggle={theme} />
  const module = modules.find((item) => item.id === route)

  return <div className={home ? 'app app-home' : 'app'}>
    {home && <header className="landing-header" id="start">
      <a className="brand" href="#start"><span className="brand-icon"><Box size={21} /></span><strong>Anatomia <b>3D</b></strong></a>
      <nav className="landing-nav" aria-label="Nawigacja główna">
        <button type="button" onClick={scrollToModules}>Moduły</button>
        <a href="#egzamin">Egzamin</a>
        <a href="#statystyki">Statystyki</a>
      </nav>
      {themeToggle}
    </header>}
    {!home && <aside className="sidebar">
      <a className="brand" href="#start"><span className="brand-icon"><Box size={22} strokeWidth={1.8} /></span><div><strong>Anatomia <b>3D</b></strong><small>Atlas interaktywny</small></div></a>
      <nav className="sidebar-nav" aria-label="Nawigacja główna">
        {main.map(([id, label, Icon]) => <a className={(route === id || module && id === 'start') ? 'active' : ''} key={id} aria-current={route === id ? 'page' : undefined} href={'#' + id}><Icon size={18} />{label}</a>)}
      </nav>
      <div className="sidebar-divider" />
      <nav className="sidebar-modules" aria-label="Moduły anatomii">
        <span className="nav-label">ATLAS</span>
        {modules.map((item) => <a className={'accent-' + item.color + (item.id === route ? ' active' : '')} key={item.id} aria-current={item.id === route ? 'page' : undefined} href={'#' + item.id}><AnatomyIcon type={item.icon} size={17} />{item.title}<ChevronRight size={13} /></a>)}
      </nav>
      <div className="sidebar-bottom">
        <span>Motyw</span>{themeToggle}
      </div>
    </aside>}
    <main className="main">
      {!home && <header className="mobile-header"><a className="brand" href="#start"><span className="brand-icon"><Box size={21} /></span><strong>Anatomia <b>3D</b></strong></a>{themeToggle}</header>}
      {route === 'start' && <Home {...{ progress, navigate }} />}
      {route === 'egzamin' && <Exam onComplete={complete} />}
      {route === 'statystyki' && <Statistics {...{ progress, navigate }} />}
      {module && <Learning key={module.id} module={module} back={() => navigate('start')} onComplete={complete} onInspect={inspect} onStudy={study} />}
    </main>
    <nav className="mobile-nav" aria-label="Nawigacja mobilna">
      {main.map(([id, , Icon, label]) => <a key={id} className={route === id || module && id === 'start' ? 'active' : ''} href={'#' + id}
        onClick={home && id === 'start' ? (event) => { event.preventDefault(); scrollToModules() } : undefined}><Icon size={20} /><span>{label}</span></a>)}
    </nav>
  </div>
}