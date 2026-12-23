# BLUEPRINT FINAL — Website Undangan "Rekreasi Fungsionaris Hermestha (Frontiers 2027)"

Dokumen ini adalah spesifikasi arsitektur frontend **production-ready** untuk aplikasi Single Page Application (SPA) undangan digital **Frontiers 2027 — Hermestha FK Undiksha**. Dirancang agar dapat langsung dieksekusi oleh developer maupun AI coding tanpa ambiguitas.

---

## 1. Ringkasan Arsitektur & Tech Stack

* **Framework:** React 18+ (Vite)
* **Styling:** Tailwind CSS v3/v4 + CSS Custom Properties (`:root`)
* **Animasi:** **Framer Motion** (untuk transisi antar-View, choreography buka amplop, dan scroll-reveal `whileInView` bergaya WAAPI) + **CSS Keyframes** ringan (untuk animasi *ambient loop* seperti kelopak jatuh, daun bergoyang, dan asap bus agar performa 60fps di mobile).
* **QR Code Dinamis:** `qrcode.react` (SVG rendering tajam untuk Desktop QR Blocker).
* **Ikon UI:** `lucide-react` (kontrol audio, ikon copy link, dll.).
* **Routing:** **Tanpa React Router / Tanpa perpindahan URL.** Navigasi 3 View dikelola murni melalui React State agar URL asli beserta query `?to=` tetap utuh.

---

## 2. Audit Desain Visual (Design System)

Suasana visual menggabungkan nuansa **Picnic / Botanical Scrapbook** (rumput hijau, kelopak bunga pink, kertas kraft, polaroid + push-pin, papan kayu glamping) dengan penutup **Playful Roadtrip** (langit senja/biru, awan pastel, bus pink).

### 2.1 Palet Warna (Hex)

| Token CSS | Hex | Penggunaan |
| :--- | :--- | :--- |
| `--color-grass-base` | `#5E8B22` | Base fallback latar rumput (`01`, `03b`) |
| `--color-kraft-main` | `#C3A280` | Badan amplop kertas kraft (`01`, `01b`) |
| `--color-wax-seal` | `#5C3222` | Warna lilin segel amplop (`01`) |
| `--color-hermestha-blue` | `#232A8A` | Logo bulat Hermestha FK Undiksha |
| `--color-blush-bg` | `#FCEAE9` | Latar penuh View 2 (`02-pesan-suara`) & kartu undangan (`01b`) |
| `--color-blush-pill` | `#EBB9C4` | Tombol "Open" (`01`) & kotak "Kegiatan" (`03c`: `#D6889B`) |
| `--color-mocha-text` | `#9E7E63` | Teks utama, ikon pause, dan progress waveform di View 2 |
| `--color-peach-wave` | `#E8CFAF` | Track waveform yang belum terputar di View 2 |
| `--color-paper-cream` | `#F6F2E9` | Kertas catatan bergaris (`03a`, `03c`) & kalender perangko (`03b`) |
| `--color-wood-dark` | `#261A13` | Dasar papan kayu gelap transisi `03c` → `03d` |
| `--color-heart-red` | `#D96B6B` | Lingkaran hati hand-drawn tanggal 3 & 4 Januari (`03b`) |
| `--color-sky-top` | `#1C2E35` | Gradasi langit atas penutup (`03d`) |
| `--color-sky-bottom` | `#8ED1E8` | Gradasi langit cerah bawah (`03d`) |
| `--color-frontiers-pink` | `#FF6EB4` | Tipografi "Frontiers" & badan bus pink (`03d`) |
| `--color-asphalt` | `#4E5363` | Jalan aspal penutup (`03d`) |

### 2.2 Tipografi (Google Fonts)

1. **Display Script (Inisial "S" pada *Surat*, "F" pada *Frontiers*):** `Pinyon Script` atau `Great Vibes` (400).
2. **Display Serif ("URAT", "You Are Invited!", "rontiers"):** `Playfair Display` (600, 700, 700i) atau `Cormorant Garamond` (600, 700).
3. **Body & Heading Modern ("Special untukmu", "Fungsionaris", "Refreshing yuks!", "Stay 2D1N", "See You in"):** `Poppins` (400, 500, 600, 700, 800) — mendukung gaya *italic* untuk kutipan View 2.

---

## 3. Arsitektur SPA & State Management

Gunakan satu state terpusat di `App.jsx` (atau `InvitationContext.jsx`):

