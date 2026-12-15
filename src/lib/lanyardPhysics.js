/*
 * Simulasi lanyard dengan integrasi Verlet, satuan piksel (y ke bawah).
 * - Kartu: 4 titik sudut yang dijaga tetap persegi, jadi bisa berputar dan memantul
 *   seperti benda kaku.
 * - Tali: rantai titik dari jangkar ke penjepit kartu. Panjangnya membatasi
 *   kartu; sisanya bebas melengkung saat kartu diangkat.
 */
const H = 1 / 240 // langkah tetap, hasilnya sama di layar 60 maupun 120 Hz
const NODES = 18
const GRAVITY = 2900
const MAX_SPEED = 5200
const BOUNCE = 0.46

const pt = (x, y) => ({ x, y, px: x, py: y })

export function createLanyard() {
  const corners = [pt(0, 0), pt(0, 0), pt(0, 0), pt(0, 0)] // kiri-atas, kanan-atas, kanan-bawah, kiri-bawah
  const rope = Array.from({ length: NODES }, () => pt(0, 0))
  const s = {
    corners,
    rope,
    w: 1,
    h: 1,
    W: 1,
    Ht: 1,
    ax: 0,
    ay: 0,
    length: 1,
    clip: 0, // jarak penjepit di atas kartu, relatif terhadap tinggi kartu
    grab: null,
    yaw: 0,
    yawV: 0,
    pitch: 0,
    flipped: false,
    frozen: true,
    tiltX: 0, // kemiringan HP, -1..1
    time: 0,
  }
  let acc = 0

  const weights = (u, v) => [(1 - u) * (1 - v), u * (1 - v), u * v, (1 - u) * v]
  const at = (w) => {
    let x = 0
    let y = 0
    for (let i = 0; i < 4; i++) {
      x += corners[i].x * w[i]
      y += corners[i].y * w[i]
    }
    return { x, y }
  }
  const push = (w, dx, dy) => {
    const k = 1 / (w[0] * w[0] + w[1] * w[1] + w[2] * w[2] + w[3] * w[3])
    for (let i = 0; i < 4; i++) {
      corners[i].x += dx * w[i] * k
      corners[i].y += dy * w[i] * k
    }
  }

  const place = (cx, cy) => {
    const { w, h } = s
    const xy = [
      [cx - w / 2, cy - h / 2],
      [cx + w / 2, cy - h / 2],
      [cx + w / 2, cy + h / 2],
      [cx - w / 2, cy + h / 2],
    ]
    corners.forEach((c, i) => {
      c.x = c.px = xy[i][0]
      c.y = c.py = xy[i][1]
    })
    const end = at(weights(0.5, -s.clip))
    rope.forEach((n, i) => {
      const t = i / (NODES - 1)
      n.x = n.px = s.ax + (end.x - s.ax) * t
      n.y = n.py = s.ay + (end.y - s.ay) * t
    })
  }

  /** Ukuran arena, kartu, dan titik istirahat. Memanggilnya menaruh kartu di posisi diam. */
  s.configure = ({ W, Ht, cx, cy, w, h, clip }) => {
    Object.assign(s, { W, Ht, w, h, clip, ax: cx, ay: -50 })
    s.restX = cx
    s.restY = cy
    s.length = Math.max(cy - h / 2 - clip * h - s.ay, 40)
    s.grab = null
    place(cx, cy)
  }

  /** Sembunyikan di atas layar sampai drop() dipanggil. */
  s.park = () => {
    place(s.ax, -s.h * 1.4)
    s.frozen = true
  }
  /** Langsung diam di tempat (gerak dikurangi). */
  s.rest = () => {
    place(s.restX, s.restY)
    s.calm = true
    s.frozen = false
  }

  /** Mulai dari atas layar lalu jatuh, sedikit miring supaya langsung berayun. */
  s.drop = () => {
    place(s.ax + s.w * 0.5, -s.h * 1.1)
    corners[0].px += 1.2
    corners[2].px -= 0.6
    s.yawV = 7
    s.frozen = false
  }

  s.grabAt = (x, y) => {
    const { angle, cx, cy } = s.pose()
    const dx = x - cx
    const dy = y - cy
    const c = Math.cos(-angle)
    const n = Math.sin(-angle)
    const u = Math.min(Math.max((dx * c - dy * n) / s.w + 0.5, 0.05), 0.95)
    const v = Math.min(Math.max((dx * n + dy * c) / s.h + 0.5, 0.02), 0.98)
    s.grab = { w: weights(u, v), u, x, y }
  }
  s.moveGrab = (x, y) => {
    if (!s.grab) return
    s.grab.x = x
    s.grab.y = y
  }
  s.release = () => {
    if (!s.grab) return
    const vx = (corners[0].x - corners[0].px) / H
    // lemparan dari tepi kartu membuatnya ikut berpuntir
    s.yawV += Math.max(-16, Math.min(16, vx * 0.006 + (s.grab.u - 0.5) * vx * 0.008))
    s.grab = null
  }
  s.flip = () => {
    s.flipped = !s.flipped
    s.yawV += s.flipped ? 6 : -6
    s.nudge(0, -260)
  }
  /** Dorongan sesaat, px/detik. */
  s.nudge = (vx, vy) => {
    corners.forEach((c) => {
      c.px -= vx * H
      c.py -= vy * H
    })
  }
  s.contains = (x, y) => {
    const { angle, cx, cy } = s.pose()
    const c = Math.cos(-angle)
    const n = Math.sin(-angle)
    const dx = x - cx
    const dy = y - cy
    return Math.abs(dx * c - dy * n) < s.w / 2 && Math.abs(dx * n + dy * c) < s.h / 2
  }
  s.pose = () => {
    const [a, b, c, d] = corners
    return {
      cx: (a.x + b.x + c.x + d.x) / 4,
      cy: (a.y + b.y + c.y + d.y) / 4,
      angle: Math.atan2(b.y - a.y + c.y - d.y, b.x - a.x + c.x - d.x),
    }
  }

  const integrate = (p, damp, gx, gy) => {
    let vx = (p.x - p.px) * damp
    let vy = (p.y - p.py) * damp
    const sp = Math.hypot(vx, vy) / H
    if (sp > MAX_SPEED) {
      vx *= MAX_SPEED / sp
      vy *= MAX_SPEED / sp
    }
    p.px = p.x
    p.py = p.y
    p.x += vx + gx * H * H
    p.y += vy + gy * H * H
  }

  /**
   * Kembalikan keempat sudut ke persegi panjang dengan rotasi yang paling cocok.
   * Berbeda dari batasan jarak biasa, cara ini tidak bisa membuat kartu tercermin.
   */
  const rigid = () => {
    const { cx, cy } = s.pose()
    const hw = s.w / 2
    const hh = s.h / 2
    let a = 0
    let b = 0
    corners.forEach((c, i) => {
      const qx = i === 1 || i === 2 ? hw : -hw
      const qy = i > 1 ? hh : -hh
      a += qx * (c.x - cx) + qy * (c.y - cy)
      b += qx * (c.y - cy) - qy * (c.x - cx)
    })
    const d = Math.hypot(a, b) || 1
    const co = a / d
    const si = b / d
    corners.forEach((c, i) => {
      const qx = i === 1 || i === 2 ? hw : -hw
      const qy = i > 1 ? hh : -hh
      c.x = cx + qx * co - qy * si
      c.y = cy + qx * si + qy * co
    })
  }

  const step = () => {
    s.time += H
    const breeze = s.calm ? 0 : Math.sin(s.time * 0.8) * 40 + Math.sin(s.time * 1.3) * 18
    const gx = s.tiltX * 1500 + breeze
    for (const c of corners) integrate(c, 0.9968, gx, GRAVITY)
    for (let i = 1; i < NODES - 1; i++) integrate(rope[i], 0.992, gx, GRAVITY * 0.8)

    if (s.grab) {
      // pegangan dibatasi sejauh tali masih bisa meregang
      const g = s.grab
      const p = at(g.w)
      push(g.w, (g.x - p.x) * 0.16, (g.y - p.y) * 0.16)
    }

    const clipW = weights(0.5, -s.clip)
    for (let k = 0; k < 4; k++) {
      rigid()
      const e = at(clipW)
      const dx = e.x - s.ax
      const dy = e.y - s.ay
      const d = Math.hypot(dx, dy)
      if (d > s.length) {
        // lentur sedikit, lalu mengunci di 112% panjang
        const soft = (d - s.length) * 0.12
        const hard = Math.max(d - s.length * 1.12, 0)
        const c = Math.max(soft, hard) / d
        push(clipW, -dx * c, -dy * c)
      }
    }

    rigid()

    // Dinding menahan titik tengah kartu, bukan sudutnya. Di layar sempit, sudut yang
    // tertahan bisa membuat kartu terganjal miring. Kartu yang pelan dibiarkan lewat,
    // jadi ia selalu berayun kembali ke tengah.
    const { cx } = s.pose()
    const edge = cx < s.w * 0.2 ? s.w * 0.2 - cx : cx > s.W - s.w * 0.2 ? s.W - s.w * 0.2 - cx : 0
    const hitV = (corners[0].x - corners[0].px + corners[2].x - corners[2].px) / 2 / H
    if (edge && hitV * edge < 0 && Math.abs(hitV) > 120) {
      for (const c of corners) {
        const vx = c.x - c.px
        c.x += edge
        c.px = c.x + vx * BOUNCE
      }
    }
    for (const c of corners) {
      if (c.y <= s.Ht) continue
      const vx = c.x - c.px
      const vy = c.y - c.py
      c.y = s.Ht
      c.py = c.y + vy * BOUNCE
      c.px = c.x - vx * 0.9
    }

    // tali mengikuti penjepit
    const e = at(clipW)
    const last = rope[NODES - 1]
    last.x = last.px = e.x
    last.y = last.py = e.y
    rope[0].x = s.ax
    rope[0].y = s.ay
    const span = Math.hypot(e.x - s.ax, e.y - s.ay)
    const seg = Math.max(s.length, span) / (NODES - 1)
    for (let k = 0; k < 14; k++) {
      for (let i = 0; i < NODES - 1; i++) {
        const a = rope[i]
        const b = rope[i + 1]
        const dx = b.x - a.x
        const dy = b.y - a.y
        const d = Math.hypot(dx, dy) || 1e-6
        const f = (d - seg) / d
        const wa = i === 0 ? 0 : i + 1 === NODES - 1 ? 1 : 0.5
        a.x += dx * f * wa
        a.y += dy * f * wa
        b.x -= dx * f * (i + 1 === NODES - 1 ? 0 : 1 - wa)
        b.y -= dy * f * (i + 1 === NODES - 1 ? 0 : 1 - wa)
      }
    }

    // puntiran: pegas menuju sisi depan (atau belakang) terdekat
    const base = s.flipped ? Math.PI : 0
    const target = base + Math.round((s.yaw - base) / (2 * Math.PI)) * 2 * Math.PI
    const cvx = (corners[0].x - corners[0].px) / H
    const lean = s.grab ? (0.5 - s.grab.u) * 0.5 + Math.max(-0.5, Math.min(0.5, cvx * 0.0005)) : cvx * 0.00022
    s.yawV += ((target + lean - s.yaw) * 26 - s.yawV * 2.6) * H
    s.yaw += s.yawV * H
    const cvy = (corners[0].y - corners[0].py) / H
    s.pitch += (Math.max(-0.4, Math.min(0.4, cvy * 0.00022)) - s.pitch) * 0.03
  }

  s.advance = (dt) => {
    if (s.frozen) return
    acc += Math.min(dt, 0.05)
    while (acc >= H) {
      step()
      acc -= H
    }
  }
  return s
}
