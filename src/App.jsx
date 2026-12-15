import { useEffect } from 'react'
import { ScrollTrigger } from './lib/gsap'
import { useLenis } from './hooks/useLenis'
import { useMouse } from './hooks/useMouse'
import { useReducedMotion } from './hooks/useReducedMotion'
import { useIsTouch } from './hooks/useIsTouch'
import Loader from './components/Loader'
import Cursor from './components/Cursor'
import Navbar from './components/Navbar'
import SideRail from './components/SideRail'
import Hero from './components/Hero'
import Projects from './components/Projects'
import Experience from './components/Experience'
import Awards from './components/Awards'
import Skills from './components/Skills'
import Gallery from './components/Gallery'
import Contact from './components/Contact'
import Footer from './components/Footer'

export default function App() {
  const reduced = useReducedMotion()
  const touch = useIsTouch()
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

      <Navbar />
      <SideRail />
      <div className="app">
        <main id="main">
          <Hero />
          <Projects />
          <Experience />
          <Awards />
          <Skills />
          <Gallery />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  )
}
