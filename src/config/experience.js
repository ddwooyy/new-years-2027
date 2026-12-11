/**
 * ODYSSEY 2027 — Master Experience Configuration
 *
 * Dual-mode visual engine:
 * 1. Default ('hybrid'): Smooth scroll-driven virtual camera fly-through across
 *    6 bespoke ultra-HD scenes + live Three.js 3D particle & fireworks layer.
 * 2. Video Sequence ('frames'): Drop extracted video frames into `public/frames/`
 *    using `scripts/extract-frames.sh` and set `mode: 'frames'`.
 */

export const ENGINE_CONFIG = {
  mode: 'hybrid', // 'hybrid' | 'frames'
  videoSequence: {
    frameCount: 180,
    pathPrefix: '/frames/frame_',
    extension: 'webp',
    padLength: 4,
  },
  targetDateISO: '2027-01-01T00:00:00',
};

export const SCENES = [
  {
    id: 'horizon',
    chapter: '01',
    label: 'Twilight Horizon',
    meta: 'DEC 31 · 23:15 · LAST LIGHT OF 2026',
    src: '/scenes/scene-01-horizon.jpg',
    // Camera keyframes for smooth dolly fly-through (progress 0 -> 1 within scene)
    camera: {
      scaleStart: 1.02,
      scaleEnd: 1.24,
      panXStart: 0,
      panXEnd: 0,
      panYStart: 0.015,
      panYEnd: -0.02,
      rotateStart: 0,
      rotateEnd: 0.4,
    },
    particleMode: 'twilight',
    align: 'center',
    eyebrow: 'A NEW YEAR ODYSSEY',
    headline: ['FROM 2026', 'TO 2027'],
    subtitle: 'Scroll perlahan untuk menembus batas waktu menuju babak baru.',
  },
  {
    id: 'skyline',
    chapter: '02',
    label: 'City of Lights',
    meta: 'DEC 31 · 23:42 · ALT 1,900 METERS',
    src: '/scenes/scene-02-skyline.jpg',
    camera: {
      scaleStart: 1.04,
      scaleEnd: 1.32,
      panXStart: -0.015,
      panXEnd: 0.015,
      panYStart: 0.01,
      panYEnd: -0.025,
      rotateStart: -0.4,
      rotateEnd: 0.5,
    },
    particleMode: 'warp',
    align: 'bottom-left',
    eyebrow: 'CHAPTER 02 · MOMENTUM',
    headline: ['EVERY MILE', 'LED TO THIS'],
    subtitle: 'Setiap langkah, tantangan, dan tawa tahun lalu menjadi cahaya penuntun malam ini.',
  },
  {
    id: 'lanterns',
    chapter: '03',
    label: 'Sky of Wishes',
    meta: 'DEC 31 · 23:54 · ASCENDING LANTERNS',
    src: '/scenes/scene-03-lanterns.jpg',
    camera: {
      scaleStart: 1.05,
      scaleEnd: 1.26,
      panXStart: 0.015,
      panXEnd: -0.015,
      panYStart: 0.03,
      panYEnd: -0.035,
      rotateStart: 0.3,
      rotateEnd: -0.35,
    },
    particleMode: 'lanterns',
    align: 'top-right',
    eyebrow: 'CHAPTER 03 · ASPIRATION',
    headline: ['CARRY YOUR', 'BRIGHTEST WISHES'],
    subtitle: 'Lepaskan yang berat, simpan yang bermakna, dan biarkan harapan mengangkasa.',
  },
  {
    id: 'clockwork',
    chapter: '04',
    label: 'Midnight Portal',
    meta: 'DEC 31 · 23:59:50 · CELESTIAL CHRONOMETER',
    src: '/scenes/scene-04-clockwork.jpg',
    camera: {
      scaleStart: 1.02,
      scaleEnd: 1.36,
      panXStart: 0,
      panXEnd: 0,
      panYStart: 0,
      panYEnd: 0,
      rotateStart: -0.8,
      rotateEnd: 1.4,
    },
    particleMode: 'vortex',
    align: 'center-right',
    eyebrow: 'CHAPTER 04 · THE THRESHOLD',
    headline: ['TEN SECONDS', 'TO ETERNITY'],
    subtitle: 'Di titik temu dua tahun, satu tarikan napas mengubah segalanya.',
  },
  {
    id: 'fireworks',
    chapter: '05',
    label: 'Midnight Ignition',
    meta: 'JAN 01 · 00:00:00 · CELEBRATION',
    src: '/scenes/scene-05-fireworks.jpg',
    camera: {
      scaleStart: 1.03,
      scaleEnd: 1.25,
      panXStart: -0.01,
      panXEnd: 0.01,
      panYStart: 0.02,
      panYEnd: -0.02,
      rotateStart: 0,
      rotateEnd: -0.4,
    },
    particleMode: 'fireworks',
    align: 'bottom-left',
    eyebrow: 'CHAPTER 05 · IGNITION',
    headline: ['IGNITE', 'THE NEW ERA'],
    subtitle: 'Langit pecah oleh kilau emas—saatnya merayakan lembaran baru 2027.',
  },
  {
    id: 'dawn',
    chapter: '06',
    label: 'First Light 2027',
    meta: 'JAN 01 · 06:04 · FIRST SUNRISE',
    src: '/scenes/scene-06-dawn.jpg',
    camera: {
      scaleStart: 1.02,
      scaleEnd: 1.18,
      panXStart: 0,
      panXEnd: 0,
      panYStart: 0.02,
      panYEnd: -0.015,
      rotateStart: 0,
      rotateEnd: 0,
    },
    particleMode: 'dawn',
    align: 'center',
    eyebrow: 'THE HORIZON IS YOURS',
    headline: ['WELCOME', '2027'],
    subtitle: 'Fajar pertama telah tiba. Klik tombol di bawah untuk bermain kembang api di langit malam 2027.',
  },
];

