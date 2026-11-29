import { Component, lazy, Suspense, useEffect, useMemo } from 'react'
import { ScrollTrigger } from './lib/gsap'
import { useLenis } from './hooks/useLenis'
import { useMouse } from './hooks/useMouse'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useIsTouch } from './hooks/useIsTouch'
import { hasWebGL } from './lib/webgl'
import Loader from './components/Loader'
import Cursor from './components/Cursor'
import Navbar from './components/Navbar'
import SideRail from './components/SideRail'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Projects from './components/Projects'
import Experience from './components/Experience'
import Awards from './components/Awards'
import Skills from './components/Skills'
import Gallery from './components/Gallery'
import Contact from './components/Contact'
import Footer from './components/Footer'

const HeroScene = lazy(() => import('./three/HeroScene'))

/** Kalau WebGL gagal di tengah jalan, tampilkan fallback statis. */
class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(err) {
    console.warn('Scene 3D dimatikan:', err?.message)
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

const SceneFallback = () => (
  <div className="scene" aria-hidden="true">
    <div className="scene-fallback" />
  </div>
)

export default function App() {
  const reduced = useReducedMotion()
  const touch = useIsTouch()
  const webgl = useMemo(() => hasWebGL(), [])
  useLenis(!reduced)
  useMouse()

  // Hitung ulang posisi trigger setelah gambar & font termuat
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">
        Lewati ke konten
      </a>
      <Loader />
      {!touch && !reduced && <Cursor />}

      {webgl ? (
        <SceneBoundary fallback={<SceneFallback />}>
          <Suspense fallback={null}>
            <HeroScene reduced={reduced} />
          </Suspense>
        </SceneBoundary>
      ) : (
        <SceneFallback />
      )}

      <Navbar />
      <SideRail />
      <div className="app">
        <main id="main">
          <Hero />
          <Marquee />
          <Projects />
          <Experience />
          <Awards />
          <Skills />
          <Gallery />
          <Contact webgl={webgl} />
        </main>
        <Footer />
      </div>
    </>
  )
}
