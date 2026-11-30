import { lazy, Suspense } from 'react'

const Viewer = lazy(() => import('./Viewer.jsx'))

export default function LazyViewer(props) {
  return <Suspense fallback={<div className="viewer"><p className="viewer-message">Wczytywanie przeglądarki 3D…</p></div>}>
    <Viewer {...props} />
  </Suspense>
}