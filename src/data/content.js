/*
 * SEMUA TEKS WEBSITE ADA DI SINI. Sumber data utama: Fadlan Iffat Inayat-resume (11).pdf, dilengkapi CV_Fadlan Iffat Inayat.pdf
 *
 * Teks dalam [kurung siku] atau bertanda PLACEHOLDER belum ada di CV.
 * Cari "PLACEHOLDER" untuk menemukan semuanya.
 */

export const site = {
  lang: 'id',
  year: new Date().getFullYear(),
}

export const person = {
  name: 'Fadlan Iffat Inayat',
  firstName: 'Fadlan',
  initials: 'FI',
  profession: 'Web Developer',
  role: 'Mahasiswa Teknologi Informasi ITS',
  location: 'Surabaya, Indonesia',
  status: 'Open for work',
  // Tiga opsi tagline. Pilih dengan mengganti taglineIndex (0, 1, atau 2).
  taglineOptions: [
    'Mahasiswa Teknologi Informasi ITS yang merancang web rapi, cepat, dan enak dipakai.',
    'Dari poster OSIS sampai landing page tingkat nasional: saya merancang hal yang dilihat orang.',
    'Kode, kamera, dan kebiasaan memperhatikan detail.',
  ],
  taglineIndex: 0,
  get tagline() {
    return this.taglineOptions[this.taglineIndex]
  },
}

export const nav = [
  { id: 'proyek', label: 'Proyek' },
  { id: 'pengalaman', label: 'Pengalaman' },
  { id: 'skill', label: 'Skill' },
  { id: 'galeri', label: 'Galeri' },
]

// Label section untuk teks vertikal di kanan layar (SideRail).
export const sectionLabels = {
  hero: 'INTRO',
  proyek: 'PROYEK',
  pengalaman: 'PENGALAMAN',
  penghargaan: 'PENGHARGAAN',
  skill: 'SKILL',
  galeri: 'GALERI',
  kontak: 'KONTAK',
}

export const hero = {
  lines: [
    { text: 'Halo, saya' },
    { text: person.firstName, accent: true },
    { text: person.profession, outline: true },
  ],
  sub: 'Minat di kecerdasan buatan dan pengembangan web. Membangun dengan HTML, CSS, JavaScript, dan React, dan sudah beberapa kali diuji di kompetisi desain web nasional.',
  stats: [
    { value: '5', label: 'Penghargaan lomba' },
    { value: '10+', label: 'Website live di Vercel' },
    { value: '3', label: 'Kompetisi web nasional' },
  ],
  primaryCta: 'Lihat Proyek',
  secondaryCta: 'Hubungi Saya',
  floatingCard: { title: 'Sekarang', value: 'S1 Teknologi Informasi, ITS' },
  photo: {
    src: '/photos/diri/diri-kampus-its.webp',
    width: 960,
    height: 1280,
    alt: 'Fadlan memakai jas almamater ITS, berdiri di jembatan kayu dekat kolam di depan gedung rektorat',
  },
}

export const marquee = ['Web Development', 'UI/UX Design', 'HTML', 'CSS', 'JavaScript', 'React', 'Desain Grafis']
export const marqueeAlt = ['Kecerdasan Buatan', 'Python', 'Fotografi', 'Hackathon']