export const PILLARS_2027 = [
  {
    id: 'clarity',
    number: 'I',
    title: 'Clarity',
    subtitle: 'Kejernihan Arah',
    description:
      'Memilih fokus yang benar-benar penting, menyingkirkan kebisingan, dan melangkah dengan ketenangan.',
    accent: '#C99E52',
    image: '/scenes/scene-01-horizon.jpg',
  },
  {
    id: 'courage',
    number: 'II',
    title: 'Courage',
    subtitle: 'Keberanian Memulai',
    description:
      'Melampaui batas lama, mengambil lompatan kreatif, dan menyambut peluang yang belum pernah disentuh.',
    accent: '#B77B3B',
    image: '/scenes/scene-02-skyline.jpg',
  },
  {
    id: 'craft',
    number: 'III',
    title: 'Craft',
    subtitle: 'Karya Bermakna',
    description:
      'Menciptakan setiap detail dengan dedikasi, rasa ingin tahu, dan standar kualitas yang melampaui ekspektasi.',
    accent: '#8E6D3B',
    image: '/scenes/scene-04-clockwork.jpg',
  },
  {
    id: 'wonder',
    number: 'IV',
    title: 'Wonder',
    subtitle: 'Syukur & Kebersamaan',
    description:
      'Merayakan momen kecil bersama orang-orang tersayang dan menjaga rasa kagum di setiap perjalanan baru.',
    accent: '#A98349',
    image: '/scenes/scene-03-lanterns.jpg',
  },
];

export const INITIAL_CAPSULES = [
  {
    id: 'seed-1',
    author: 'Alya Pratama',
    pillar: 'Clarity',
    wish: 'Menjaga ritme hidup lebih tenang, hadir sepenuhnya di setiap momen, dan menuntaskan karya yang lama tertunda.',
    date: 'DEC 2026',
  },
  {
    id: 'seed-2',
    author: 'Raka Mahendra',
    pillar: 'Courage',
    wish: 'Berani meluncurkan produk impian di kuartal pertama 2027 dan menjelajah tiga kota baru bersama keluarga.',
    date: 'DEC 2026',
  },
  {
    id: 'seed-3',
    author: 'Nadia Kusuma',
    pillar: 'Craft',
    wish: 'Belajar teknologi baru setiap pekan, membangun website yang memukau, dan berbagi ilmu lebih luas.',
    date: 'DEC 2026',
  },
  {
    id: 'seed-4',
    author: 'Dimas Setiawan',
    pillar: 'Wonder',
    wish: 'Kesehatan prima untuk orang tua, lebih banyak perjalanan bermakna, dan penuh rasa syukur sepanjang 2027.',
    date: 'DEC 2026',
  },
];
