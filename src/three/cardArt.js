import * as THREE from 'three'

const DISPLAY = "'Familjen Grotesk', sans-serif"
const BODY = "'Hanken Grotesk', sans-serif"
const PAPER = '#ebe7dd'
const INK = '#1a1c1a'

// Rasio 0.66, sama dengan aspect-ratio .lanyard__slot di CSS
const W = 924
const H = 1400

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })

let assets
/** Font dan foto harus siap sebelum digambar ke canvas. */
export function loadCardAssets(photo) {
  assets ||= Promise.all([
    loadImage(photo),
    document.fonts.load(`600 80px ${DISPLAY}`),
    document.fonts.load(`500 40px ${BODY}`),
  ]).then(([img]) => img)
  return assets
}

const canvas = (w, h) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return [c, c.getContext('2d')]
}

const texture = (c) => {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

/** Mengecilkan font sampai teks muat di lebar yang tersedia. */
const fit = (g, text, weight, size, family, max) => {
  let s = size
  do g.font = `${weight} ${s}px ${family}`
  while (g.measureText(text).width > max && (s -= 2) > 20)
}

const wrap = (g, text, max) => {
  const out = ['']
  text.split(' ').forEach((w) => {
    const line = `${out[out.length - 1]} ${w}`.trim()
    if (g.measureText(line).width > max && out[out.length - 1]) out.push(w)
    else out[out.length - 1] = line
  })
  return out
}

export function drawFront({ img, accent, title, lines }) {
  const [c, g] = canvas(W, H)
  const m = 52
  g.fillStyle = PAPER
  g.fillRect(0, 0, W, H)

  // bidang foto
  const top = 148
  const ph = 872
  g.save()
  g.beginPath()
  g.roundRect(m, top, W - 2 * m, ph, 34)
  g.clip()
  g.fillStyle = accent
  g.fillRect(m, top, W - 2 * m, ph)
  if (img) {
    const w = 900
    g.drawImage(img, (W - w) / 2, top + 46, w, (w * img.height) / img.width)
  }
  g.restore()

  g.fillStyle = INK
  g.textBaseline = 'alphabetic'
  g.letterSpacing = '-2px'
  fit(g, title, 600, 100, DISPLAY, W - 2 * m)
  g.fillText(title, m, 1138)
  g.letterSpacing = '0px'
  lines.forEach((l, i) => {
    g.font = `500 46px ${BODY}`
    g.globalAlpha = i ? 0.66 : 1
    g.fillText(l, m, 1226 + i * 64)
  })
  g.globalAlpha = 1
  return texture(c)
}

export function drawBack({ color, ink, title, lines }) {
  const [c, g] = canvas(W, H)
  const m = 64
  g.fillStyle = color
  g.fillRect(0, 0, W, H)
  g.fillStyle = ink
  g.letterSpacing = '-4px'
  g.font = `600 136px ${DISPLAY}`
  wrap(g, title, W - 2 * m).forEach((l, i) => g.fillText(l, m, 310 + i * 138))
  g.letterSpacing = '0px'
  lines.forEach((l, i) => {
    const y = 1080 + i * 92
    g.globalAlpha = 0.25
    g.fillRect(m, y - 62, W - 2 * m, 2)
    g.globalAlpha = 1
    fit(g, l, 500, 46, BODY, W - 2 * m)
    g.fillText(l, m, y)
  })
  return texture(c)
}

/** Motif tali: anyaman halus dengan nama yang dicetak berulang. */
export function drawStrap({ color, ink, words }) {
  const [c, g] = canvas(1024, 64)
  g.fillStyle = color
  g.fillRect(0, 0, 1024, 64)
  g.globalAlpha = 0.07
  g.fillStyle = '#000'
  for (let x = 0; x < 1024; x += 8) g.fillRect(x, 0, 3, 64)
  g.globalAlpha = 0.22
  g.fillRect(0, 0, 1024, 4)
  g.fillRect(0, 60, 1024, 4)
  g.globalAlpha = 0.9
  g.fillStyle = ink
  g.textBaseline = 'middle'
  g.textAlign = 'center'
  g.font = `600 30px ${DISPLAY}`
  words.forEach((w, i) => g.fillText(w, (1024 / words.length) * (i + 0.5), 34))
  const t = texture(c)
  t.wrapS = THREE.RepeatWrapping
  return t
}

export function drawShadow() {
  const [c, g] = canvas(256, 388)
  g.filter = 'blur(22px)'
  g.fillStyle = '#000'
  g.beginPath()
  g.roundRect(44, 44, 168, 300, 20)
  g.fill()
  return new THREE.CanvasTexture(c)
}
