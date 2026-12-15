import { useSyncExternalStore } from 'react'
import { accents } from '../data/content'

const KEY = 'aksen'
const subs = new Set()
let current = accents[0]

const paint = () => document.documentElement.style.setProperty('--accent', current.color)

try {
  current = accents.find((a) => a.id === localStorage.getItem(KEY)) || current
} catch {
  // localStorage diblokir: pakai warna bawaan
}
paint()

export function setAccent(id) {
  current = accents.find((a) => a.id === id) || current
  paint()
  try {
    localStorage.setItem(KEY, current.id)
  } catch {
    // tidak disimpan, tidak masalah
  }
  subs.forEach((fn) => fn())
}

const subscribe = (fn) => {
  subs.add(fn)
  return () => subs.delete(fn)
}

/** Aksen yang sedang aktif: { id, label, color }. */
export const useAccent = () => useSyncExternalStore(subscribe, () => current)
