import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { assetUrl } from './asset-url.js'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register(assetUrl('sw.js'), { scope: import.meta.env.BASE_URL }).catch((error) => console.warn('Zapis offline jest niedostępny.', error))
}