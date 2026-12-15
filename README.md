# Portofolio 3D — Fadlan Iffat Inayat

Website portofolio pribadi yang hampir semua bagiannya bisa disentuh: kartu ID di ujung lanyard yang bisa ditarik dan dilempar, huruf yang tersibak, dan foto yang berayun di tali. Warnanya arang, hijau sage, dan putih hangat.

**Demo:** [link-demo-nanti.vercel.app](#) <!-- ganti dengan link Vercel setelah deploy -->

![Tampilan hero](docs/hero.webp)

## Isi website

- **Hero**: kartu ID 3D dengan foto di ujung lanyard. Tarik, lempar, atau klik untuk membaliknya.
- **Proyek Unggulan**: 4 website live (Sandy Olsson, Fadlan Photography, Sangatta, Fadlan Hiking) dengan detail di modal.
- **Pengalaman & Pendidikan**: S1 Teknologi Informasi ITS, OSIS Bidang TIK, dan kepanitiaan event sekolah.
- **Penghargaan**: 5 hasil lomba, dari tingkat kabupaten sampai nasional.
- **Skill & Minat**: label yang jatuh bertumpuk, bisa dilempar, dan gravitasinya bisa dimatikan.
- **Galeri "Lewat Lensa"**: foto yang dijepit di tali jemuran dan berayun saat digeser.
- **Kontak**: email, WhatsApp, LinkedIn, dan GitHub, dengan kartu lanyard kedua.

## Efek & interaksi

- Fisika tali, kartu, dan label ditulis sendiri (integrasi Verlet), tanpa library fisika
- Tiap huruf judul punya pegas sendiri dan bereaksi ke kursor atau jari
- Garis pemisah yang bergetar seperti senar saat dilewati
- Pemilih warna tali yang mengganti warna aksen seluruh situs
- Smooth scroll (Lenis), custom cursor, dan tombol magnetik
- Mendukung `prefers-reduced-motion`, layar sentuh, dan browser tanpa WebGL

## Tech stack

React 18 · Vite · Three.js · @react-three/fiber · @react-three/drei · GSAP + ScrollTrigger · Lenis

## Menjalankan di komputer

```bash
npm install
npm run dev      # buka http://localhost:5173
npm run build    # hasil produksi ada di folder dist/
```

## Mengubah isi

Semua teks dan pilihan warna aksen (`accents`) ada di [`src/data/content.js`](src/data/content.js). Foto di kartu ID adalah `public/photos/diri/diri-kartu.webp` (latar transparan). Foto ada di `public/photos/`, dan screenshot proyek ada di `public/projects/`.

---

Dibuat oleh [@nnayyt7](https://github.com/nnayyt7)
