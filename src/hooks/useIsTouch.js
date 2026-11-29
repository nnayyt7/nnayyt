import { useEffect, useState } from 'react'

const QUERY = '(hover: none), (pointer: coarse)'

export const isTouchDevice = () =>
  typeof window !== 'undefined' && window.matchMedia(QUERY).matches

export const isSmallScreen = () => typeof window !== 'undefined' && window.innerWidth < 768

export function useIsTouch() {
  const [touch, setTouch] = useState(isTouchDevice)
  useEffect(() => {
    const mq = window.matchMedia(QUERY)
    const on = () => setTouch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return touch
}