```ts
type ViewState = 'cover' | 'voice' | 'letter';

interface AppState {
  activeView: ViewState;          // Default: 'cover'
  isEnvelopeOpening: boolean;     // True saat animasi 01 -> 01b berjalan (±1.6s)
  guestName: string;              // Dari URL `?to=`, fallback: "Fungsionaris Hermestha 2026"
  isBgmPlaying: boolean;          // Status musik latar (BGM)
  isVoicePlaying: boolean;        // Status pesan suara di View 2
  isMobileViewport: boolean;      // True jika window.innerWidth <= 540
}
```

### Aturan Personalisasi `?to=`

* Baca `new URLSearchParams(window.location.search).get('to')`.
* Lakukan sanitasi dasar (trim, decodeURI).
* Jika `?to=` ada (misal `?to=Budi+Santoso`), tampilkan **"Budi Santoso"** sebagai nama penerima di View 1 (di atas atau menggantikan teks default) dan pertahankan sub-label **"Fungsionaris Hermestha 2026"**. Jika kosong, tampilkan **"Fungsionaris Hermestha 2026"**.

### Manajemen Audio (Handoff BGM & Voice Note)

Sesuai kebijakan autoplay browser mobile:

1. **Trigger Gesture:** Klik pertama pada **Wax Seal** atau tombol **Open** di View 1 membuka izin audio browser.
2. **Transisi ke View 2:** Saat masuk View 2, **Voice Note Ketua (`0:18`)** otomatis diputar (`voiceAudio.play()`). Jika ada BGM, putar BGM dengan volume sangat kecil (`0.15`) atau tunda pemutaran BGM sampai View 2 selesai.
3. **Transisi ke View 3:** Saat Voice Note selesai atau tombol **"Lewati sambutan"** diklik, hentikan `voiceAudio`, lalu naikkan volume BGM ke normal (`0.6`) dengan *fade-in* halus. Tampilkan tombol floating bulat kanan-bawah (equalizer 4-bar seperti di referensi) untuk *mute/unmute* BGM di View 3.

---

## 4. Logika Mobile-Only & Desktop QR Blocker (`> 540px`)

### 4.1 Deteksi Viewport (`useViewportGate.js`)

* Gunakan `window.innerWidth <= 540` dengan listener `resize` (di-debounce 100ms).
* **Jika `<= 540px` (Mobile):** Render container utama fullscreen (`w-full min-h-[100svh] max-w-[540px] mx-auto overflow-x-hidden relative`). Tidak boleh ada scrollbar horizontal.
* **Jika `> 540px` (Desktop / Tablet):** **Jangan render** komponen undangan (atau unmounted) agar audio tidak berjalan di latar belakang. Render komponen `<DesktopQrGate />`.

### 4.2 Desain `<DesktopQrGate />`

* **Tema:** Senada dengan View 2 & tema scrapbook (latar `#FCEAE9` dengan aksen kelopak bunga halus di sudut dan kartu kertas `#F6F2E9` berbayangan lembut).
* **Konten:**
  1. Logo **Hermestha FK Undiksha** + Judul **"Frontiers 2027"**.
  2. Sapaan personal jika `?to=` terdeteksi (misal: *"Halo, Budi Santoso!"*).
  3. **QR Code Dinamis** menggunakan `<QRCodeSVG value={window.location.href} size={200} />` (otomatis membawa query `?to=` yang sedang aktif).
  4. Instruksi singkat: *"Undangan ini dirancang khusus untuk pengalaman layar ponsel. Scan QR Code di atas menggunakan kamera HP kamu."*
  5. Tombol sekunder **"Salin Link Undangan"** (dengan feedback toast *"Link tersalin!"*).

---

## 5. Pemetaan Animasi & Ritme (`REFERENSI_FLOW.md` → 3 View SPA)

### 5.1 View 1: Surat Interaktif (`01` → `01b`)

Mengadaptasi choreography *Sutra Kirana* (±1.5 detik total) ke aset amplop kraft Hermestha:

* **State Awal (`01-surat-interaktif`):**
  * Latar rumput penuh + animasi *ambient* kelopak bunga pink jatuh perlahan (`CSS keyframes`, durasi 6–10s, loop).
  * Amplop miring `-2.5deg` dengan `drop-shadow` berlapis. Bunga lily pink di sudut kiri bawah melakukan *gentle sway* (loop 5.8s).
  * **Hotspot Interaktif:** Baik **Wax Seal** (tengah amplop) maupun tombol pill **"Open"** memicu fungsi `handleOpenEnvelope()`. Beri efek *pulse* halus pada Wax Seal.