export const projects = {
  title: ['Proyek', 'Unggulan'],
  ghost: 'PROJECTS',
  intro: 'Empat situs yang sudah live. Deskripsi diambil dari isi situs dan repo GitHub-nya.',
  // image = screenshot desktop (modal), thumb = screenshot HP (kartu). null = cover generatif.
  items: [
    {
      id: 'sandy',
      title: 'Sandy Olsson',
      category: 'Scrapbook Digital',
      badge: 'Live',
      stack: 'CSS',
      summary: 'Scrapbook digital interaktif untuk menyimpan momen kelompok Sandy Olsson di GERIGI ITS 2026.',
      details: [
        'Halaman pembuka bergaya kartu scrapbook dengan musik latar.',
        'Bagian Our People, Our Moments, Timeline, dan Memory.',
        'Tombol "Open a random memory" yang memilih satu momen secara acak.',
      ],
      tags: ['CSS', 'Interaktif', 'GERIGI ITS'],
      link: 'https://sandy-olsson.vercel.app',
      repo: 'https://github.com/nnayyt7/Sandy-Olsson',
      image: '/projects/sandy.webp',
      thumb: '/projects/sandy-mobile.webp',
    },
    {
      id: 'photography',
      title: 'Fadlan Photography',
      category: 'Portofolio Foto',
      badge: 'Live',
      stack: 'Python',
      summary: 'Portofolio fotografi dengan tema "Life, through a different lens": kumpulan frame pilihan 2025-2026.',
      details: [
        'Galeri "Selected frames" tentang orang, tempat, dan momen.',
        'Tipografi besar dan tata letak editorial bergaya majalah.',
        'Menampilkan karya dari Kutai Timur, Indonesia.',
      ],
      tags: ['Fotografi', 'Editorial', 'Web'],
      link: 'https://portofolio-photography-five.vercel.app',
      repo: 'https://github.com/nnayyt7/portofolio-photography',
      image: '/projects/photography.webp',
      thumb: '/projects/photography-mobile.webp',
    },
    {
      id: 'sangatta',
      title: 'Sangatta',
      category: 'Panduan Kota',
      badge: 'Live',
      stack: 'HTML, CSS',
      summary: 'Panduan ringkas untuk mengenal ruang publik, ikon kota, dan pesisir Sangatta, Kutai Timur.',
      details: [
        'Bagian Pusat Kota dan Pesisir, dari Bukit Pelangi sampai tepian Selat Makassar.',
        'Halaman destinasi untuk landmark dan ruang publik kota.',
        'Narasi bernomor yang dibaca sambil scroll.',
      ],
      tags: ['HTML', 'CSS', 'Landing Page'],
      link: 'https://sangatta.vercel.app',
      repo: 'https://github.com/nnayyt7/Fadlan-Iffat-Inayat_5027261098_Teknologi-Informasi_KPP-Webdev',
      image: '/projects/sangatta.webp',
      thumb: '/projects/sangatta-mobile.webp',
    },
    {
      id: 'hiking',
      title: 'Fadlan Hiking',
      category: 'Panduan Mendaki',
      badge: 'Live',
      stack: 'HTML, CSS',
      summary: 'Situs panduan mendaki: "Every summit starts with a single step."',
      details: [
        'Halaman Equipment, Hiking Guide, About, dan Blog.',
        'Hero foto pegunungan layar penuh dengan navigasi bernomor.',
      ],
      tags: ['HTML', 'CSS', 'Multi-halaman'],
      link: 'https://fadlanhiking.vercel.app',
      repo: 'https://github.com/nnayyt7/WebdevKPPBayucaraka',
      image: '/projects/hiking.webp',
      thumb: '/projects/hiking-mobile.webp',
    },
  ],
  // Proyek lain yang ditampilkan sebagai daftar link
  others: [
    { title: 'GemaSuara', note: 'Caption kelas langsung yang inklusif', link: 'https://gema-suara.vercel.app' },
    { title: 'Monochrome Booth', note: 'Photobooth hitam-putih di browser', link: 'https://monochrome-booth.vercel.app' },
    { title: 'StikerCraft', note: 'Website pre-order jasa cetak stiker', link: 'https://sticker-craft.vercel.app' },
    { title: 'Bangkitkan Potensi Diri Pemuda', note: 'Situs kampanye pengembangan diri pemuda', link: 'https://bangkitkan-potensi-diri-pemuda.vercel.app' },
  ],
}

