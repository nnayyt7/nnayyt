# Portofolio 3D — Fadlan Iffat Inayat

Website portofolio pribadi yang interaktif dan bernuansa 3D. Temanya gelap dengan aksen neon lime, dibangun memakai React, Three.js, dan GSAP.

**Demo:** [link-demo-nanti.vercel.app](#) <!-- ganti dengan link Vercel setelah deploy -->

![Tampilan hero](public/photos/diri/diri-kampus-its.webp)

## Isi website

- **Hero**: headline besar, foto dengan efek tilt 3D, statistik singkat, dan objek 3D yang ikut bergerak saat di-scroll.
- **Proyek Unggulan**: 4 website live (Sandy Olsson, Fadlan Photography, Sangatta, Fadlan Hiking) dengan detail di modal.
- **Pengalaman & Pendidikan**: S1 Teknologi Informasi ITS, OSIS Bidang TIK, dan kepanitiaan event sekolah.
- **Penghargaan**: 5 hasil lomba, dari tingkat kabupaten sampai nasional.
- **Skill & Minat**: progress bar yang beranimasi saat di-scroll.
- **Galeri "Lewat Lensa"**: hasil fotografi yang bisa digeser (drag + inersia).
- **Kontak**: email, WhatsApp, LinkedIn, dan GitHub.

## Efek & interaksi

- Smooth scroll (Lenis) yang tersinkron dengan GSAP ScrollTrigger
- Custom cursor, tombol magnetik, kartu tilt dengan glare
- Reveal teks per kata, marquee yang bereaksi ke kecepatan scroll
- Teks vertikal di sisi layar yang menunjukkan section aktif
- Mendukung `prefers-reduced-motion`, responsif di HP dan desktop

## Tech stack

React 18 · Vite · Three.js · @react-three/fiber · @react-three/drei · GSAP + ScrollTrigger · Lenis

## Menjalankan di komputer

```bash
npm install
npm run dev      # buka http://localhost:5173
npm run build    # hasil produksi ada di folder dist/
```

## Mengubah isi

Semua teks ada di [`src/data/content.js`](src/data/content.js). Foto ada di `public/photos/`, dan screenshot proyek ada di `public/projects/`.

---

Dibuat oleh [@nnayyt7](https://github.com/nnayyt7)
