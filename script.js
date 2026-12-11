/* ==========================================================================
   ODYSSEY 2027 — Complete Pure Vanilla JavaScript Application
   Open in Visual Studio Code -> Right-click index.html -> Open with Live Server
   ========================================================================== */

(() => {
  'use strict';

  /* ========================================================================
     1. CONFIGURATION & CONTENT DATA (Mudah Diedit Di Sini!)
     ======================================================================== */
  const ENGINE_CONFIG = {
    mode: 'hybrid', // 'hybrid' | 'frames' (ubah ke 'frames' jika pakai video sendiri)
    videoSequence: {
      frameCount: 180,
      pathPrefix: './frames/frame_',
      extension: 'webp',
      padLength: 4,
    },
    targetDateISO: '2027-01-01T00:00:00',
    youtubeVideoId: 'xFrGuyw1V8s', // ABBA - Dancing Queen
  };

  const SCENES = [
    {
      id: 'horizon',
      chapter: '01',
      label: 'Twilight Horizon',
      src: './scenes/scene-01-horizon.jpg?v=4k',
      camera: {
        scaleStart: 1.0,
        scaleEnd: 1.14,
        panXStart: 0,
        panXEnd: 0,
        panYStart: 0.01,
        panYEnd: -0.014,
        rotateStart: 0,
        rotateEnd: 0.25,
      },
    },
    {
      id: 'skyline',
      chapter: '02',
      label: 'City of Lights',
      src: './scenes/scene-02-skyline.jpg?v=4k',
      camera: {
        scaleStart: 1.01,
        scaleEnd: 1.16,
        panXStart: -0.01,
        panXEnd: 0.01,
        panYStart: 0.008,
        panYEnd: -0.016,
        rotateStart: -0.25,
        rotateEnd: 0.3,
      },
    },
    {
      id: 'lanterns',
      chapter: '03',
      label: 'Sky of Wishes',
      src: './scenes/scene-03-lanterns.jpg?v=4k',
      camera: {
        scaleStart: 1.01,
        scaleEnd: 1.15,
        panXStart: 0.01,
        panXEnd: -0.01,
        panYStart: 0.018,
        panYEnd: -0.02,
        rotateStart: 0.2,
        rotateEnd: -0.22,
      },
    },
    {
      id: 'clockwork',
      chapter: '04',
      label: 'Midnight Portal',
      src: './scenes/scene-04-clockwork.jpg?v=4k',
      camera: {
        scaleStart: 1.0,
        scaleEnd: 1.18,
        panXStart: 0,
        panXEnd: 0,
        panYStart: 0,
        panYEnd: 0,
        rotateStart: -0.5,
        rotateEnd: 0.85,
      },
    },
    {
      id: 'fireworks',
      chapter: '05',
      label: 'Midnight Ignition',
      src: './scenes/scene-05-fireworks.jpg?v=4k',
      camera: {
        scaleStart: 1.0,
        scaleEnd: 1.14,
        panXStart: -0.008,
        panXEnd: 0.008,
        panYStart: 0.012,
        panYEnd: -0.012,
        rotateStart: 0,
        rotateEnd: -0.25,
      },
    },
    {
      id: 'dawn',
      chapter: '06',
      label: 'First Light 2027',
      src: './scenes/scene-06-dawn.jpg?v=4k',
      camera: {
        scaleStart: 1.0,
        scaleEnd: 1.12,
        panXStart: 0,
        panXEnd: 0,
        panYStart: 0.012,
        panYEnd: -0.01,
        rotateStart: 0,
        rotateEnd: 0,
      },
    },
  ];

  const PILLARS_2027 = [
    {
      id: 'clarity',
      number: 'I',
      title: 'Clarity',
      subtitle: 'Kejernihan Arah',
      description:
        'Memilih fokus yang benar-benar penting, menyingkirkan kebisingan, dan melangkah dengan ketenangan.',
      image: './scenes/scene-01-horizon.jpg?v=4k',
    },
    {
      id: 'courage',
      number: 'II',
      title: 'Courage',
      subtitle: 'Keberanian Memulai',
      description:
        'Melampaui batas lama, mengambil lompatan kreatif, dan menyambut peluang yang belum pernah disentuh.',
      image: './scenes/scene-02-skyline.jpg?v=4k',
    },
    {
      id: 'craft',
      number: 'III',
      title: 'Craft',
      subtitle: 'Karya Bermakna',
      description:
        'Menciptakan setiap detail dengan dedikasi, rasa ingin tahu, dan standar kualitas yang melampaui ekspektasi.',
      image: './scenes/scene-04-clockwork.jpg?v=4k',
    },
    {
      id: 'wonder',
      number: 'IV',
      title: 'Wonder',
      subtitle: 'Syukur & Kebersamaan',
      description:
        'Merayakan momen kecil bersama orang-orang tersayang dan menjaga rasa kagum di setiap perjalanan baru.',
      image: './scenes/scene-03-lanterns.jpg?v=4k',
    },
  ];

  const INITIAL_CAPSULES = [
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

  // Shared high-frequency runtime state
  const state = {
    sceneFloat: 0,
    velocity: 0,
    pointer: { x: 0, y: 0 },
    activeChapter: 0,
    isLightSurface: false,
    particlesHidden: false,
    isFireworksOpen: false,
    sfxEnabled: false,
    musicPlaying: false,
    musicMuted: false,
    lenis: null,
  };

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ========================================================================
     2. WEB AUDIO SOUND ENGINE (Roket & Ledakan Kembang Api)
     ======================================================================== */
  const soundEngine = {
    ctx: null,
    masterGain: null,
    enabled: false,

    init() {
      if (this.ctx) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.0001;
      this.masterGain.connect(this.ctx.destination);
    },

    setEnabled(val) {
      if (val) {
        this.init();
        if (!this.ctx) return false;
        if (this.ctx.state === 'suspended') this.ctx.resume();
        this.enabled = true;
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.24, now + 0.3);
      } else {
        this.enabled = false;
        if (this.ctx && this.masterGain) {
          const now = this.ctx.currentTime;
          this.masterGain.gain.cancelScheduledValues(now);
          this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
        }
      }
      state.sfxEnabled = this.enabled;
      return this.enabled;
    },

    playRocketLaunch() {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280 + Math.random() * 120, now);
      osc.frequency.exponentialRampToValueAtTime(860 + Math.random() * 260, now + 0.42);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.46);
    },

    playFireworkBurst(intensity = 1) {
      if (!this.enabled || !this.ctx) return;
      const now = this.ctx.currentTime;

      const boomOsc = this.ctx.createOscillator();
      const boomGain = this.ctx.createGain();
      boomOsc.type = 'sine';
      boomOsc.frequency.setValueAtTime(115 * (0.9 + Math.random() * 0.2), now);
      boomOsc.frequency.exponentialRampToValueAtTime(36, now + 0.38);
      boomGain.gain.setValueAtTime(0.32 * intensity, now);
      boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      boomOsc.connect(boomGain);
      boomGain.connect(this.masterGain);
      boomOsc.start(now);
      boomOsc.stop(now + 0.45);

      const duration = 0.62;
      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const env = Math.pow(1 - i / bufferSize, 2.2);
        const crackle = Math.random() > 0.94 ? 1.6 : 0.7;
        data[i] = (Math.random() * 2 - 1) * env * crackle;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1100 + Math.random() * 900, now);
      filter.Q.value = 0.85;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.32 * intensity, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);
      noise.start(now);
    },
  };

  /* ========================================================================
     3. LIVE COUNTDOWN TO 2027
     ======================================================================== */
  function initCountdown() {
    const hudText = document.getElementById('hud-countdown-text');
    const yearLabel = document.getElementById('year-progress-label');
    const yearBar = document.getElementById('year-bar-fill');
    const cdGrid = document.getElementById('countdown-grid');
    const cdCelebrate = document.getElementById('countdown-celebrate');
    const elDays = document.getElementById('cd-days');
    const elHours = document.getElementById('cd-hours');
    const elMinutes = document.getElementById('cd-minutes');
    const elSeconds = document.getElementById('cd-seconds');

    const target = new Date(ENGINE_CONFIG.targetDateISO).getTime();
    const startOf2026 = new Date('2026-01-01T00:00:00').getTime();

    function update() {
      const now = Date.now();
      const diff = Math.max(0, target - now);
      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / (1000 * 60)) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      const pct = (
        Math.max(0, Math.min(1, (now - startOf2026) / (target - startOf2026))) * 100
      ).toFixed(2);

      if (yearLabel) yearLabel.textContent = `2026 PROGRESS — ${pct}% COMPLETE`;
      if (yearBar) yearBar.style.width = `${pct}%`;

      if (diff <= 0) {
        if (hudText) hudText.textContent = 'HAPPY NEW YEAR 2027';
        cdGrid?.classList.add('hidden');
        cdCelebrate?.classList.remove('hidden');
      } else {
        if (hudText) {
          hudText.textContent = `${pad2(days)}D : ${pad2(hours)}H : ${pad2(minutes)}M : ${pad2(seconds)}S`;
        }
        if (elDays) elDays.textContent = pad2(days);
        if (elHours) elHours.textContent = pad2(hours);
        if (elMinutes) elMinutes.textContent = pad2(minutes);
        if (elSeconds) elSeconds.textContent = pad2(seconds);
      }
    }

    update();
    setInterval(update, 1000);
  }

  /* ========================================================================
     4. HYBRID SCROLL-DRIVEN CINEMATIC CANVAS STAGE
     ======================================================================== */
  function initCinematicStage() {
    const canvas = document.getElementById('cinema-canvas');
    const preloader = document.getElementById('preloader');
    const preloaderBar = document.getElementById('preloader-bar');
    const preloaderPct = document.getElementById('preloader-pct');
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let images = [];

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 3);
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
    }

    resize();
    window.addEventListener('resize', resize);

    function setProgress(pct) {
      if (preloaderBar) preloaderBar.style.width = `${Math.max(8, pct)}%`;
      if (preloaderPct) preloaderPct.textContent = `${pad2(pct)}%`;
    }

    function finishPreload() {
      setProgress(100);
      setTimeout(() => {
        preloader?.classList.add('is-ready');
        preloader?.setAttribute('aria-hidden', 'true');
      }, 260);
    }

    // Preload assets (hybrid scenes OR video frame sequence)
    if (ENGINE_CONFIG.mode === 'frames') {
      const { frameCount, pathPrefix, extension, padLength } = ENGINE_CONFIG.videoSequence;
      images = new Array(frameCount);
      let done = 0;
      Promise.all(
        Array.from({ length: frameCount }, (_, idx) =>
          new Promise((resolve) => {
            const img = new Image();
            const num = String(idx + 1).padStart(padLength, '0');
            img.src = `${pathPrefix}${num}.${extension}`;
            img.onload = img.onerror = () => {
              images[idx] = img;
              done += 1;
              setProgress(Math.round((done / frameCount) * 100));
              resolve();
            };
          })
        )
      ).then(finishPreload);
    } else {
      images = new Array(SCENES.length);
      let done = 0;
      Promise.all(
        SCENES.map(
          (scene, idx) =>
            new Promise((resolve) => {
              const img = new Image();
              img.decoding = 'async';
              img.src = scene.src;
              img.onload = async () => {
                try {
                  if (img.decode) await img.decode();
                } catch {
                  // ignore
                }
                images[idx] = img;
                done += 1;
                setProgress(Math.round((done / SCENES.length) * 100));
                resolve();
              };
              img.onerror = () => {
                done += 1;
                setProgress(Math.round((done / SCENES.length) * 100));
                resolve();
              };
            })
        )
      ).then(finishPreload);
    }

    function drawSceneWithCamera(img, cam, localT, alpha, ptr, velBoost) {
      if (!img || !img.complete || img.naturalWidth === 0 || alpha <= 0.002) return;

      const iw = img.naturalWidth;
      const ih = img.naturalHeight;
      const canvasRatio = vw / vh;
      const imgRatio = iw / ih;

      let drawW, drawH;
      if (canvasRatio > imgRatio) {
        drawW = vw;
        drawH = vw / imgRatio;
      } else {
        drawH = vh;
        drawW = vh * imgRatio;
      }

      const eased = easeInOutCubic(Math.max(0, Math.min(1, localT)));
      const scale = lerp(cam.scaleStart, cam.scaleEnd, eased) + velBoost;
      const panX = lerp(cam.panXStart, cam.panXEnd, eased) * vw + ptr.x * -18;
      const panY = lerp(cam.panYStart, cam.panYEnd, eased) * vh + ptr.y * -12;
      const rotDeg = lerp(cam.rotateStart, cam.rotateEnd, eased);

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.translate(vw / 2 + panX, vh / 2 + panY);
      if (Math.abs(rotDeg) > 0.001) {
        ctx.rotate((rotDeg * Math.PI) / 180);
      }
      ctx.scale(scale, scale);
      ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }

    let smoothedFloat = 0;
    let smoothedPtrX = 0;
    let smoothedPtrY = 0;
    let smoothedVel = 0;

    function render() {
      requestAnimationFrame(render);
      if (state.isFireworksOpen) return;

      smoothedFloat += (state.sceneFloat - smoothedFloat) * 0.12;
      smoothedPtrX += (state.pointer.x - smoothedPtrX) * 0.06;
      smoothedPtrY += (state.pointer.y - smoothedPtrY) * 0.06;
      smoothedVel += (Math.min(Math.abs(state.velocity), 30) - smoothedVel) * 0.1;

      ctx.fillStyle = '#070709';
      ctx.fillRect(0, 0, vw, vh);
      if (!images.length) return;

      const ptr = { x: smoothedPtrX, y: smoothedPtrY };
      const velBoost = smoothedVel * 0.0022;

      if (ENGINE_CONFIG.mode === 'frames') {
        const normalized = Math.max(0, Math.min(1, smoothedFloat / (SCENES.length - 1)));
        const idx = Math.min(images.length - 1, Math.floor(normalized * (images.length - 1)));
        drawSceneWithCamera(
          images[idx],
          {
            scaleStart: 1.01,
            scaleEnd: 1.01,
            panXStart: 0,
            panXEnd: 0,
            panYStart: 0,
            panYEnd: 0,
            rotateStart: 0,
            rotateEnd: 0,
          },
          0,
          1,
          ptr,
          0
        );
        return;
      }

      const clamped = Math.max(0, Math.min(SCENES.length - 1, smoothedFloat));
      const baseIdx = Math.floor(clamped);
      const nextIdx = Math.min(SCENES.length - 1, baseIdx + 1);
      const frac = clamped - baseIdx;

      const blendStart = 0.62;
      const blendT = frac <= blendStart ? 0 : (frac - blendStart) / (1 - blendStart);
      const smoothBlend = easeInOutCubic(blendT);

      drawSceneWithCamera(
        images[baseIdx],
        SCENES[baseIdx].camera,
        frac,
        1,
        ptr,
        velBoost + smoothBlend * 0.07
      );

      if (nextIdx !== baseIdx && smoothBlend > 0.002) {
        drawSceneWithCamera(
          images[nextIdx],
          SCENES[nextIdx].camera,
          smoothBlend * 0.22,
          smoothBlend,
          ptr,
          velBoost * 0.5
        );

        // Luminous warm champagne optical transition flare
        const flare = Math.sin(smoothBlend * Math.PI) * 0.22;
        if (flare > 0.005) {
          const grad = ctx.createRadialGradient(
            vw * 0.5,
            vh * 0.5,
            0,
            vw * 0.5,
            vh * 0.5,
            Math.max(vw, vh) * 0.65
          );
          grad.addColorStop(0, `rgba(255, 232, 180, ${flare})`);
          grad.addColorStop(0.45, `rgba(222, 165, 82, ${flare * 0.35})`);
          grad.addColorStop(1, 'rgba(7, 7, 9, 0)');
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, vw, vh);
          ctx.restore();
        }
      }

      // Subtle crystal-clear cinema vignette (preserves 4K highlights & clarity)
      const vig = ctx.createRadialGradient(
        vw * 0.5,
        vh * 0.48,
        Math.min(vw, vh) * 0.3,
        vw * 0.5,
        vh * 0.5,
        Math.max(vw, vh) * 0.82
      );
      vig.addColorStop(0, 'rgba(7, 7, 9, 0)');
      vig.addColorStop(0.72, 'rgba(7, 7, 9, 0.12)');
      vig.addColorStop(1, 'rgba(7, 7, 9, 0.46)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, vw, vh);
    }

    requestAnimationFrame(render);
  }

  /* ========================================================================
     5. THREE.JS 3D PARTICLE & BACKGROUND FIREWORKS FIELD
     ======================================================================== */
  function initParticles3D() {
    const container = document.getElementById('particles-3d');
    if (!container || typeof window.THREE === 'undefined') {
      return { launchBurst() {}, launchSalvo() {} };
    }

    const THREE = window.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      return { launchBurst() {}, launchSalvo() {} };
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    camera.position.z = 12;

    // Soft glowing sprite texture
    const spriteCanvas = document.createElement('canvas');
    spriteCanvas.width = 64;
    spriteCanvas.height = 64;
    const sCtx = spriteCanvas.getContext('2d');
    const grad = sCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255, 252, 240, 1)');
    grad.addColorStop(0.28, 'rgba(245, 212, 145, 0.85)');
    grad.addColorStop(0.65, 'rgba(218, 155, 68, 0.25)');
    grad.addColorStop(1, 'rgba(218, 155, 68, 0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 64, 64);
    const glowTex = new THREE.CanvasTexture(spriteCanvas);

    // Ambient 3D particles
    const COUNT = 620;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const seeds = new Float32Array(COUNT * 3);
    const palette = ['#FFF6DF', '#F3D392', '#E3AC56', '#F7E3C1', '#D58F3D'].map(
      (hex) => new THREE.Color(hex)
    );

    for (let i = 0; i < COUNT; i++) {
      const i3 = i * 3;
      positions[i3] = (Math.random() - 0.5) * 28;
      positions[i3 + 1] = (Math.random() - 0.5) * 18;
      positions[i3 + 2] = (Math.random() - 0.5) * 24 - 4;
      const c = palette[i % palette.length];
      colors[i3] = c.r;
      colors[i3 + 1] = c.g;
      colors[i3 + 2] = c.b;
      seeds[i3] = Math.random() * Math.PI * 2;
      seeds[i3 + 1] = 0.4 + Math.random() * 1.4;
      seeds[i3 + 2] = 0.5 + Math.random() * 1.5;
    }

    const ambientGeo = new THREE.BufferGeometry();
    ambientGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    ambientGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const ambientMat = new THREE.PointsMaterial({
      size: 0.24,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(ambientGeo, ambientMat));

    // Act-II Interactive 3D Fireworks Pool
    const MAX_BURSTS = 8;
    const PER_BURST = 96;
    const TOTAL_FW = MAX_BURSTS * PER_BURST;
    const fwPos = new Float32Array(TOTAL_FW * 3);
    const fwVel = new Float32Array(TOTAL_FW * 3);
    const fwCol = new Float32Array(TOTAL_FW * 3);
    const fwLife = new Float32Array(TOTAL_FW);
    for (let i = 0; i < TOTAL_FW; i++) fwPos[i * 3 + 2] = -999;

    const fwGeo = new THREE.BufferGeometry();
    fwGeo.setAttribute('position', new THREE.BufferAttribute(fwPos, 3));
    fwGeo.setAttribute('color', new THREE.BufferAttribute(fwCol, 3));
    const fwMat = new THREE.PointsMaterial({
      size: 0.34,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.95,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    scene.add(new THREE.Points(fwGeo, fwMat));

    let nextSlot = 0;

    function launchBurst(nx = 0, ny = 0.15) {
      const start = nextSlot * PER_BURST;
      nextSlot = (nextSlot + 1) % MAX_BURSTS;
      const worldX = nx * 8.2;
      const worldY = ny * 4.8;
      const worldZ = (Math.random() - 0.5) * 3.5;

      const burstPalettes = [
        ['#FFF9E8', '#F7D78E', '#E5A847'],
        ['#FFF5EE', '#F4C6A3', '#E0925B'],
        ['#FFFFFF', '#FBE2A0', '#C9973E'],
      ];
      const chosen = burstPalettes[Math.floor(Math.random() * burstPalettes.length)].map(
        (h) => new THREE.Color(h)
      );

      for (let k = 0; k < PER_BURST; k++) {
        const idx = start + k;
        const i3 = idx * 3;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const speed = 2.6 + Math.random() * 4.2;

        fwPos[i3] = worldX;
        fwPos[i3 + 1] = worldY;
        fwPos[i3 + 2] = worldZ;
        fwVel[i3] = Math.sin(phi) * Math.cos(theta) * speed;
        fwVel[i3 + 1] = Math.sin(phi) * Math.sin(theta) * speed + 0.85;
        fwVel[i3 + 2] = Math.cos(phi) * speed * 0.65;

        const c = chosen[k % chosen.length];
        fwCol[i3] = c.r;
        fwCol[i3 + 1] = c.g;
        fwCol[i3 + 2] = c.b;
        fwLife[idx] = 1.0 + Math.random() * 0.45;
      }
      soundEngine.playFireworkBurst(0.8);
    }

    function launchSalvo() {
      [
        [-0.45, 0.25],
        [0.42, 0.32],
        [0.0, 0.4],
        [-0.22, 0.12],
        [0.26, 0.18],
      ].forEach(([x, y], i) => {
        setTimeout(() => launchBurst(x, y), i * 210);
      });
    }

    let lastTime = performance.now();
    let autoTimer = 0;

    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (state.particlesHidden || state.isFireworksOpen) return;

      const t = now * 0.001;
      const sf = state.sceneFloat;
      const scrollVel = Math.max(-25, Math.min(25, state.velocity));

      camera.position.x += (state.pointer.x * 0.9 - camera.position.x) * 0.05;
      camera.position.y += (-state.pointer.y * 0.6 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, -2);

      const isWarp = sf > 0.6 && sf < 2.2;
      const isLanterns = sf >= 1.8 && sf < 3.2;
      const isVortex = sf >= 2.8 && sf < 4.2;
      const isFireworks = sf >= 3.85;

      const posArr = ambientGeo.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3;
        const phase = seeds[i3];
        const speed = seeds[i3 + 1];

        let dz = (0.35 + Math.abs(scrollVel) * 0.14) * speed * dt;
        let dy = Math.sin(t * 0.6 + phase) * 0.18 * dt;
        let dx = Math.cos(t * 0.45 + phase) * 0.14 * dt;

        if (isWarp) dz += 2.6 * speed * dt;
        if (isLanterns) {
          dy += 0.95 * speed * dt;
          dx += Math.sin(t * 0.9 + phase) * 0.35 * dt;
        }
        if (isVortex) {
          const x = posArr[i3];
          const y = posArr[i3 + 1];
          const ang = 0.55 * speed * dt;
          posArr[i3] = x * Math.cos(ang) - y * Math.sin(ang);
          posArr[i3 + 1] = x * Math.sin(ang) + y * Math.cos(ang);
          dz += 1.4 * speed * dt;
        }
        if (isFireworks) dy += 0.45 * speed * dt;

        posArr[i3] += dx;
        posArr[i3 + 1] += dy;
        posArr[i3 + 2] += dz;

        if (posArr[i3 + 2] > 11) posArr[i3 + 2] = -14;
        if (posArr[i3 + 2] < -15) posArr[i3 + 2] = 10;
        if (posArr[i3 + 1] > 10) posArr[i3 + 1] = -10;
        if (posArr[i3 + 1] < -10) posArr[i3 + 1] = 10;
        if (posArr[i3] > 15) posArr[i3] = -15;
        if (posArr[i3] < -15) posArr[i3] = 15;
      }
      ambientGeo.attributes.position.needsUpdate = true;
      ambientMat.size = isLanterns ? 0.32 : isWarp ? 0.22 : 0.25;

      if (sf >= 3.9 && sf <= 5.05) {
        autoTimer += dt;
        if (autoTimer > 1.9) {
          autoTimer = 0;
          launchBurst((Math.random() - 0.5) * 1.15, 0.05 + Math.random() * 0.45);
        }
      }

      let fwActive = false;
      const fwPosArr = fwGeo.attributes.position.array;
      const fwColArr = fwGeo.attributes.color.array;
      for (let i = 0; i < TOTAL_FW; i++) {
        if (fwLife[i] <= 0) continue;
        fwActive = true;
        const i3 = i * 3;
        fwLife[i] -= dt * 0.72;
        if (fwLife[i] <= 0) {
          fwPosArr[i3 + 2] = -999;
          continue;
        }
        fwVel[i3] *= 0.975;
        fwVel[i3 + 1] = fwVel[i3 + 1] * 0.975 - 2.15 * dt;
        fwVel[i3 + 2] *= 0.975;
        fwPosArr[i3] += fwVel[i3] * dt;
        fwPosArr[i3 + 1] += fwVel[i3 + 1] * dt;
        fwPosArr[i3 + 2] += fwVel[i3 + 2] * dt;

        const fade = Math.min(1, fwLife[i]);
        fwColArr[i3] *= 0.992 + fade * 0.008;
        fwColArr[i3 + 1] *= 0.988 + fade * 0.01;
        fwColArr[i3 + 2] *= 0.982 + fade * 0.012;
      }

      if (fwActive) {
        fwGeo.attributes.position.needsUpdate = true;
        fwGeo.attributes.color.needsUpdate = true;
      }

      renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    return { launchBurst, launchSalvo };
  }

  /* ========================================================================
     6. HUD, CHAPTER RAIL, LENIS SMOOTH SCROLL & GSAP SCROLLTRIGGER
     ======================================================================== */
  function initNavigationAndScroll(particlesApi) {
    const hud = document.getElementById('cinema-hud');
    const chapterLabel = document.getElementById('hud-chapter-label');
    const rail = document.getElementById('chapter-rail');
    const progressBar = document.getElementById('scroll-progress-bar');
    const musicWidget = document.getElementById('music-widget');

    function scrollToElement(selector, offset = 0) {
      const el = document.querySelector(selector);
      if (!el) return;
      if (state.lenis) {
        state.lenis.scrollTo(el, { offset, duration: 1.45 });
      } else {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }

    // Build Right-Edge Chapter Rail
    if (rail) {
      rail.innerHTML = SCENES.map(
        (s, idx) => `
          <button type="button" class="rail-item ${idx === 0 ? 'is-active' : ''}" data-jump-idx="${idx}">
            <span class="rail-label">${s.chapter} · ${s.label}</span>
            <span class="rail-dash"></span>
          </button>
        `
      ).join('');

      rail.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-jump-idx]');
        if (!btn) return;
        const idx = Number(btn.getAttribute('data-jump-idx'));
        const target = SCENES[idx];
        if (target) scrollToElement(`#chapter-${target.id}`);
      });
    }

    function updateChapterUI(idx) {
      state.activeChapter = idx;
      const cur = SCENES[idx] || SCENES[0];
      if (chapterLabel) chapterLabel.textContent = `${cur.chapter} / 06 · ${cur.label}`;
      if (rail) {
        rail.querySelectorAll('.rail-item').forEach((item, i) => {
          item.classList.toggle('is-active', i === idx && !state.isLightSurface);
        });
      }
    }

    function setLightSurface(light) {
      state.isLightSurface = light;
      hud?.classList.toggle('is-light', light);
      rail?.classList.toggle('is-light', light);
      musicWidget?.classList.toggle('is-light', light);
      updateChapterUI(state.activeChapter);
    }

    // Wire HUD & Finale scroll buttons
    document.getElementById('brand-home-btn')?.addEventListener('click', () => {
      scrollToElement('#chapter-horizon');
    });
    document.getElementById('hud-capsule-btn')?.addEventListener('click', () => {
      scrollToElement('#time-capsule', -64);
    });
    document.getElementById('continue-finale-btn')?.addEventListener('click', () => {
      scrollToElement('#chapter-fireworks');
    });
    document.getElementById('finale-capsule-btn')?.addEventListener('click', () => {
      scrollToElement('#time-capsule', -64);
    });
    document.getElementById('finale-replay-btn')?.addEventListener('click', () => {
      scrollToElement('#chapter-horizon');
    });

    // Click anywhere on Act II (outside buttons) for quick 3D bursts
    document.getElementById('act-2')?.addEventListener('click', (e) => {
      if (e.target.closest('button, a, input, textarea')) return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      particlesApi.launchBurst(nx, ny);
    });

    // Pointer parallax tracking
    window.addEventListener(
      'pointermove',
      (e) => {
        state.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
        state.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
      },
      { passive: true }
    );

    // Initialize Lenis Smooth Scroll
    if (typeof window.Lenis !== 'undefined') {
      const lenis = new window.Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.4,
      });
      state.lenis = lenis;

      lenis.on('scroll', (e) => {
        if (window.ScrollTrigger) window.ScrollTrigger.update();
        state.velocity = e.velocity || 0;
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const pct = Math.max(0, Math.min(1, window.scrollY / maxScroll));
        if (progressBar) progressBar.style.transform = `scaleX(${pct})`;
      });

      if (window.gsap) {
        window.gsap.ticker.add((time) => lenis.raf(time * 1000));
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenis.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    } else {
      window.addEventListener(
        'scroll',
        () => {
          const maxScroll = Math.max(
            1,
            document.documentElement.scrollHeight - window.innerHeight
          );
          const pct = Math.max(0, Math.min(1, window.scrollY / maxScroll));
          if (progressBar) progressBar.style.transform = `scaleX(${pct})`;
          state.sceneFloat = pct * (SCENES.length - 1);
        },
        { passive: true }
      );
    }

    // Initialize GSAP ScrollTrigger Choreography
    if (window.gsap && window.ScrollTrigger) {
      const gsap = window.gsap;
      const ScrollTrigger = window.ScrollTrigger;
      gsap.registerPlugin(ScrollTrigger);

      let act2EnteredOnce = false;

      // Act I: Scrub Scenes 0 -> 3
      ScrollTrigger.create({
        trigger: '#act-1',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const val = self.progress * 3.0;
          state.sceneFloat = val;
          updateChapterUI(Math.min(3, Math.round(val)));
        },
      });

      // Editorial Interlude HUD contrast & particle pause
      ScrollTrigger.create({
        trigger: '#editorial-interlude',
        start: 'top 64px',
        end: 'bottom 64px',
        onEnter: () => setLightSurface(true),
        onLeave: () => setLightSurface(false),
        onEnterBack: () => setLightSurface(true),
        onLeaveBack: () => setLightSurface(false),
      });

      ScrollTrigger.create({
        trigger: '#editorial-interlude',
        start: 'top top',
        end: 'bottom bottom',
        onEnter: () => {
          state.particlesHidden = true;
        },
        onLeave: () => {
          state.particlesHidden = false;
        },
        onEnterBack: () => {
          state.particlesHidden = true;
        },
        onLeaveBack: () => {
          state.particlesHidden = false;
        },
      });

      // Transition from Editorial Interlude into Act II
      ScrollTrigger.create({
        trigger: '#act-2',
        start: 'top bottom',
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          state.sceneFloat = 3.0 + self.progress;
          if (self.progress > 0.5) {
            updateChapterUI(4);
            if (!act2EnteredOnce) {
              act2EnteredOnce = true;
              particlesApi.launchSalvo();
            }
          }
        },
      });

      // Act II: Scrub Fireworks (4) -> Dawn (5)
      ScrollTrigger.create({
        trigger: '#act-2',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const val = 4.0 + self.progress;
          state.sceneFloat = val;
          updateChapterUI(val >= 4.55 ? 5 : 4);
        },
      });

      // Story Beat Typography Animations
      const beats = gsap.utils.toArray('.story-beat');
      beats.forEach((beat, idx) => {
        const inner = beat.querySelector('.story-beat-inner');
        if (!inner) return;

        if (idx === 0) {
          gsap.to(inner, {
            y: -70,
            opacity: 0,
            scale: 1.04,
            ease: 'none',
            scrollTrigger: {
              trigger: beat,
              start: 'top top',
              end: 'bottom 35%',
              scrub: 0.5,
            },
          });
        } else {
          gsap.fromTo(
            inner,
            { y: 60, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: beat,
                start: 'top 82%',
                end: 'top 32%',
                scrub: 0.6,
              },
            }
          );

          if (idx < beats.length - 1) {
            gsap.to(inner, {
              y: -48,
              opacity: 0,
              ease: 'none',
              scrollTrigger: {
                trigger: beat,
                start: 'bottom 55%',
                end: 'bottom 10%',
                scrub: 0.5,
              },
            });
          }
        }
      });
    }
  }

  /* ========================================================================
     7. EDITORIAL INTERLUDE: 4 PILLARS & 2027 TIME CAPSULE + PNG KEEPSAKE
     ======================================================================== */
  function downloadKeepsakeCard(capsule) {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 1500;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bg = ctx.createLinearGradient(0, 0, 1200, 1500);
    bg.addColorStop(0, '#0C0C10');
    bg.addColorStop(0.55, '#131116');
    bg.addColorStop(1, '#1A140D');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 1200, 1500);

    const glow = ctx.createRadialGradient(600, 420, 40, 600, 420, 620);
    glow.addColorStop(0, 'rgba(231, 198, 135, 0.22)');
    glow.addColorStop(1, 'rgba(231, 198, 135, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, 1200, 1500);

    ctx.strokeStyle = 'rgba(231, 198, 135, 0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(56, 56, 1088, 1388);
    ctx.strokeStyle = 'rgba(231, 198, 135, 0.18)';
    ctx.strokeRect(72, 72, 1056, 1356);

    ctx.fillStyle = '#E7C687';
    ctx.font = '600 22px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ODYSSEY 2027 · TIME CAPSULE', 600, 170);

    ctx.fillStyle = '#F5F1EA';
    ctx.font = '700 84px Syne, sans-serif';
    ctx.fillText('2027', 600, 290);

    ctx.fillStyle = 'rgba(231, 198, 135, 0.85)';
    ctx.font = 'italic 36px Georgia, serif';
    ctx.fillText(`Pillar of ${capsule.pillar}`, 600, 360);

    ctx.strokeStyle = 'rgba(231, 198, 135, 0.4)';
    ctx.beginPath();
    ctx.moveTo(480, 420);
    ctx.lineTo(720, 420);
    ctx.stroke();

    ctx.fillStyle = '#F8F4EC';
    ctx.font = '400 44px Georgia, serif';
    const words = `"${capsule.wish}"`.split(' ');
    const lines = [];
    let line = '';
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > 860 && line) {
        lines.push(line);
        line = word;
      } else {
        line = test;
      }
    }
    if (line) lines.push(line);

    const lineHeight = 68;
    const startY = Math.max(540, 740 - (lines.length * lineHeight) / 2);
    lines.slice(0, 8).forEach((l, i) => ctx.fillText(l, 600, startY + i * lineHeight));

    ctx.fillStyle = '#E7C687';
    ctx.font = '600 26px Inter, sans-serif';
    ctx.fillText(`— ${capsule.author.toUpperCase()}`, 600, 1260);

    ctx.fillStyle = 'rgba(245, 241, 234, 0.5)';
    ctx.font = '400 20px Inter, sans-serif';
    ctx.fillText(`SEALED ${capsule.date} · FROM TWILIGHT TO DAWN`, 600, 1320);

    const link = document.createElement('a');
    link.download = `odyssey-2027-capsule-${capsule.author.toLowerCase().replace(/\s+/g, '-') || 'wish'}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  function initEditorialInterlude() {
    const STORAGE_KEY = 'odyssey_2027_capsules_v1';
    const pillarsGrid = document.getElementById('pillars-grid');
    const pillarSelector = document.getElementById('pillar-selector');
    const capsuleForm = document.getElementById('capsule-form');
    const authorInput = document.getElementById('capsule-author');
    const wishInput = document.getElementById('capsule-wish');
    const capsuleWall = document.getElementById('capsule-wall');
    const countLabel = document.getElementById('capsule-count-label');

    let selectedPillar = 'Clarity';
    let justSealedId = null;
    let capsules = INITIAL_CAPSULES.slice();

    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) capsules = parsed;
      }
    } catch {
      // ignore
    }

    function saveCapsules() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(capsules));
      } catch {
        // ignore
      }
    }

    function renderPillars() {
      if (pillarsGrid) {
        pillarsGrid.innerHTML = PILLARS_2027.map((p) => {
          const sel = p.title === selectedPillar;
          return `
            <button type="button" class="pillar-card ${sel ? 'is-selected' : ''}" data-pillar="${p.title}">
              <div class="pillar-media">
                <img src="${p.image}" alt="${p.title}" loading="lazy" />
                <span class="pillar-num">${p.number}</span>
                ${sel ? '<span class="pillar-check">✓</span>' : ''}
              </div>
              <div class="pillar-body">
                <div class="pillar-head">
                  <h4 class="pillar-title font-display">${p.title}</h4>
                  <span class="pillar-sub font-serif-editorial">${p.subtitle}</span>
                </div>
                <p class="pillar-desc">${p.description}</p>
              </div>
            </button>
          `;
        }).join('');
      }

      if (pillarSelector) {
        pillarSelector.innerHTML = PILLARS_2027.map(
          (p) => `
            <button type="button" class="pillar-chip ${p.title === selectedPillar ? 'is-active' : ''}" data-pillar="${p.title}">
              ${p.title}
            </button>
          `
        ).join('');
      }
    }

    function renderCapsules() {
      if (countLabel) countLabel.textContent = `KEEPSAKE WALL (${capsules.length})`;
      if (!capsuleWall) return;
      capsuleWall.innerHTML = capsules
        .map(
          (cap) => `
            <article class="capsule-card ${cap.id === justSealedId ? 'is-new' : ''}">
              <div>
                <div class="capsule-card-top">
                  <span class="capsule-badge">${escapeHtml(cap.pillar)}</span>
                  <span class="capsule-date">${escapeHtml(cap.date)}</span>
                </div>
                <p class="capsule-quote font-serif-editorial">“${escapeHtml(cap.wish)}”</p>
              </div>
              <div class="capsule-card-foot">
                <span class="capsule-author">— ${escapeHtml(cap.author)}</span>
                <button type="button" class="capsule-download-btn" data-download-id="${cap.id}">
                  Kartu PNG
                </button>
              </div>
            </article>
          `
        )
        .join('');
    }

    function selectPillar(name) {
      selectedPillar = name;
      renderPillars();
    }

    pillarsGrid?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pillar]');
      if (btn) selectPillar(btn.getAttribute('data-pillar'));
    });

    pillarSelector?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-pillar]');
      if (btn) selectPillar(btn.getAttribute('data-pillar'));
    });

    capsuleWall?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-download-id]');
      if (!btn) return;
      const id = btn.getAttribute('data-download-id');
      const found = capsules.find((c) => c.id === id);
      if (found) downloadKeepsakeCard(found);
    });

    capsuleForm?.addEventListener('submit', (e) => {
      e.preventDefault();
      const wish = wishInput?.value.trim();
      if (!wish) return;

      const newCapsule = {
        id: `capsule-${Date.now()}`,
        author: authorInput?.value.trim() || 'Penjelajah 2027',
        pillar: selectedPillar,
        wish,
        date: 'DEC 2026',
      };

      capsules.unshift(newCapsule);
      justSealedId = newCapsule.id;
      saveCapsules();
      renderCapsules();

      if (authorInput) authorInput.value = '';
      if (wishInput) wishInput.value = '';

      setTimeout(() => {
        justSealedId = null;
        renderCapsules();
      }, 3200);
    });

    renderPillars();
    renderCapsules();
  }

  /* ========================================================================
     8. FULLSCREEN INTERACTIVE NIGHT-SKY FIREWORKS PLAYGROUND
     ======================================================================== */
  function initFireworksPlayground() {
    const modal = document.getElementById('fireworks-modal');
    const canvas = document.getElementById('fireworks-canvas');
    const openBtn = document.getElementById('open-fireworks-btn');
    const closeBtn = document.getElementById('fw-close-btn');
    const snapshotBtn = document.getElementById('fw-snapshot-btn');
    const autoBtn = document.getElementById('fw-auto-btn');
    const autoLabel = document.getElementById('fw-auto-label');
    const finaleBtn = document.getElementById('fw-finale-btn');
    const styleGroup = document.getElementById('fw-style-buttons');
    const paletteGroup = document.getElementById('fw-palette-buttons');
    const countEl = document.getElementById('fw-launch-count');
    const hintEl = document.getElementById('fw-hint');
    const musicWidget = document.getElementById('music-widget');

    if (!modal || !canvas) return;
    const ctx = canvas.getContext('2d');

    const STYLES = [
      { id: 'mix', label: 'Acak' },
      { id: 'willow', label: 'Willow Emas' },
      { id: 'chrysanthemum', label: 'Chrysanthemum' },
      { id: 'ring', label: 'Cincin' },
      { id: 'heart', label: 'Hati' },
      { id: '2027', label: '2027' },
    ];

    const PALETTES = [
      {
        id: 'champagne',
        label: 'Champagne',
        swatch: ['#FFF8E7', '#F4D084', '#E59D3C'],
        colors: ['#FFF8E7', '#F7DA94', '#E7B052', '#FFD6A5', '#FFFFFF'],
      },
      {
        id: 'aurora',
        label: 'Aurora',
        swatch: ['#7CF7E8', '#A78BFA', '#F4D084'],
        colors: ['#7CF7E8', '#38BDF8', '#A78BFA', '#F4D084', '#E0F2FE'],
      },
      {
        id: 'sakura',
        label: 'Sakura',
        swatch: ['#FFE4E6', '#FB7185', '#FDE68A'],
        colors: ['#FFF1F2', '#FDA4AF', '#FB7185', '#FDE68A', '#F472B6'],
      },
      {
        id: 'festival',
        label: 'Festival',
        swatch: ['#FDE047', '#38BDF8', '#F472B6'],
        colors: ['#FDE047', '#38BDF8', '#F472B6', '#34D399', '#FB923C', '#C084FC'],
      },
    ];

    const DIGITS_2027 = {
      2: [' ### ', '#   #', '    #', '  ## ', ' #   ', '#    ', '#####'],
      0: [' ### ', '#   #', '#  ##', '# # #', '##  #', '#   #', ' ### '],
      7: ['#####', '    #', '   # ', '  #  ', ' #   ', ' #   ', ' #   '],
    };

    const POINTS_2027 = [];
    ['2', '0', '2', '7'].forEach((ch, cIdx) => {
      DIGITS_2027[ch].forEach((row, rIdx) => {
        for (let col = 0; col < row.length; col++) {
          if (row[col] === '#') {
            POINTS_2027.push({ x: cIdx * 6.2 + col - 11.8, y: rIdx - 3 });
          }
        }
      });
    });

    let selectedStyle = 'mix';
    let selectedPalette = PALETTES[0];
    let autoShow = true;
    let launchCount = 0;
    let rafId = 0;
    let openTimers = [];

    const fxCanvas = document.createElement('canvas');
    const fxCtx = fxCanvas.getContext('2d');
    const horizonRatio = 0.78;
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let stars = [];
    let cityLights = [];
    let mountains = [];
    let farMountains = [];
    const rockets = [];
    const particles = [];
    const shootingStars = [];
    let skyFlash = { alpha: 0, color: '#F4D084', x: vw * 0.5, y: vh * 0.3 };

    function renderDockButtons() {
      if (styleGroup) {
        styleGroup.innerHTML = STYLES.map(
          (st) => `
            <button type="button" class="fw-style-btn ${selectedStyle === st.id ? 'active' : ''}" data-fw-style="${st.id}">
              ${st.label}
            </button>
          `
        ).join('');
      }
      if (paletteGroup) {
        paletteGroup.innerHTML = PALETTES.map(
          (pal) => `
            <button type="button" title="Warna: ${pal.label}" class="fw-palette-btn ${selectedPalette.id === pal.id ? 'active' : ''}" data-fw-palette="${pal.id}">
              ${pal.swatch.map((hex) => `<span class="swatch-dot" style="background:${hex}"></span>`).join('')}
            </button>
          `
        ).join('');
      }
    }

    function buildScenery() {
      const horizonY = vh * horizonRatio;
      stars = Array.from({ length: 210 }, () => ({
        x: Math.random() * vw,
        y: Math.random() * horizonY * 0.94,
        r: Math.random() < 0.14 ? 1.5 + Math.random() * 0.9 : 0.55 + Math.random() * 0.85,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 2.2,
        tint: Math.random() < 0.25 ? '#FFE8B6' : '#E2ECFF',
      }));

      const steps = 28;
      mountains = [];
      farMountains = [];
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * vw;
        const n1 = Math.sin(i * 0.55) * 32 + Math.cos(i * 1.15) * 20 + Math.sin(i * 2.3) * 10;
        const n2 = Math.cos(i * 0.42 + 1.2) * 44 + Math.sin(i * 0.95) * 26 + Math.cos(i * 1.9) * 11;
        mountains.push({ x, y: horizonY - Math.max(8, 36 + n1) });
        farMountains.push({ x, y: horizonY - Math.max(14, 62 + n2) });
      }

      cityLights = Array.from({ length: 85 }, () => ({
        x: Math.random() * vw,
        y: horizonY - 1.5 - Math.random() * 5,
        r: 0.8 + Math.random() * 1.3,
        alpha: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
      }));
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      fxCanvas.width = Math.floor(vw * dpr);
      fxCanvas.height = Math.floor(vh * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildScenery();
    }

    function pickColor() {
      return selectedPalette.colors[Math.floor(Math.random() * selectedPalette.colors.length)];
    }

    function createBurst(x, y, forcedStyle) {
      let style = forcedStyle || selectedStyle;
      if (style === 'mix') {
        const pool = ['willow', 'chrysanthemum', 'ring', 'willow', 'chrysanthemum', 'heart'];
        style = pool[Math.floor(Math.random() * pool.length)];
      }
      const primary = pickColor();
      const secondary = pickColor();
      skyFlash = { alpha: style === '2027' ? 0.34 : 0.24, color: primary, x, y };
      soundEngine.playFireworkBurst(style === '2027' ? 1.25 : 0.95);

      if (style === '2027') {
        const scale = Math.min(vw, vh) * 0.0115;
        POINTS_2027.forEach((pt) => {
          particles.push({
            x,
            y,
            vx: pt.x * scale * 0.56 + (Math.random() - 0.5) * 0.25,
            vy: pt.y * scale * 0.56 + (Math.random() - 0.5) * 0.25,
            color: Math.random() < 0.7 ? '#FFE9A8' : '#FFFFFF',
            size: 2.4 + Math.random() * 1.1,
            alpha: 1,
            decay: 0.0085 + Math.random() * 0.004,
            drag: 0.945,
            gravity: 0.022,
            twinkle: true,
          });
        });
        for (let i = 0; i < 64; i++) {
          const ang = (i / 64) * Math.PI * 2;
          const spd = 4.6 + Math.random() * 2.2;
          particles.push({
            x,
            y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            color: secondary,
            size: 1.9,
            alpha: 0.9,
            decay: 0.014,
            drag: 0.965,
            gravity: 0.06,
            twinkle: true,
          });
        }
        return;
      }

      if (style === 'heart') {
        for (let i = 0; i < 95; i++) {
          const t = (i / 95) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
          const spd = 0.26 + Math.random() * 0.05;
          particles.push({
            x,
            y,
            vx: hx * spd,
            vy: hy * spd,
            color: i % 3 === 0 ? '#FFF1F2' : primary,
            size: 2.3 + Math.random() * 0.9,
            alpha: 1,
            decay: 0.011 + Math.random() * 0.005,
            drag: 0.958,
            gravity: 0.045,
            twinkle: true,
          });
        }
        return;
      }

      if (style === 'ring') {
        const baseSpd = 4.4 + Math.random() * 1.4;
        for (let i = 0; i < 72; i++) {
          const ang = (i / 72) * Math.PI * 2;
          particles.push({
            x,
            y,
            vx: Math.cos(ang) * baseSpd,
            vy: Math.sin(ang) * baseSpd * 0.85,
            color: primary,
            size: 2.4,
            alpha: 1,
            decay: 0.013 + Math.random() * 0.005,
            drag: 0.962,
            gravity: 0.048,
            twinkle: false,
          });
        }
        for (let i = 0; i < 36; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 1 + Math.random() * 2.2;
          particles.push({
            x,
            y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd,
            color: secondary,
            size: 1.9,
            alpha: 1,
            decay: 0.018,
            drag: 0.95,
            gravity: 0.05,
            twinkle: true,
          });
        }
        return;
      }

      if (style === 'willow') {
        for (let i = 0; i < 115; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 1.4 + Math.random() * 5.4;
          particles.push({
            x,
            y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 0.6,
            color: i % 4 === 0 ? '#FFFFFF' : primary,
            size: 2.0 + Math.random() * 1.3,
            alpha: 1,
            decay: 0.0075 + Math.random() * 0.0055,
            drag: 0.968,
            gravity: 0.095,
            twinkle: true,
          });
        }
        return;
      }

      for (let i = 0; i < 105; i++) {
        const ang = (i / 105) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
        const isInner = i % 3 === 0;
        const spd = isInner ? 2.2 + Math.random() * 1.6 : 4.2 + Math.random() * 2.4;
        particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          color: isInner ? secondary : primary,
          size: isInner ? 1.8 : 2.5,
          alpha: 1,
          decay: 0.0115 + Math.random() * 0.006,
          drag: 0.96,
          gravity: 0.068,
          twinkle: i % 5 === 0,
        });
      }
    }

    function launchRocket(targetX, targetY, forcedStyle) {
      const horizonY = vh * horizonRatio;
      const clampedY = Math.max(vh * 0.1, Math.min(horizonY - 45, targetY));
      const startX = targetX + (Math.random() - 0.5) * Math.min(180, vw * 0.14);
      const startY = horizonY + 10;
      const dx = targetX - startX;
      const dy = clampedY - startY;
      const frames = Math.max(22, Math.min(44, Math.floor(Math.hypot(dx, dy) / 15)));

      rockets.push({
        x: startX,
        y: startY,
        vx: dx / frames,
        vy: dy / frames,
        framesLeft: frames,
        color: pickColor(),
        style: forcedStyle,
      });

      soundEngine.playRocketLaunch();
      launchCount += 1;
      if (countEl) countEl.textContent = `${launchCount} Kembang Api Diluncurkan`;
    }

    function triggerGrandFinale() {
      const horizonY = vh * horizonRatio;
      [
        [0.18, 0.34, 'willow', 0],
        [0.82, 0.34, 'willow', 110],
        [0.34, 0.24, 'chrysanthemum', 240],
        [0.66, 0.24, 'chrysanthemum', 350],
        [0.5, 0.28, 'ring', 480],
        [0.24, 0.28, 'heart', 650],
        [0.76, 0.28, 'heart', 760],
        [0.42, 0.2, 'willow', 920],
        [0.58, 0.2, 'willow', 1020],
        [0.5, 0.32, '2027', 1250],
      ].forEach(([rx, ry, st, delay]) => {
        setTimeout(() => {
          if (state.isFireworksOpen) launchRocket(vw * rx, horizonY * (ry / 0.78), st);
        }, delay);
      });
    }

    let lastTime = performance.now();
    let autoTimer = 0;
    let shootingTimer = 2.4;

    function loop(now) {
      if (!state.isFireworksOpen) return;
      rafId = requestAnimationFrame(loop);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;
      const horizonY = vh * horizonRatio;

      if (autoShow) {
        autoTimer += dt;
        if (autoTimer > 1.35) {
          autoTimer = 0;
          launchRocket(vw * (0.14 + Math.random() * 0.72), vh * (0.14 + Math.random() * 0.38));
        }
      }

      shootingTimer -= dt;
      if (shootingTimer <= 0) {
        shootingTimer = 4.5 + Math.random() * 5.5;
        shootingStars.push({
          x: vw * (0.15 + Math.random() * 0.7),
          y: vh * (0.05 + Math.random() * 0.25),
          vx: 8 + Math.random() * 5,
          vy: 2.5 + Math.random() * 2,
          life: 1,
        });
      }

      // Fade trails on fxCanvas
      fxCtx.globalCompositeOperation = 'destination-out';
      fxCtx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      fxCtx.fillRect(0, 0, vw, vh);
      fxCtx.globalCompositeOperation = 'lighter';

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        const px = r.x;
        const py = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.framesLeft -= 1;

        fxCtx.strokeStyle = r.color;
        fxCtx.lineWidth = 2.4;
        fxCtx.beginPath();
        fxCtx.moveTo(px, py);
        fxCtx.lineTo(r.x, r.y);
        fxCtx.stroke();

        fxCtx.fillStyle = '#FFFFFF';
        fxCtx.beginPath();
        fxCtx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        fxCtx.fill();

        if (Math.random() < 0.65) {
          particles.push({
            x: r.x,
            y: r.y,
            vx: (Math.random() - 0.5) * 0.8,
            vy: 0.6 + Math.random() * 0.9,
            color: '#F7DA94',
            size: 1.3,
            alpha: 0.8,
            decay: 0.045,
            drag: 0.96,
            gravity: 0.04,
            twinkle: false,
          });
        }

        if (r.framesLeft <= 0) {
          createBurst(r.x, r.y, r.style);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        const px = p.x;
        const py = p.y;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= p.decay;

        if (p.alpha <= 0.02 || p.y > horizonY + 8) {
          particles.splice(i, 1);
          continue;
        }

        const flicker = p.twinkle ? 0.6 + Math.sin(t * 28 + i) * 0.4 : 1;
        fxCtx.globalAlpha = Math.max(0, Math.min(1, p.alpha * flicker));
        fxCtx.strokeStyle = p.color;
        fxCtx.lineWidth = p.size;
        fxCtx.lineCap = 'round';
        fxCtx.beginPath();
        fxCtx.moveTo(px, py);
        fxCtx.lineTo(p.x, p.y);
        fxCtx.stroke();

        fxCtx.fillStyle = '#FFFFFF';
        fxCtx.globalAlpha = Math.max(0, Math.min(1, p.alpha * 0.75 * flicker));
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size * 0.48, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.globalAlpha = 1;

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, '#02040C');
      skyGrad.addColorStop(0.5, '#070D21');
      skyGrad.addColorStop(0.85, '#111936');
      skyGrad.addColorStop(1, '#1A203A');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, vw, horizonY);

      if (skyFlash.alpha > 0.004) {
        const flashGrad = ctx.createRadialGradient(
          skyFlash.x,
          skyFlash.y,
          10,
          skyFlash.x,
          skyFlash.y,
          Math.max(vw, vh) * 0.48
        );
        flashGrad.addColorStop(0, skyFlash.color);
        flashGrad.addColorStop(1, 'rgba(7, 13, 33, 0)');
        ctx.save();
        ctx.globalAlpha = skyFlash.alpha;
        ctx.fillStyle = flashGrad;
        ctx.fillRect(0, 0, vw, horizonY);
        ctx.restore();
        skyFlash.alpha *= 0.92;
      }

      // Crescent Moon
      const moonX = vw * 0.14;
      const moonY = vh * 0.16;
      const moonHalo = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 88);
      moonHalo.addColorStop(0, 'rgba(255, 244, 214, 0.25)');
      moonHalo.addColorStop(0.45, 'rgba(231, 198, 135, 0.08)');
      moonHalo.addColorStop(1, 'rgba(231, 198, 135, 0)');
      ctx.fillStyle = moonHalo;
      ctx.beginPath();
      ctx.arc(moonX, moonY, 88, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFF6DF';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#050A19';
      ctx.beginPath();
      ctx.arc(moonX + 7, moonY - 4, 15.5, 0, Math.PI * 2);
      ctx.fill();

      // Twinkling stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        ctx.globalAlpha = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Shooting stars
      for (let i = shootingStars.length - 1; i >= 0; i--) {
        const st = shootingStars[i];
        st.x += st.vx;
        st.y += st.vy;
        st.life -= dt * 1.3;
        if (st.life <= 0) {
          shootingStars.splice(i, 1);
          continue;
        }
        const g = ctx.createLinearGradient(st.x, st.y, st.x - st.vx * 8, st.y - st.vy * 8);
        g.addColorStop(0, `rgba(255, 248, 230, ${st.life})`);
        g.addColorStop(1, 'rgba(255, 248, 230, 0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 8, st.y - st.vy * 8);
        ctx.stroke();
      }

      // Draw fireworks trails
      ctx.drawImage(fxCanvas, 0, 0, vw, vh);

      // Mountain silhouettes
      ctx.fillStyle = '#0A1023';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      farMountains.forEach((pt) => ctx.lineTo(pt.x, pt.y));
      ctx.lineTo(vw, horizonY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#050814';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      mountains.forEach((pt) => ctx.lineTo(pt.x, pt.y));
      ctx.lineTo(vw, horizonY);
      ctx.closePath();
      ctx.fill();

      for (let i = 0; i < cityLights.length; i++) {
        const l = cityLights[i];
        const fl = 0.75 + 0.25 * Math.sin(t * 2.5 + l.phase);
        ctx.fillStyle = `rgba(255, 214, 140, ${l.alpha * fl})`;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Calm lake + real-time reflection
      const lakeH = vh - horizonY;
      const waterGrad = ctx.createLinearGradient(0, horizonY, 0, vh);
      waterGrad.addColorStop(0, '#091024');
      waterGrad.addColorStop(0.5, '#050914');
      waterGrad.addColorStop(1, '#020409');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, horizonY, vw, lakeH);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, vw, lakeH);
      ctx.clip();
      ctx.translate(0, horizonY * 2);
      ctx.scale(1, -0.58);
      ctx.globalAlpha = 0.42;
      ctx.drawImage(fxCanvas, 0, 0, vw, vh);
      ctx.restore();

      for (let y = horizonY + 4; y < vh; y += 7) {
        const prog = (y - horizonY) / lakeH;
        const shift = Math.sin(t * 2.2 + y * 0.25) * (6 + prog * 14);
        ctx.fillStyle = `rgba(231, 198, 135, ${0.035 * (1 - prog)})`;
        ctx.fillRect(vw * 0.1 + shift, y, vw * 0.8, 1);
      }

      const shoreGlow = ctx.createLinearGradient(0, horizonY - 1, 0, horizonY + 4);
      shoreGlow.addColorStop(0, 'rgba(231, 198, 135, 0.22)');
      shoreGlow.addColorStop(1, 'rgba(231, 198, 135, 0)');
      ctx.fillStyle = shoreGlow;
      ctx.fillRect(0, horizonY - 1, vw, 5);
    }

    function openPlayground() {
      state.isFireworksOpen = true;
      state.lenis?.stop();
      document.body.style.overflow = 'hidden';
      modal.classList.remove('hidden');
      musicWidget?.classList.add('is-hidden');
      hintEl?.classList.remove('hidden');
      resize();
      lastTime = performance.now();
      rafId = requestAnimationFrame(loop);

      openTimers = [
        setTimeout(() => launchRocket(vw * 0.32, vh * 0.28, 'willow'), 180),
        setTimeout(() => launchRocket(vw * 0.68, vh * 0.25, 'chrysanthemum'), 480),
        setTimeout(() => launchRocket(vw * 0.5, vh * 0.3, '2027'), 880),
      ];
    }

    function closePlayground() {
      state.isFireworksOpen = false;
      cancelAnimationFrame(rafId);
      openTimers.forEach(clearTimeout);
      openTimers = [];
      modal.classList.add('hidden');
      musicWidget?.classList.remove('is-hidden');
      document.body.style.overflow = '';
      state.lenis?.start();
    }

    openBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      openPlayground();
    });
    closeBtn?.addEventListener('click', closePlayground);
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && state.isFireworksOpen) closePlayground();
    });
    window.addEventListener('resize', () => {
      if (state.isFireworksOpen) resize();
    });

    // Click & drag barrage on sky canvas
    let isDrawing = false;
    let lastDragTime = 0;

    canvas.addEventListener('pointerdown', (e) => {
      hintEl?.classList.add('hidden');
      isDrawing = true;
      const rect = canvas.getBoundingClientRect();
      launchRocket(e.clientX - rect.left, e.clientY - rect.top);
      lastDragTime = performance.now();
    });
    canvas.addEventListener('pointermove', (e) => {
      if (!isDrawing) return;
      const now = performance.now();
      if (now - lastDragTime < 165) return;
      lastDragTime = now;
      const rect = canvas.getBoundingClientRect();
      launchRocket(e.clientX - rect.left, e.clientY - rect.top);
    });
    const stopDrag = () => {
      isDrawing = false;
    };
    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointerleave', stopDrag);

    // Dock controls
    styleGroup?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fw-style]');
      if (!btn) return;
      selectedStyle = btn.getAttribute('data-fw-style');
      hintEl?.classList.add('hidden');
      renderDockButtons();
      launchRocket(
        vw * (0.35 + Math.random() * 0.3),
        vh * (0.24 + Math.random() * 0.14),
        selectedStyle === 'mix' ? undefined : selectedStyle
      );
    });

    paletteGroup?.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-fw-palette]');
      if (!btn) return;
      const id = btn.getAttribute('data-fw-palette');
      selectedPalette = PALETTES.find((p) => p.id === id) || PALETTES[0];
      renderDockButtons();
    });

    autoBtn?.addEventListener('click', () => {
      autoShow = !autoShow;
      autoBtn.classList.toggle('active', autoShow);
      if (autoLabel) autoLabel.textContent = autoShow ? 'Auto: ON' : 'Auto: OFF';
    });

    finaleBtn?.addEventListener('click', () => {
      hintEl?.classList.add('hidden');
      triggerGrandFinale();
    });

    snapshotBtn?.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = `odyssey-2027-fireworks-sky-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    });

    renderDockButtons();
  }

  /* ========================================================================
     9. YOUTUBE AUTOPLAY MUSIC PLAYER (ABBA — DANCING QUEEN)
     ======================================================================== */
  function initMusicPlayer() {
    const mount = document.getElementById('yt-player-mount');
    const standardUI = document.getElementById('music-standard-ui');
    const fallbackUI = document.getElementById('music-fallback-ui');
    const playBtn = document.getElementById('music-play-btn');
    const pingEl = document.getElementById('music-ping');
    const iconPlay = document.getElementById('music-icon-play');
    const iconPause = document.getElementById('music-icon-pause');
    const eqEl = document.getElementById('music-eq');
    const titleEl = document.getElementById('music-track-title');
    const statusEl = document.getElementById('music-status-text');
    const muteBtn = document.getElementById('music-mute-btn');
    const volOn = document.getElementById('music-vol-on');
    const volOff = document.getElementById('music-vol-off');
    const volSlider = document.getElementById('music-volume-slider');
    const uploadBtn = document.getElementById('music-upload-btn');
    const fileInput = document.getElementById('local-audio-input');

    const heroMusicBtn = document.getElementById('hero-music-btn');
    const heroMusicLabel = document.getElementById('hero-music-label');
    const hudAudioBtn = document.getElementById('hud-audio-btn');
    const hudSoundOn = document.getElementById('hud-icon-sound-on');
    const hudSoundOff = document.getElementById('hud-icon-sound-off');
    const fwAudioBtn = document.getElementById('fw-audio-btn');
    const fwSoundOn = document.getElementById('fw-icon-sound-on');
    const fwSoundOff = document.getElementById('fw-icon-sound-off');

    let ytPlayer = null;
    let localAudio = null;
    let usingLocal = false;
    let localTrackName = '';
    let isReady = false;
    let isPlaying = false;
    let isMuted = false;
    let needsUnmuteGesture = false;
    let userPaused = false;
    let userMuted = false;
    let volume = 65;

    function syncUI() {
      state.musicPlaying = isPlaying;
      state.musicMuted = isMuted;

      const audible = isPlaying && !isMuted && !needsUnmuteGesture;

      playBtn?.classList.toggle('is-playing', audible);
      pingEl?.classList.toggle('hidden', audible || (!needsUnmuteGesture && isPlaying));
      iconPlay?.classList.toggle('hidden', isPlaying && !needsUnmuteGesture);
      iconPause?.classList.toggle('hidden', !(isPlaying && !needsUnmuteGesture));
      eqEl?.classList.toggle('hidden', !audible);

      volOn?.classList.toggle('hidden', isMuted || volume === 0);
      volOff?.classList.toggle('hidden', !(isMuted || volume === 0));
      if (volSlider) volSlider.value = isMuted ? 0 : volume;

      if (titleEl) titleEl.textContent = localTrackName || 'Dancing Queen';
      if (statusEl) {
        if (needsUnmuteGesture) statusEl.textContent = 'Autoplay (Mute) · Klik / Scroll';
        else if (isMuted) statusEl.textContent = 'ABBA · Muted';
        else if (isPlaying)
          statusEl.textContent = localTrackName ? 'Lokal Audio · Playing' : 'ABBA · Now Playing';
        else if (isReady) statusEl.textContent = 'ABBA · Dijeda';
        else statusEl.textContent = 'Memulai Musik...';
      }

      heroMusicBtn?.classList.toggle('is-playing', audible);
      if (heroMusicLabel) {
        heroMusicLabel.textContent = audible
          ? 'Sedang Memutar · Dancing Queen'
          : needsUnmuteGesture
            ? 'Aktifkan Suara · Dancing Queen'
            : 'Putar Musik · Dancing Queen';
      }

      const globalSoundActive = audible || state.sfxEnabled;
      hudSoundOn?.classList.toggle('hidden', !globalSoundActive);
      hudSoundOff?.classList.toggle('hidden', globalSoundActive);
      fwSoundOn?.classList.toggle('hidden', !globalSoundActive);
      fwSoundOff?.classList.toggle('hidden', globalSoundActive);
    }

    function unmuteMusic() {
      userMuted = false;
      isMuted = false;
      needsUnmuteGesture = false;
      soundEngine.setEnabled(true);

      if (usingLocal && localAudio) {
        localAudio.muted = false;
        localAudio.volume = volume / 100;
        syncUI();
        return;
      }
      if (ytPlayer && typeof ytPlayer.unMute === 'function') {
        try {
          ytPlayer.unMute();
          ytPlayer.setVolume(volume);
          if (!isPlaying && !userPaused) ytPlayer.playVideo();
        } catch {
          // ignore
        }
      }
      syncUI();
    }

    function muteMusic() {
      userMuted = true;
      isMuted = true;
      needsUnmuteGesture = false;
      if (usingLocal && localAudio) {
        localAudio.muted = true;
      } else if (ytPlayer && typeof ytPlayer.mute === 'function') {
        try {
          ytPlayer.mute();
        } catch {
          // ignore
        }
      }
      syncUI();
    }

    function playMusic() {
      userPaused = false;
      userMuted = false;
      isMuted = false;
      needsUnmuteGesture = false;
      soundEngine.setEnabled(true);

      if (usingLocal && localAudio) {
        localAudio.muted = false;
        localAudio.volume = volume / 100;
        localAudio
          .play()
          .then(() => {
            isPlaying = true;
            syncUI();
          })
          .catch(() => {});
        return;
      }

      if (ytPlayer && typeof ytPlayer.playVideo === 'function') {
        try {
          ytPlayer.unMute();
          ytPlayer.setVolume(volume);
          ytPlayer.playVideo();
        } catch {
          // ignore
        }
      }
      syncUI();
    }

    function pauseMusic() {
      userPaused = true;
      needsUnmuteGesture = false;
      if (usingLocal && localAudio) {
        localAudio.pause();
        isPlaying = false;
      } else if (ytPlayer && typeof ytPlayer.pauseVideo === 'function') {
        try {
          ytPlayer.pauseVideo();
          isPlaying = false;
        } catch {
          // ignore
        }
      }
      syncUI();
    }

    function togglePlay() {
      if (isPlaying) {
        if (needsUnmuteGesture) unmuteMusic();
        else pauseMusic();
      } else {
        playMusic();
      }
    }

    function toggleMute() {
      if (isMuted || needsUnmuteGesture) unmuteMusic();
      else muteMusic();
    }

    function toggleGlobalAudio() {
      const currentlyOn = (isPlaying && !isMuted && !needsUnmuteGesture) || state.sfxEnabled;
      if (currentlyOn) {
        pauseMusic();
        soundEngine.setEnabled(false);
      } else {
        playMusic();
        soundEngine.setEnabled(true);
      }
      syncUI();
    }

    playBtn?.addEventListener('click', togglePlay);
    heroMusicBtn?.addEventListener('click', togglePlay);
    muteBtn?.addEventListener('click', toggleMute);
    hudAudioBtn?.addEventListener('click', toggleGlobalAudio);
    fwAudioBtn?.addEventListener('click', toggleGlobalAudio);

    volSlider?.addEventListener('input', (e) => {
      volume = Number(e.target.value);
      if (volume === 0) {
        isMuted = true;
      } else {
        userMuted = false;
        isMuted = false;
        needsUnmuteGesture = false;
      }
      if (usingLocal && localAudio) {
        localAudio.volume = volume / 100;
        localAudio.muted = volume === 0;
      } else if (ytPlayer && typeof ytPlayer.setVolume === 'function') {
        try {
          ytPlayer.setVolume(volume);
          if (volume > 0) ytPlayer.unMute();
          else ytPlayer.mute();
        } catch {
          // ignore
        }
      }
      syncUI();
    });

    // Local MP3 fallback
    uploadBtn?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      usingLocal = true;
      localTrackName = file.name.replace(/\.[^/.]+$/, '');
      standardUI?.classList.remove('hidden');
      fallbackUI?.classList.add('hidden');

      if (!localAudio) {
        localAudio = new Audio();
        localAudio.loop = true;
      }
      localAudio.src = URL.createObjectURL(file);
      playMusic();
    });

    // Auto-unmute on very first scroll/click if browser forced muted autoplay
    function unlockOnFirstGesture(e) {
      if (e.target?.closest?.('[data-music-control="true"]')) return;
      if (userPaused || userMuted) return;
      unmuteMusic();
    }
    window.addEventListener('pointerdown', unlockOnFirstGesture, { once: true, passive: true });
    window.addEventListener('keydown', unlockOnFirstGesture, { once: true, passive: true });
    window.addEventListener('wheel', unlockOnFirstGesture, { once: true, passive: true });

    // Load Official YouTube IFrame API
    window.onYouTubeIframeAPIReady = () => {
      if (!mount || !window.YT) return;
      const inner = document.createElement('div');
      mount.innerHTML = '';
      mount.appendChild(inner);

      ytPlayer = new window.YT.Player(inner, {
        height: '200',
        width: '200',
        videoId: ENGINE_CONFIG.youtubeVideoId,
        playerVars: {
          autoplay: 1,
          controls: 0,
          disablekb: 1,
          fs: 0,
          iv_load_policy: 3,
          loop: 1,
          modestbranding: 1,
          playsinline: 1,
          playlist: ENGINE_CONFIG.youtubeVideoId,
          rel: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            isReady = true;
            try {
              event.target.unMute();
              event.target.setVolume(volume);
              event.target.playVideo();
            } catch {
              // ignore
            }

            setTimeout(() => {
              if (userPaused) return;
              try {
                const st = event.target.getPlayerState?.();
                if (
                  st !== window.YT.PlayerState.PLAYING &&
                  st !== window.YT.PlayerState.BUFFERING
                ) {
                  event.target.mute();
                  event.target.playVideo();
                  isMuted = true;
                  needsUnmuteGesture = true;
                  syncUI();
                }
              } catch {
                // ignore
              }
            }, 850);
            syncUI();
          },
          onStateChange: (event) => {
            const st = event.data;
            if (st === window.YT.PlayerState.PLAYING) {
              isPlaying = true;
              try {
                if (!event.target.isMuted?.()) {
                  isMuted = false;
                  needsUnmuteGesture = false;
                  soundEngine.setEnabled(true);
                }
              } catch {
                // ignore
              }
            } else if (
              st === window.YT.PlayerState.PAUSED ||
              st === window.YT.PlayerState.CUED
            ) {
              isPlaying = false;
            } else if (st === window.YT.PlayerState.ENDED) {
              event.target.playVideo();
            }
            syncUI();
          },
          onError: (event) => {
            if (event.data === 101 || event.data === 150 || event.data === 100) {
              standardUI?.classList.add('hidden');
              fallbackUI?.classList.remove('hidden');
              isPlaying = false;
              syncUI();
            }
          },
        },
      });
    };

    const ytScript = document.createElement('script');
    ytScript.src = 'https://www.youtube.com/iframe_api';
    ytScript.async = true;
    document.head.appendChild(ytScript);

    syncUI();
  }

  /* ========================================================================
     BOOT APPLICATION
     ======================================================================== */
  document.addEventListener('DOMContentLoaded', () => {
    initCountdown();
    initCinematicStage();
    const particlesApi = initParticles3D();
    initNavigationAndScroll(particlesApi);
    initEditorialInterlude();
    initFireworksPlayground();
    initMusicPlayer();
  });
})();
