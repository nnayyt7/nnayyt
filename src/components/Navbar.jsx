import { useEffect, useRef, useState } from 'react'
import MagneticButton from './MagneticButton'
import { ArrowUpRightIcon, CloseIcon, MenuIcon } from './Icons'
import { scrollState, scrollToTarget } from '../hooks/useLenis'
import { nav, person } from '../data/content'

export default function Navbar() {
  const ref = useRef(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const el = ref.current
    let scrolled = false
    const check = () => {
      const s = window.scrollY > 40
      if (s !== scrolled) {
        scrolled = s
        el.classList.toggle('is-scrolled', s)
      }
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => window.removeEventListener('scroll', check)
  }, [])

  useEffect(() => {
    if (open) scrollState.lenis?.stop()
    else scrollState.lenis?.start()
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    if (open) window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const go = (e, id) => {
    e.preventDefault()
    setOpen(false)
    // tunggu Lenis start lagi setelah menu ditutup
    requestAnimationFrame(() => scrollToTarget(`#${id}`))
  }

  return (
    <>
      <header className="nav" ref={ref}>
        <div className="container nav__inner">
          <MagneticButton
            className="nav__logo"
            href="#hero"
            aria-label={`${person.name}, kembali ke atas`}
            onClick={(e) => go(e, 'hero')}
            strength={0.5}
          >
            {person.initials}
          </MagneticButton>

          <nav className="nav__links" aria-label="Navigasi utama">
            {nav.map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={(e) => go(e, n.id)}>
                {n.label}
              </a>
            ))}
          </nav>

          <div className="nav__right">
            <MagneticButton className="btn btn--solid nav__cta" href="#kontak" onClick={(e) => go(e, 'kontak')}>
              Hubungi Saya <ArrowUpRightIcon />
            </MagneticButton>
            <button
              className="nav__toggle"
              aria-label={open ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={open}
              aria-controls="nav-sheet"
              onClick={() => setOpen((o) => !o)}
            >
              {open ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </div>
      </header>

      <div id="nav-sheet" className={`nav__sheet ${open ? 'is-open' : ''}`} aria-hidden={!open}>
        {[...nav, { id: 'kontak', label: 'Kontak' }].map((n) => (
          <a key={n.id} href={`#${n.id}`} tabIndex={open ? 0 : -1} onClick={(e) => go(e, n.id)}>
            {n.label}
          </a>
        ))}
      </div>
    </>
  )
}
