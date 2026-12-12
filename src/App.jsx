import { useCallback, useEffect, useState } from 'react'
import { ArrowDown, BarChart3, Box, ChevronDown, ChevronRight, ClipboardList, LibraryBig, Moon, Sun, X } from 'lucide-react'
import { Exam, Home, Specimen, Statistics } from './components/Pages.jsx'
import InstallGuide, { InstallLink } from './components/InstallGuide.jsx'
import Learning from './components/Learning.jsx'
import { categories, modules } from './data/modules.js'
import { readProgress, saveProgress } from './data/progress.js'

const main = [
  ['start', 'Moduły nauki', LibraryBig, 'Moduły'],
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

function Brand() {
  return <a className="brand" href="#start">
    <span className="brand-icon"><Box size={21} strokeWidth={1.7} /></span>
    <strong>Anatomia <b>3D</b></strong>
  </a>
}

function AtlasLinks({ route }) {
  return <nav className="atlas-links" aria-label="Moduły anatomii">
    {categories.map(({ title, items }) => <div key={title}>
      <h2 className="category-title">{title}</h2>
      {items.map(item => <a key={item.id} href={'#' + item.id}
        className={'accent-' + item.color} aria-current={route === item.id ? 'page' : undefined}>
        <Specimen id={item.id} />
        {item.title}
        <ChevronRight size={14} />
      </a>)}
    </div>)}
  </nav>
}

function AtlasMenu({ route }) {
  return <div id="atlas-menu" className="atlas-menu" popover="auto"
    onClick={event => { if (event.currentTarget.matches(':popover-open') && event.target.closest('a,button')) event.currentTarget.hidePopover() }}>
    <div className="menu-heading"><strong>Moduły nauki</strong>
      <button type="button" className="icon-button bare" aria-label="Zamknij menu"><X size={18} /></button>
    </div>
    <AtlasLinks route={route} />
    <InstallLink />
    {route === 'start'
      ? <button className="menu-all" type="button" onClick={scrollToModules}>Zobacz wszystkie moduły <ArrowDown size={15} /></button>
      : <a className="menu-all" href="#start">Strona główna <ChevronRight size={15} /></a>}
  </div>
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
    <InstallGuide />
    <AtlasMenu route={route} />
    <header className={home ? 'landing-header' : 'mobile-header'} id={home ? 'start' : undefined}>
      <Brand />
      {home && <nav className="landing-nav" aria-label="Nawigacja główna">
        <button type="button" popoverTarget="atlas-menu"><LibraryBig size={17} />Moduły<ChevronDown size={14} /></button>
        <a href="#egzamin"><ClipboardList size={17} />Egzamin</a>
        <a href="#statystyki"><BarChart3 size={17} />Statystyki</a>
      </nav>}
      <div className="header-tools">
        {home && <InstallLink />}
        {themeToggle}
        <button className="mobile-index" type="button" popoverTarget="atlas-menu" aria-label="Wybierz moduł">
          <LibraryBig size={20} /><ChevronDown size={13} />
        </button>
      </div>
    </header>
    {!home && <aside className="sidebar">
      <Brand />
      <nav className="sidebar-nav" aria-label="Nawigacja główna">
        {main.map(([id, label, Icon]) => <a key={id} aria-current={route === id ? 'page' : undefined} href={'#' + id}><Icon size={18} />{label}</a>)}
      </nav>
      <AtlasLinks route={route} />
      <InstallLink />
      <div className="sidebar-bottom">
        <span>Motyw</span>{themeToggle}
      </div>
    </aside>}
    <main className="main">
      {route === 'start' && <Home {...{ progress, navigate }} />}
      {route === 'egzamin' && <Exam onComplete={complete} />}
      {route === 'statystyki' && <Statistics {...{ progress, navigate }} />}
      {module && <Learning key={module.id} module={module} back={() => navigate('start')} onComplete={complete} onInspect={inspect} onStudy={study} />}
    </main>
    <nav className="mobile-nav" aria-label="Nawigacja mobilna">
      {main.map(([id, , Icon, label]) => <a key={id} aria-current={route === id ? 'page' : undefined} className={route === id || module && id === 'start' ? 'active' : ''} href={'#' + id}
        onClick={home && id === 'start' ? (event) => { event.preventDefault(); scrollToModules() } : undefined}><Icon size={20} /><span>{label}</span></a>)}
    </nav>
  </div>
}