* **Choreography Saat Dibuka (`01` → `01b`):**
  1. `t = 0ms`: Teks cover ("SURAT Special untukmu", nama fungsionaris, tombol "Open") *fade out* (`300ms`).
  2. `t = 150ms`: Wax Seal membesar sedikit lalu *scale down / crack* menghilang (`400ms`), bunga lily bergeser keluar ke kiri bawah (`450ms`).
  3. `t = 350ms`: Flap amplop terbuka ke atas (`rotateX(180deg)`, origin top, `350ms`).
  4. `t = 550ms`: Kartu undangan pink ("You Are Invited!" + tumpukan polaroid + "Frontiers 2027") naik keluar dari dalam kantong amplop (`y: 120 -> 0`, `1100ms`, easing `[0.22, 1, 0.36, 1]`).
  5. `t = 1800ms`: Transisi *cross-fade* lembut ke **View 2** (`500ms`).

### 5.2 View 2: Pesan Suara (`02-pesan-suara`)

Mengadaptasi *Welcome Overlay (`vou-overlay`)* menjadi View penuh yang intim:

* **Masuk:** Latar `#FCEAE9` muncul mulus. Teks *"dari **Ketua**"* dan kutipan *"Untukmu, pokoknya harus datang ..."* masuk dengan *fade + rise* (`900ms`, easing `[0.22, 1, 0.36, 1]`).
* **Pemutar Waveform Interaktif:**
  * Tombol bulat Play/Pause di kiri, durasi hitung mundur/berjalan (`0:18` / `0:00`) di kanan.
  * **Waveform SVG:** Gunakan 2 layer `<path>` SVG gelombang sinusoidal yang bertumpuk (layer bawah `#E8CFAF`, layer atas `#9E7E63` dengan `clipPath` lebar dinamis `0%` → `100%` mengikuti `currentTime / duration`).
* **Keluar ke View 3:**
  * Otomatis berpindah ke View 3 saat audio selesai (`onEnded`), **ATAU** seketika saat pengguna menekan **"Lewati sambutan"**.

### 5.3 View 3: Isi Surat Panjang Scrollable (`03a` → `03d`)

**SATU halaman vertikal menyambung mulus** tanpa *scroll-snap* kaku. Setiap elemen teks/foto menggunakan *scroll-reveal* ala WAAPI referensi: `opacity: 0 → 1` (`1000ms`) + `y: 28 → 0` (`900ms`, `cubic-bezier(0.22, 1, 0.36, 1)`), dipicu sekali (`viewport={{ once: true, amount: 0.2 }}`).

1. **Zona A — Hero Pembuka (`03a`):**
   * Kertas bergaris "Frontiers 2027" + polaroid kiri/kanan muncul berurutan (*stagger* 120ms).
   * Dua ilustrasi tangan (kiri & kanan) masuk perlahan dari tepi layar (`x: -40 -> 0` dan `x: 40 -> 0`).
   * Dedaunan tropis di bagian bawah bertindak sebagai **jembatan transisi alami** ke Zona B, dengan animasi *idle breathe/sway* (`5.8s`).
   * Indikator **"Scroll down"** + panah kapsul memantul lembut (*bounce loop*).
2. **Zona B — Kalender Acara (`03b`):**
   * Menyambung langsung di bawah dedaunan Zona A dengan latar rumput hijau + kelopak jatuh.
   * Kartu kalender perangko (**Januari 2027**) naik dengan *fade + scale* (`0.96 -> 1`).
   * **Detail Spesial:** Lingkaran hati merah pada tanggal **3** dan **4** digambar secara animasi (`pathLength: 0 -> 1`, `800ms`) saat kalender masuk viewport.
   * Bagian bawah memiliki tepi papan kayu miring yang menyambung mulus ke Zona C.
3. **Zona C — Stay 2D1N & Fasilitas (`03c`):**
   * Latar tekstur papan kayu vertikal.
   * Kertas catatan besar ditempel push-pin merah & binder clip + sticky note pink.
   * Foto kamar glamping (dengan washi tape), kotak pink **"Kegiatan"**, logo **kubu.camp**, dan daftar **"Fasilitas Kamar"** muncul bertahap (*staggered reveal*).
   * Foto-foto polaroid di tepi kiri/kanan diberi efek *parallax* ringan saat di-scroll.
   * *Catatan Copywriting:* Perbaiki typo pada desain `"Breakfeast"` menjadi `"Breakfast"`.
