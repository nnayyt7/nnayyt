import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../lib/gsap'
import { onReady } from '../lib/ready'
import { prefersReducedMotion } from '../hooks/useReducedMotion'

/**
 * Reveal teks per kata dengan mask.
 * onLoad = berjalan setelah intro selesai, selain itu saat elemen masuk layar.
 */
export default function SplitReveal({
  text,
  as: Tag = 'span',
  className,
  delay = 0,
  stagger = 0.06,
  onLoad = false,
  start = 'top 88%',
  ...rest
}) {
  const ref = useRef(null)
  const words = String(text).split(' ')

  useLayoutEffect(() => {
    const el = ref.current
    const targets = el.querySelectorAll('.sr-word')
    let unsub = () => {}
    const ctx = gsap.context(() => {
      if (prefersReducedMotion()) {
        gsap.set(el, { opacity: 0 })
        if (onLoad) unsub = onReady(() => ctx.add(() => gsap.to(el, { opacity: 1, duration: 0.6, delay })))
        else gsap.to(el, { opacity: 1, duration: 0.6, scrollTrigger: { trigger: el, start, once: true } })
        return
      }
      gsap.set(targets, { yPercent: 115, y: 0 })
      const vars = { yPercent: 0, y: 0, duration: 1.1, ease: 'expo.out', stagger, delay }
      if (onLoad) unsub = onReady(() => ctx.add(() => gsap.to(targets, vars)))
      else gsap.to(targets, { ...vars, scrollTrigger: { trigger: el, start, once: true } })
    }, el)
    return () => {
      unsub()
      ctx.revert()
    }
  }, [text, delay, stagger, onLoad, start])

  return (
    <Tag ref={ref} className={className} {...rest}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span className="sr-mask" key={i}>
            <span className="sr-word">{w}</span>
            {i < words.length - 1 ? ' ' : null}
          </span>
        ))}
      </span>
    </Tag>
  )
}