export const experience = {
  title: ['Pengalaman', '& Pendidikan'],
  ghost: 'JOURNEY',
  items: [
    {
      start: 'Agu 2026',
      end: '2030 (perk.)',
      title: 'S1 Teknologi Informasi',
      org: 'Institut Teknologi Sepuluh Nopember',
      location: 'Surabaya',
      badge: 'Pendidikan',
      note: 'Fakultas Teknologi Elektro dan Informatika Cerdas (FTEIC). Minat di kecerdasan buatan dan pengembangan aplikasi web.',
    },
    {
      start: 'Agu 2023',
      end: 'Des 2024',
      title: 'Anggota Kepanitiaan Event Utama',
      org: 'SMA Prima YPPSB',
      location: 'Sangatta, Kaltim',
      badge: 'Kepanitiaan',
      note: 'Perencanaan dan eksekusi 6 event besar sekolah, diikuti 200+ siswa dan guru, dengan publikasi dan dokumentasi real-time.',
    },
    {
      start: 'Agu 2023',
      end: 'Sep 2024',
      title: 'Anggota OSIS Bidang TIK',
      org: 'SMA Prima YPPSB',
      location: 'Sangatta, Kaltim',
      badge: 'Organisasi',
      note: 'Merancang 15+ materi visual dan mengelola dokumentasi foto dan video di 10+ event utama sekolah.',
    },
    {
      start: 'Agu 2023',
      end: 'Apr 2026',
      title: 'Senior High School, IPA',
      org: 'SMA Prima YPPSB',
      location: 'Sangatta, Kaltim',
      badge: 'Pendidikan',
      note: 'IPA, nilai rata-rata 90,3.',
    },
  ],
  highlights: [
    { value: '15+', label: 'Materi visual & desain grafis' },
    { value: '10+', label: 'Event didokumentasikan' },
    { value: '200+', label: 'Siswa & guru di event' },
    { value: '20+', label: 'Panitia lintas divisi' },
  ],
}

// Section 8: semua penghargaan dari CV
export const awards = {
  title: ['Penghargaan'],
  items: [
    { year: 'Jun 2025', rank: 'Juara 1', name: 'FLS3N Cabang Fotografi', level: 'Kabupaten Kutai Timur' },
    { year: 'Nov 2024', rank: 'Harapan 3', name: 'Hackathon Web Design (Kids Hackathon 2024)', level: 'Nasional' },
    { year: 'Mei 2024', rank: 'Juara 1', name: 'Lomba Video Kreatif, STIPER Kutai Timur', level: 'Kabupaten' },
    { year: 'Mei 2024', rank: 'Peringkat 4', name: 'National Coding Competition, Web Landing Page', level: 'Nasional' },
    { year: '2023', rank: 'Peringkat 4', name: 'Web Design Competition, UPI', level: 'Nasional' },
  ],
}

export const skills = {
  title: ['Skill', '& Minat'],
  ghost: 'SKILLS',
  intro: 'Fondasi web yang sudah diuji di lomba nasional, plus dasar pemrograman yang terus diasah. Berikutnya: kecerdasan buatan.',
  // PLACEHOLDER: CV/resume tidak mencantumkan level. Angka level (0-100) hanya
  // mengatur panjang bar dan TIDAK ditampilkan. Sesuaikan dengan penilaianmu.
  items: [
    { name: 'HTML & CSS', proof: 'Hackathon & 2 kompetisi web nasional', level: 85 },
    { name: 'Web & UI Design', proof: 'Peringkat 4 WDC UPI', level: 80 },
    { name: 'JavaScript', proof: 'Landing page interaktif', level: 70 },
    { name: 'React', proof: 'Dasar', level: 55 },
    { name: 'Python, C, C++', proof: 'Dasar', level: 45 },
    { name: 'Fotografi & Videografi', proof: 'Juara 1 FLS3N & lomba video', level: 82 },
  ],
  interests: ['Kecerdasan Buatan', 'Pengembangan Web', 'Riset & Eksplorasi Masalah'],
  softSkills: ['Kerja tim', 'Komunikatif', 'Bertanggung jawab', 'Atur waktu', 'Cepat beradaptasi'],
}

