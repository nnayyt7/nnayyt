import { scrollToTarget } from '../hooks/useLenis'
import { ArrowIcon } from './Icons'
import { person, site } from '../data/content'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <span>
          &copy; {site.year} {person.name}. {person.location}.
        </span>
        <span>Dibangun dengan React, Three.js, dan GSAP.</span>
        <button className="footer__top" onClick={() => scrollToTarget('#hero')}>
          Kembali ke atas <ArrowIcon />
        </button>
      </div>
    </footer>
  )
}
