# ODYSSEY 2027 — Pure HTML, CSS & JavaScript Scrollytelling Website

Website pengalaman menyambut Tahun Baru 2027 bergaya sinematik *scroll-driven* yang dibangun sepenuhnya menggunakan **HTML, CSS, dan JavaScript murni** — tanpa perlu `npm`, React, atau proses *build*, sehingga siap langsung dibuka dan dijalankan di **Visual Studio Code**.

## Struktur File

- `index.html` — Struktur halaman lengkap + muatan CDN (`GSAP`, `Lenis`, `Three.js`, Google Fonts)
- `style.css` — Seluruh desain responsif & gaya sinematik murni
- `script.js` — Seluruh logika interaktif (terbagi rapi menjadi 9 bagian berlabel)
- `scenes/` — 6 aset visual sinematik 16:9
- `scripts/extract-frames.sh` — Utilitas opsional jika ingin memakai frame video MP4 sendiri

## Cara Membuka di Visual Studio Code

1. Buka **Visual Studio Code** → klik **File → Open Folder...** lalu pilih folder proyek ini.
2. Pasang ekstensi **Live Server** (oleh *Ritwick Dey*) jika belum terpasang.
3. Klik kanan `index.html` → pilih **Open with Live Server** (atau klik tombol **Go Live** di pojok kanan bawah VS Code).
4. Website langsung terbuka di browser secara otomatis!

> *(Catatan: gunakan Live Server / HTTP server lokal dan bukan `file://` langsung agar YouTube Music Player dan fitur ekspor PNG berjalan optimal.)*

## Fitur Utama

- **Scroll-Driven Cinematic Canvas** — 6 babak sinematik dengan kamera virtual *dolly zoom*, *parallax*, dan transisi cahaya emas.
- **Partikel 3D Interaktif (Three.js)** — fisika partikel berubah otomatis tiap babak scroll.
- **Live Countdown 2027, 4 Pillars & Time Capsule** — simpan resolusi 2027 di browser + unduh **Kartu Kenangan PNG**.
- **Langit Malam Kembang Api 2027** — klik tombol *Nyalakan Kembang Api* untuk bermain kembang api layar penuh dengan 6 gaya (termasuk ledakan angka **`2027`**), 4 palet warna, pantulan danau real-time, dan tombol *Foto Langit*.
- **Autoplay Musik (*ABBA — Dancing Queen*)** — kontrol manual *Play/Pause*, *Mute/Unmute*, dan *Volume* selalu tersedia.
