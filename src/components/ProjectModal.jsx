import { useEffect, useLayoutEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { gsap } from '../lib/gsap'
import { scrollState } from '../hooks/useLenis'
import { prefersReducedMotion } from '../hooks/useReducedMotion'
import Cover from './Cover'
import { ArrowUpRightIcon, CloseIcon, GitHubIcon } from './Icons'

export default function ProjectModal({ project, index, onClose }) {
  const root = useRef(null)
  const panel = useRef(null)
  const closeBtn = useRef(null)
  const closing = useRef(false)

  const close = () => {
    if (closing.current) return
    closing.current = true
    const reduced = prefersReducedMotion()
    gsap.to(panel.current, { y: reduced ? 0 : 40, opacity: 0, duration: 0.4, ease: 'power3.in' })
    gsap.to(root.current, { opacity: 0, duration: 0.45, ease: 'power2.in', onComplete: onClose })
  }

  useLayoutEffect(() => {
    const reduced = prefersReducedMotion()
    const ctx = gsap.context(() => {
      gsap.from(root.current, { opacity: 0, duration: 0.45, ease: 'power2.out' })
      gsap.from(panel.current, { y: reduced ? 0 : 70, opacity: 0, duration: 0.9, ease: 'expo.out', delay: 0.05 })
    })
    return () => ctx.revert()
  }, [])

  useEffect(() => {
    const prevFocus = document.activeElement
    scrollState.lenis?.stop()
    document.body.style.overflow = 'hidden'
    closeBtn.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'Tab') {
        // jebakan fokus sederhana di dalam modal
        const f = panel.current.querySelectorAll('a[href], button')
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      scrollState.lenis?.start()
      document.body.style.overflow = ''
      prevFocus?.focus?.()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return createPortal(
    <div className="modal" ref={root} role="dialog" aria-modal="true" aria-labelledby="modal-title" data-lenis-prevent>
      <div className="modal__backdrop" onClick={close} />
      <div className="modal__panel" ref={panel}>
        <button className="modal__close" ref={closeBtn} onClick={close} aria-label="Tutup detail">
          <CloseIcon />
        </button>
        <div className="modal__cover">
          <Cover index={index} image={project.image} width={1280} height={800} alt={`Tampilan halaman utama ${project.title}`} />
        </div>
        <div className="modal__content">
          <span className="tag tag--accent">{project.category}</span>
          <h3 className="modal__title" id="modal-title">
            {project.title}
          </h3>
          <p style={{ color: 'var(--muted)', maxWidth: '60ch' }}>{project.summary}</p>
          <dl className="modal__facts">
            <div>
              <dt>Bahasa utama</dt>
              <dd>{project.stack}</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{project.badge}</dd>
            </div>
            <div>
              <dt>Alamat</dt>
              <dd>{project.link?.replace('https://', '')}</dd>
            </div>
          </dl>
          <ul className="modal__list">
            {project.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
          <div className="modal__tags">
            {project.tags.map((t) => (
              <span className="tag" key={t}>
                {t}
              </span>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.7rem', marginTop: '1.8rem' }}>
            {project.link && (
              <a className="btn btn--solid" href={project.link} target="_blank" rel="noreferrer">
                Buka situs <ArrowUpRightIcon />
              </a>
            )}
            {project.repo && (
              <a className="btn btn--outline" href={project.repo} target="_blank" rel="noreferrer">
                Lihat repo <GitHubIcon />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}