4. **Zona D — Penutup Roadtrip (`03d`):**
   * Transisi gelap dari papan kayu bawah Zona C ke gradasi langit malam → biru cerah.
   * Awan-awan pastel bergerak perlahan secara horizontal (*ambient drift* lambat).
   * Teks **"See You in"** dan tipografi besar **"Frontiers"** muncul dengan *fade + rise*.
   * **Bus Pink:** Masuk dari sisi kiri ke posisi kanan-tengah saat zona terlihat, lalu melakukan animasi *idle engine bounce* (getaran halus 2px) disertai kepulan asap knalpot yang mengembang & memudar (*loop*).

---

## 6. Daftar Wajib Ekspor Aset (`/public/assets/`)

Agar setiap elemen dapat dianimasikan secara independen dengan tajam dan ringan, ekspor aset berikut secara terpisah (disarankan format `.webp` transparan untuk ukuran kecil, atau `.png` jika perlu):

| Folder & Nama File | Format | Deskripsi Aset | Peran Animasi |
| :--- | :--- | :--- | :--- |
| **Global / Shared** |  |  |  |
| `/assets/shared/logo-hermestha.png` | PNG | Logo bulat biru Hermestha FK Undiksha | Header `01b`, `03a`, `03c`, QR Gate |
| `/assets/shared/bg-grass-tile.webp` | WEBP | Tekstur rumput hijau seamless (tanpa kelopak) | Latar View 1 & Zona `03b` |
| `/assets/shared/petals-overlay.png` | PNG | 3–4 variasi kelopak bunga pink terpisah | Partikel jatuh *ambient* |
| `/assets/shared/pin-red.png` | PNG | Push-pin merah 3D transparan | Pin polaroid & kertas catatan |
| **View 1 (Amplop Interaktif)** |  |  |  |
| `/assets/view1/env-back.png` | PNG | Badan belakang amplop kraft | Layer dasar amplop |
| `/assets/view1/env-flap.png` | PNG | Tutup segitiga atas amplop kraft | Dirotasi `rotateX` saat dibuka |
| `/assets/view1/env-pocket.png` | PNG | Kantong depan amplop kraft | Menutupi bagian bawah kartu |
| `/assets/view1/wax-seal.png` | PNG | Segel lilin cokelat berlogo Hermestha | Hotspot klik + animasi pecah |
| `/assets/view1/flower-lily.png` | PNG | Bunga lily pink sudut kiri amplop | Idle sway + geser keluar |
| `/assets/view1/btn-flower-accent.png` | PNG | Aksen kelopak merah tua di tombol Open | Dekorasi dalam tombol pill |
| `/assets/view1/card-preview-01b.webp` | WEBP | Kartu pink "You Are Invited!" + polaroid | Naik keluar dari amplop (`01b`) |
| **View 2 (Pesan Suara)** |  |  |  |
| `/assets/audio/voice-ketua.mp3` | MP3 | Rekaman pesan suara Ketua (±18 detik) | Diputar otomatis di View 2 |
| `/assets/audio/bgm-frontiers.mp3` | MP3 | Musik latar santai/akustik (loop) | Diputar di View 3 |
| **View 3 — Zona A (`03a`)** |  |  |  |
| `/assets/view3/paper-frontiers.png` | PNG | Kertas bergaris bertuliskan "Frontiers 2027" | Hero center `03a` |
| `/assets/view3/hand-left.png` | PNG | Ilustrasi tangan kiri memegang kertas | Slide-in dari kiri |
| `/assets/view3/hand-right-pen.png` | PNG | Ilustrasi tangan kanan memegang pena | Slide-in dari kanan |
| `/assets/view3/leaves-divider.png` | PNG | Rangkaian daun hijau tropis | Pemisah mulus `03a` → `03b` + sway |
| **View 3 — Zona B (`03b`)** |  |  |  |
| `/assets/view3/wood-edge-divider.png` | PNG | Potongan tepi papan kayu miring | Pemisah mulus `03b` → `03c` |
| **View 3 — Zona C (`03c`)** |  |  |  |
| `/assets/view3/bg-wood-plank.webp` | WEBP | Tekstur papan kayu vertikal (terang ke gelap) | Latar Zona `03c` |
| `/assets/view3/paper-notebook.png` | PNG | Kertas catatan besar bergaris | Container detail 2D1N |
| `/assets/view3/binder-sticky-note.png` | PNG | Klip binder besi + sticky note pink | Dekorasi kanan atas kertas |
| `/assets/view3/logo-kubu-camp.png` | PNG | Logo bulat putih `kubu.camp` | Badge venue glamping |
| `/assets/view3/photo-room-1.webp` | WEBP | Foto interior kamar glamping | Ditempel washi tape |
| `/assets/view3/photo-room-2.webp` | WEBP | Foto eksterior kabin glamping | Ditempel washi tape |
| `/assets/view3/ribbon-pink.png` | PNG | Pita pink kecil bawah kertas | Dekorasi bawah `03c` |
| `/assets/view3/polaroid-1.webp` s/d `4.webp` | WEBP | Foto-foto kebersamaan fungsionaris | Tersebar di `03a` & `03c` |
| **View 3 — Zona D (`03d`)** |  |  |  |
| `/assets/view3/clouds-layer.png` | PNG | Ilustrasi awan pastel grainy | Parallax/drift horizontal |
| `/assets/view3/bushes-road.png` | PNG | Semak hijau di tepi jalan | Layer belakang bus |
| `/assets/view3/bus-pink.png` | PNG | Ilustrasi bus pink Frontiers | Slide-in + engine bounce |
| `/assets/view3/bus-smoke.png` | PNG | Kepulan asap knalpot transparan | Loop scale + fade |

