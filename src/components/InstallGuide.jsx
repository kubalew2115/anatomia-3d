import { useEffect, useRef } from 'react'
import { Check, Download, EllipsisVertical, PlusSquare, Share, Smartphone, X } from 'lucide-react'
import { assetUrl } from '../asset-url.js'

const dismissedKey = 'atlas-install-guide.v1'
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
const mobile = ios || /Android/i.test(navigator.userAgent)
const standalone = navigator.standalone || matchMedia('(display-mode: standalone)').matches

const safariSteps = [
  [Share, <>W Safari stuknij <b>Udostępnij</b> na pasku lub w menu strony.</>],
  [PlusSquare, <>Przewiń listę i wybierz <b>Do ekranu głównego</b>.</>],
  [Check, <>Jeśli widzisz opcję <b>Otwórz jako aplikację www</b>, włącz ją. Stuknij <b>Dodaj</b>.</>],
]
const chromeSteps = [
  [EllipsisVertical, <>Otwórz stronę w Chrome i stuknij <b>Więcej</b> obok paska adresu.</>],
  [PlusSquare, <>Wybierz <b>Zainstaluj i utwórz skrót</b> lub <b>Dodaj do ekranu głównego</b>.</>],
  [Check, <>Stuknij <b>Zainstaluj</b> i potwierdź instalację.</>],
]

const available = mobile && !standalone

export default function InstallGuide() {
  const ref = useRef(null)
  useEffect(() => {
    if (!available) return
    try {
      if (sessionStorage.getItem(dismissedKey)) return
    } catch { /* The guide also works with storage disabled. */ }
    if (!ref.current.open) ref.current.showModal()
  }, [])

  function dismiss() {
    try { sessionStorage.setItem(dismissedKey, '1') } catch { /* Private browsing */ }
  }

  if (!available) return null
  return <dialog id="install-guide" ref={ref} aria-labelledby="install-title" onClose={dismiss}
    onClick={event => { if (event.target === event.currentTarget) ref.current.close() }}>
    <form method="dialog">
      <button className="icon-button bare guide-close" aria-label="Zamknij instrukcję"><X size={20} /></button>
      <div className="guide-brand">
        <img src={assetUrl('icons/atlas-180.png')} alt="" width="44" height="44" />
        <span>Anatomia 3D · {ios ? 'Safari' : 'Chrome'}</span>
      </div>
      <h2 id="install-title">Dodaj atlas <em>do ekranu głównego</em></h2>
      <p>Otwieraj atlas jednym stuknięciem, bez paska przeglądarki.</p>
      <ol>
        {(ios ? safariSteps : chromeSteps).map(([Icon, text], index) =>
          <li key={index}><span><Icon size={20} aria-hidden="true" /></span><div>{text}</div></li>)}
      </ol>
      {ios && <details>
        <summary>Nie widzisz tej opcji?</summary>
        <p>Otwórz tę stronę w Safari. Na dole listy udostępniania stuknij <b>Edytuj czynności</b> i dodaj opcję <b>Do ekranu głównego</b>.</p>
      </details>}
      <button className="button primary">Kontynuuj w przeglądarce</button>
    </form>
  </dialog>
}

export function InstallLink() {
  if (!available) return null
  return <button type="button" className="guide-link" onClick={event => {
    event.currentTarget.closest('[popover]')?.hidePopover()
    document.getElementById('install-guide').showModal()
  }}><Smartphone size={17} /> Jak zainstalować atlas? <Download size={15} /></button>
}
