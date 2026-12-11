# ODYSSEY 2027 — Cinematic Scrollytelling Website

Website pengalaman menyambut Tahun Baru 2027 bergaya sinematik *scroll-driven* (terinspirasi teknik scrollytelling Apple / brand modern 2026) yang menggabungkan:

- **Hybrid Cinematic `<canvas>` Engine** — virtual camera dolly zoom, optical portal cross-dissolve, scroll-velocity boost, dan mouse parallax.
- **Three.js 3D Particle & Interactive Fireworks Layer** — partikel 3D yang berubah fisika di setiap babak + kembang api interaktif (klik di mana saja di Babak II).
- **Lenis + GSAP ScrollTrigger** — smooth scrolling 60fps yang presisi dengan tipografi editorial.
- **Editorial Interlude & 2027 Time Capsule** — live countdown 2027, galeri *4 Pillars of 2027*, dinding harapan tersimpan di `localStorage`, serta ekspor kartu kenangan PNG.
- **Plug-and-Play Video Frame Sequence Mode** — siap pakai jika suatu saat ingin mengganti visual dengan video MP4 Anda sendiri.

## Menjalankan Proyek

```bash
npm install
npm run dev
```

## Menggunakan Video Sendiri (Opsional)

1. Ekstrak video MP4/MOV Anda menjadi urutan gambar WebP:
   ```bash
   chmod +x scripts/extract-frames.sh
   ./scripts/extract-frames.sh video-anda.mp4 24
   ```
2. Buka `src/config/experience.js`, ubah `ENGINE_CONFIG.mode` menjadi `'frames'` dan sesuaikan `frameCount` dengan jumlah frame yang dihasilkan.