> **Catatan:** Elemen seperti kalender perangko (`03b`), waveform (`02`), kotak kegiatan (`03c`), dan jalan aspal (`03d`) lebih baik dibangun dengan **HTML/CSS + SVG** agar teks tajam di semua resolusi DPR dan mudah diubah jika ada revisi tanggal/fasilitas.

---

## 7. Struktur Folder & Spesifikasi Komponen React

```text
frontiers-2027-invitation/
├── public/
│   └── assets/
│       ├── audio/
│       ├── shared/
│       ├── view1/
│       └── view3/
├── src/
│   ├── components/
│   │   ├── gate/
│   │   │   └── DesktopQrGate.jsx        # Halaman QR Blocker (> 540px)
│   │   ├── view1/
│   │   │   ├── CoverEnvelopeView.jsx    # Container View 1 (01 -> 01b)
│   │   │   └── FallingPetals.jsx        # Partikel kelopak bunga CSS
│   │   ├── view2/
│   │   │   ├── VoiceNoteView.jsx        # Container View 2 (02)
│   │   │   └── WaveformPlayer.jsx       # SVG Waveform + kontrol audio
│   │   ├── view3/
│   │   │   ├── LongLetterView.jsx       # Wrapper 1-halaman scrollable
│   │   │   ├── SectionHero03a.jsx       # Zona A: You Are Invited & Tangan
│   │   │   ├── SectionCalendar03b.jsx   # Zona B: Kalender Januari 2027
│   │   │   ├── SectionStay03c.jsx       # Zona C: Stay 2D1N & Fasilitas
│   │   │   └── SectionClosing03d.jsx    # Zona D: See You & Bus Pink
│   │   └── shared/
│   │       ├── AudioController.jsx      # Tombol floating BGM equalizer
│   │       └── Reveal.jsx               # Wrapper Framer Motion (fade+rise)
│   ├── hooks/
│   │   ├── useViewportGate.js           # Deteksi lebar layar <= 540px
│   │   ├── useGuestName.js              # Parsing query parameter `?to=`
│   │   └── useAudioManager.js           # Handoff audio Voice Note & BGM
│   ├── styles/
│   │   ├── tokens.css                   # Variabel warna & font
│   │   └── ambient.css                  # Keyframes ringan (petals, sway, bus)
│   ├── App.jsx                          # State utama SPA & AnimatePresence
│   └── main.jsx
├── index.html                           # Load Google Fonts & meta viewport
├── tailwind.config.js
└── package.json
```

---

## 8. Catatan QA & Edge Cases (Production-Ready)

1. **Viewport Mobile (`100svh`):** Gunakan `min-h-[100svh]` (bukan `100vh`) untuk View 1 dan View 2 agar tidak terpotong oleh *address bar* dinamis di Safari iOS dan Chrome Android.
2. **Reduced Motion:** Tambahkan dukungan `@media (prefers-reduced-motion: reduce)` dan `useReducedMotion()` dari Framer Motion untuk menonaktifkan partikel jatuh dan memperhalus transisi.
3. **Preloading Aset Kritis:** Preload aset `view1` dan `voice-ketua.mp3` saat halaman pertama kali dibuka agar animasi buka amplop dan pemutaran suara tidak tersendat.
4. **Koreksi Konten:** Pastikan teks `"Breakfeast"` di `03c` ditulis sebagai **`Breakfast`**, dan pastikan kalender `03b` menampilkan bulan **Januari 2027** dengan penanda hati pada tanggal **3** (Minggu) dan **4** (Senin) sesuai desain.