export const gallery = {
  title: ['Lewat', 'Lensa'],
  ghost: 'GALLERY',
  note: { eyebrow: 'Juara 1 FLS3N Fotografi', text: 'Hasil jepretan saya. Foto terakhir: giliran saya di depan kamera.' },
  // Hasil fotografi Fadlan (urutan bisa diubah, caption & alt bebas diedit)
  items: [
    { src: '/photos/fotografi/fotografi-01-toko-kerajinan.webp', width: 1088, height: 1080, caption: 'Toko Kerajinan', alt: 'Perempuan berhijab memakai topi anyaman berhias motif warna-warni di toko kerajinan' },
    { src: '/photos/fotografi/fotografi-02-anyaman-rotan.webp', width: 1088, height: 1080, caption: 'Anyaman', alt: 'Tas anyaman rotan bermotif hitam putih tergantung di toko kerajinan' },
    { src: '/photos/fotografi/fotografi-03-merangkai-manik.webp', width: 1600, height: 900, caption: 'Merangkai Manik', alt: 'Dua tangan merangkai ikat kepala dari manik-manik berwarna' },
    { src: '/photos/fotografi/fotografi-04-mahkota-di-rumput.webp', width: 1600, height: 900, caption: 'Di Rumput', alt: 'Mahkota manik-manik dan topi anyaman diletakkan di atas rumput' },
    { src: '/photos/fotografi/fotografi-05-detail-motif.webp', width: 1600, height: 900, caption: 'Detail Motif', alt: 'Close-up topi anyaman dan ikat kepala manik-manik bermotif' },
    { src: '/photos/fotografi/fotografi-06-profil-peci-manik.webp', width: 1600, height: 900, caption: 'Profil', alt: 'Pemuda memakai peci manik-manik, difoto dari samping' },
    { src: '/photos/fotografi/fotografi-07-mahkota-dedaunan.webp', width: 1600, height: 900, caption: 'Mahkota I', alt: 'Mahkota manik-manik dengan hiasan taring di atas batu, berlatar dedaunan' },
    { src: '/photos/fotografi/fotografi-08-mahkota-ranting.webp', width: 900, height: 1600, caption: 'Mahkota II', alt: 'Mahkota manik-manik di atas batu dengan latar ranting dan air' },
    { src: '/photos/fotografi/fotografi-09-mahkota-tepi-air.webp', width: 1080, height: 1440, caption: 'Mahkota III', alt: 'Mahkota manik-manik di atas batu di tepi aliran air' },
    { src: '/photos/fotografi/fotografi-10-penari-cilik.webp', width: 1600, height: 1069, caption: 'Penari Cilik', alt: 'Anak perempuan berpakaian adat menari dengan bulu di depan mural bermotif tradisional' },
    { src: '/photos/fotografi/fotografi-11-penari-kipas-bulu.webp', width: 1600, height: 1069, caption: 'Gerak', alt: 'Anak berpakaian adat menari dengan kipas bulu di depan mural' },
    { src: '/photos/fotografi/fotografi-12-penari-tersenyum.webp', width: 960, height: 640, caption: 'Senyum', alt: 'Anak berpakaian adat tersenyum sambil menari di depan mural' },
    { src: '/photos/fotografi/fotografi-13-cahaya-dapur.webp', width: 1200, height: 1600, caption: 'Cahaya Dapur', alt: 'Cahaya matahari masuk lewat jendela ke dapur dengan panci di atas tungku' },
    { src: '/photos/fotografi/fotografi-14-mahkota-berkas-cahaya.webp', width: 1080, height: 1440, caption: 'Sinar', alt: 'Mahkota manik-manik di atas batu tersorot berkas cahaya' },
  ],
  // Foto diri, tampil di akhir galeri
  self: [
    { src: '/photos/diri/diri-kampus-its.webp', width: 960, height: 1280, caption: 'Kampus ITS', alt: 'Fadlan memakai jas almamater ITS di depan gedung rektorat' },
  ],
}

export const contact = {
  ghost: 'CONTACT',
  heading: ['Ada proyek?', 'Mari ngobrol.'],
  sub: 'Terbuka untuk magang, kolaborasi proyek web, dan tim lomba.',
  email: 'fadlannayat@gmail.com', // dari resume (CV lama memakai fadlanf938@gmail.com)
  socials: [
    { label: 'LinkedIn', url: 'https://www.linkedin.com/in/fadlan-iffat-inayat-319346302/' },
    { label: 'GitHub', url: 'https://github.com/nnayyt7' },
    // Tambahkan Instagram dll. jika perlu
  ],
  // Tombol utama: chat WhatsApp
  whatsapp: { label: 'Chat WhatsApp', url: 'https://wa.me/6285750197549' },
}

// Model 3D opsional: taruh GLB di public/models lalu isi path-nya.
// Kalau null, website memakai objek prosedural (kubus glossy + wireframe lime).
export const model3d = {
  url: null, // contoh: '/models/hero.glb'
}
