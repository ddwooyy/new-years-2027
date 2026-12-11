import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  Flame,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';

const FIREWORK_STYLES = [
  { id: 'mix', label: 'Acak' },
  { id: 'willow', label: 'Willow Emas' },
  { id: 'chrysanthemum', label: 'Chrysanthemum' },
  { id: 'ring', label: 'Cincin' },
  { id: 'heart', label: 'Hati' },
  { id: '2027', label: '2027' },
];

const COLOR_PALETTES = [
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

// Compact 5x7 dot-matrix templates for the special "2027" sky firework
const DIGITS_2027 = {
  '2': [
    ' ### ',
    '#   #',
    '    #',
    '  ## ',
    ' #   ',
    '#    ',
    '#####',
  ],
  '0': [
    ' ### ',
    '#   #',
    '#  ##',
    '# # #',
    '##  #',
    '#   #',
    ' ### ',
  ],
  '7': [
    '#####',
    '    #',
    '   # ',
    '  #  ',
    ' #   ',
    ' #   ',
    ' #   ',
  ],
};

function build2027Offsets() {
  const chars = ['2', '0', '2', '7'];
  const points = [];
  const charWidth = 6.2;
  const totalWidth = chars.length * charWidth - 1.2;

  chars.forEach((ch, cIdx) => {
    const grid = DIGITS_2027[ch];
    grid.forEach((row, rIdx) => {
      for (let col = 0; col < row.length; col++) {
        if (row[col] === '#') {
          const x = cIdx * charWidth + col - totalWidth / 2;
          const y = rIdx - 3;
          points.push({ x, y });
        }
      }
    });
  });
  return points;
}

const POINTS_2027 = build2027Offsets();

export default function FireworksPlayground({
  isOpen,
  onClose,
  audioEnabled,
  onToggleAudio,
}) {
  const canvasRef = useRef(null);
  const styleRef = useRef('mix');
  const paletteRef = useRef(COLOR_PALETTES[0]);
  const autoShowRef = useRef(true);
  const launchRocketRef = useRef(null);
  const triggerFinaleRef = useRef(null);

  const [selectedStyle, setSelectedStyle] = useState('mix');
  const [selectedPaletteId, setSelectedPaletteId] = useState('champagne');
  const [autoShow, setAutoShow] = useState(true);
  const [launchCount, setLaunchCount] = useState(0);
  const [showHint, setShowHint] = useState(true);

  useEffect(() => {
    styleRef.current = selectedStyle;
  }, [selectedStyle]);

  useEffect(() => {
    paletteRef.current =
      COLOR_PALETTES.find((p) => p.id === selectedPaletteId) || COLOR_PALETTES[0];
  }, [selectedPaletteId]);

  useEffect(() => {
    autoShowRef.current = autoShow;
  }, [autoShow]);

  // Escape key closes playground cleanly
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Offscreen trail layer for glowing fireworks + crisp live sky beneath
    const fxCanvas = document.createElement('canvas');
    const fxCtx = fxCanvas.getContext('2d');

    const horizonYRatio = 0.78;

    // Pre-generate twinkling stars, mountains & distant warm city lights
    let stars = [];
    let cityLights = [];
    let mountainPoints = [];
    let farMountainPoints = [];

    const buildScenery = () => {
      const horizonY = vh * horizonYRatio;

      stars = Array.from({ length: 210 }, () => ({
        x: Math.random() * vw,
        y: Math.random() * horizonY * 0.94,
        r: Math.random() < 0.14 ? 1.5 + Math.random() * 0.9 : 0.55 + Math.random() * 0.85,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 2.2,
        tint: Math.random() < 0.25 ? '#FFE8B6' : '#E2ECFF',
      }));

      // Layered silhouetted alpine ridge
      const steps = 28;
      mountainPoints = [];
      farMountainPoints = [];
      for (let i = 0; i <= steps; i++) {
        const x = (i / steps) * vw;
        const n1 =
          Math.sin(i * 0.55) * 32 +
          Math.cos(i * 1.15) * 20 +
          Math.sin(i * 2.3) * 10;
        const n2 =
          Math.cos(i * 0.42 + 1.2) * 44 +
          Math.sin(i * 0.95) * 26 +
          Math.cos(i * 1.9) * 11;
        mountainPoints.push({ x, y: horizonY - Math.max(8, 36 + n1) });
        farMountainPoints.push({ x, y: horizonY - Math.max(14, 62 + n2) });
      }

      // Warm distant shore lights
      cityLights = Array.from({ length: 85 }, () => ({
        x: Math.random() * vw,
        y: horizonY - 1.5 - Math.random() * 5,
        r: 0.8 + Math.random() * 1.3,
        alpha: 0.35 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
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
    };

    resize();
    window.addEventListener('resize', resize);

    // Simulation state
    const rockets = [];
    const particles = [];
    const shootingStars = [];
    let skyFlash = { alpha: 0, color: '#F4D084', x: vw * 0.5, y: vh * 0.3 };

    const pickColor = (palette) =>
      palette.colors[Math.floor(Math.random() * palette.colors.length)];

    const createBurst = (x, y, forcedStyle) => {
      const palette = paletteRef.current;
      let style = forcedStyle || styleRef.current;
      if (style === 'mix') {
        const pool = ['willow', 'chrysanthemum', 'ring', 'willow', 'chrysanthemum', 'heart'];
        style = pool[Math.floor(Math.random() * pool.length)];
      }

      const primary = pickColor(palette);
      const secondary = pickColor(palette);

      // Illuminate night sky & lake gently with the burst color
      skyFlash = {
        alpha: style === '2027' ? 0.34 : 0.24,
        color: primary,
        x,
        y,
      };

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

        // Halo ring around 2027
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
        const count = 95;
        for (let i = 0; i < count; i++) {
          const t = (i / count) * Math.PI * 2;
          const hx = 16 * Math.pow(Math.sin(t), 3);
          const hy = -(
            13 * Math.cos(t) -
            5 * Math.cos(2 * t) -
            2 * Math.cos(3 * t) -
            Math.cos(4 * t)
          );
          const speedScale = 0.26 + Math.random() * 0.05;
          particles.push({
            x,
            y,
            vx: hx * speedScale,
            vy: hy * speedScale,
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
        const ringCount = 72;
        const baseSpd = 4.4 + Math.random() * 1.4;
        for (let i = 0; i < ringCount; i++) {
          const ang = (i / ringCount) * Math.PI * 2;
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
        // Inner core flash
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
        // Luxury golden cascading willow fronds
        const count = 115;
        for (let i = 0; i < count; i++) {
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

      // Default: Lush multi-ring Chrysanthemum
      const count = 105;
      for (let i = 0; i < count; i++) {
        const ang = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.08;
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
    };

    const launchRocket = (targetX, targetY, forcedStyle) => {
      const horizonY = vh * horizonYRatio;
      const clampedY = Math.max(vh * 0.1, Math.min(horizonY - 45, targetY));
      const startX =
        targetX + (Math.random() - 0.5) * Math.min(180, vw * 0.14);
      const startY = horizonY + 10;

      const dx = targetX - startX;
      const dy = clampedY - startY;
      const dist = Math.hypot(dx, dy);
      const frames = Math.max(22, Math.min(44, Math.floor(dist / 15)));

      rockets.push({
        x: startX,
        y: startY,
        targetX,
        targetY: clampedY,
        vx: dx / frames,
        vy: dy / frames,
        framesLeft: frames,
        color: pickColor(paletteRef.current),
        style: forcedStyle,
      });

      soundEngine.playRocketLaunch();
      setLaunchCount((c) => c + 1);
    };

    const triggerGrandFinale = () => {
      const horizonY = vh * horizonYRatio;
      const waves = [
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
      ];
      waves.forEach(([rx, ry, st, delay]) => {
        setTimeout(() => {
          launchRocket(vw * rx, horizonY * (ry / 0.78), st);
        }, delay);
      });
    };

    launchRocketRef.current = launchRocket;
    triggerFinaleRef.current = triggerGrandFinale;

    // Opening welcome salvo right when playground opens
    const openTimers = [
      setTimeout(() => launchRocket(vw * 0.32, vh * 0.28, 'willow'), 180),
      setTimeout(() => launchRocket(vw * 0.68, vh * 0.25, 'chrysanthemum'), 480),
      setTimeout(() => launchRocket(vw * 0.5, vh * 0.3, '2027'), 880),
    ];

    let rafId = 0;
    let lastTime = performance.now();
    let autoTimer = 0;
    let shootingTimer = 2.5;

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const t = now * 0.001;
      const horizonY = vh * horizonYRatio;

      // Auto-show periodic fireworks
      if (autoShowRef.current) {
        autoTimer += dt;
        if (autoTimer > 1.35) {
          autoTimer = 0;
          const rx = vw * (0.14 + Math.random() * 0.72);
          const ry = vh * (0.14 + Math.random() * 0.38);
          launchRocket(rx, ry);
        }
      }

      // Occasional serene shooting star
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

      // --- 1. Fade previous fireworks trails on offscreen fxCanvas ---
      fxCtx.globalCompositeOperation = 'destination-out';
      fxCtx.fillStyle = 'rgba(0, 0, 0, 0.16)';
      fxCtx.fillRect(0, 0, vw, vh);
      fxCtx.globalCompositeOperation = 'lighter';

      // Update & draw rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        const prevX = r.x;
        const prevY = r.y;
        r.x += r.vx;
        r.y += r.vy;
        r.framesLeft -= 1;

        // Luminous rocket trail
        fxCtx.strokeStyle = r.color;
        fxCtx.lineWidth = 2.4;
        fxCtx.beginPath();
        fxCtx.moveTo(prevX, prevY);
        fxCtx.lineTo(r.x, r.y);
        fxCtx.stroke();

        // Rocket tip spark
        fxCtx.fillStyle = '#FFFFFF';
        fxCtx.beginPath();
        fxCtx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        fxCtx.fill();

        // Trailing embers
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

      // Update & draw explosion particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        const prevX = p.x;
        const prevY = p.y;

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
        fxCtx.moveTo(prevX, prevY);
        fxCtx.lineTo(p.x, p.y);
        fxCtx.stroke();

        // Bright core dot
        fxCtx.fillStyle = '#FFFFFF';
        fxCtx.globalAlpha = Math.max(0, Math.min(1, p.alpha * 0.75 * flicker));
        fxCtx.beginPath();
        fxCtx.arc(p.x, p.y, p.size * 0.48, 0, Math.PI * 2);
        fxCtx.fill();
      }
      fxCtx.globalAlpha = 1;

      // --- 2. Compose Full Night Sky + Lake Reflection onto Main Canvas ---
      const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
      skyGrad.addColorStop(0, '#02040C');
      skyGrad.addColorStop(0.5, '#070D21');
      skyGrad.addColorStop(0.85, '#111936');
      skyGrad.addColorStop(1, '#1A203A');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, vw, horizonY);

      // Subtle atmospheric illumination flash from bursts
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

      // Crescent Moon with serene halo (top-left)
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

      ctx.save();
      ctx.fillStyle = '#FFF6DF';
      ctx.beginPath();
      ctx.arc(moonX, moonY, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#050A19';
      ctx.beginPath();
      ctx.arc(moonX + 7, moonY - 4, 15.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Twinkling stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const a = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        ctx.globalAlpha = a;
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
        const grad = ctx.createLinearGradient(
          st.x,
          st.y,
          st.x - st.vx * 8,
          st.y - st.vy * 8
        );
        grad.addColorStop(0, `rgba(255, 248, 230, ${st.life})`);
        grad.addColorStop(1, 'rgba(255, 248, 230, 0)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(st.x, st.y);
        ctx.lineTo(st.x - st.vx * 8, st.y - st.vy * 8);
        ctx.stroke();
      }

      // Draw fireworks layer above sky
      ctx.drawImage(fxCanvas, 0, 0, vw, vh);

      // Far mountain silhouette
      ctx.fillStyle = '#0A1023';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      farMountainPoints.forEach((pt) => ctx.lineTo(pt.x, pt.y));
      ctx.lineTo(vw, horizonY);
      ctx.closePath();
      ctx.fill();

      // Near mountain silhouette
      ctx.fillStyle = '#050814';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      mountainPoints.forEach((pt) => ctx.lineTo(pt.x, pt.y));
      ctx.lineTo(vw, horizonY);
      ctx.closePath();
      ctx.fill();

      // Warm distant village/harbor shoreline lights
      for (let i = 0; i < cityLights.length; i++) {
        const l = cityLights[i];
        const flicker = 0.75 + 0.25 * Math.sin(t * 2.5 + l.phase);
        ctx.fillStyle = `rgba(255, 214, 140, ${l.alpha * flicker})`;
        ctx.beginPath();
        ctx.arc(l.x, l.y, l.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // --- 3. Calm Midnight Lake with Live Shimmering Fireworks Reflection ---
      const lakeHeight = vh - horizonY;
      const waterGrad = ctx.createLinearGradient(0, horizonY, 0, vh);
      waterGrad.addColorStop(0, '#091024');
      waterGrad.addColorStop(0.5, '#050914');
      waterGrad.addColorStop(1, '#020409');
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, horizonY, vw, lakeHeight);

      // Mirror the live fireworks canvas softly into the lake
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, horizonY, vw, lakeHeight);
      ctx.clip();
      ctx.translate(0, horizonY * 2);
      ctx.scale(1, -0.58);
      ctx.globalAlpha = 0.42;
      ctx.drawImage(fxCanvas, 0, 0, vw, vh);
      ctx.restore();

      // Subtle horizontal water ripple highlights
      ctx.save();
      for (let y = horizonY + 4; y < vh; y += 7) {
        const progress = (y - horizonY) / lakeHeight;
        const shift = Math.sin(t * 2.2 + y * 0.25) * (6 + progress * 14);
        ctx.fillStyle = `rgba(231, 198, 135, ${0.035 * (1 - progress)})`;
        ctx.fillRect(vw * 0.1 + shift, y, vw * 0.8, 1);
      }
      ctx.restore();

      // Crisp hairline shore glow
      const shoreGlow = ctx.createLinearGradient(0, horizonY - 1, 0, horizonY + 4);
      shoreGlow.addColorStop(0, 'rgba(231, 198, 135, 0.22)');
      shoreGlow.addColorStop(1, 'rgba(231, 198, 135, 0)');
      ctx.fillStyle = shoreGlow;
      ctx.fillRect(0, horizonY - 1, vw, 5);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      openTimers.forEach(clearTimeout);
      window.removeEventListener('resize', resize);
    };
  }, [isOpen]);

  // Interactive Pointer Controls (Click or Drag Barrage)
  const isDrawingRef = useRef(false);
  const lastDragTimeRef = useRef(0);

  const handlePointerDown = useCallback((e) => {
    if (e.target.closest('button')) return;
    setShowHint(false);
    isDrawingRef.current = true;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    launchRocketRef.current?.(e.clientX - rect.left, e.clientY - rect.top);
    lastDragTimeRef.current = performance.now();
  }, []);

  const handlePointerMove = useCallback((e) => {
    if (!isDrawingRef.current) return;
    const now = performance.now();
    if (now - lastDragTimeRef.current < 165) return;
    lastDragTimeRef.current = now;
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    launchRocketRef.current?.(e.clientX - rect.left, e.clientY - rect.top);
  }, []);

  const handlePointerUp = useCallback(() => {
    isDrawingRef.current = false;
  }, []);

  const handleSnapshot = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `odyssey-2027-fireworks-sky-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#02040C] text-[#F5F1EA] select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Langit Malam Kembang Api 2027"
    >
      {/* Fullscreen Interactive Night Sky Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="h-full w-full cursor-crosshair touch-none"
      />

      {/* Top Floating Bar */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-20 flex items-center justify-between px-5 py-5 md:px-9">
        <div className="pointer-events-auto flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E7C687]/45 bg-[#070B18]/70 backdrop-blur-md">
            <Sparkles className="h-4 w-4 text-[#E7C687]" />
          </div>
          <div>
            <p className="font-display text-xs font-bold tracking-[0.24em] text-[#F5F1EA] uppercase">
              MIDNIGHT SKY · 2027
            </p>
            <p className="text-[11px] tracking-[0.12em] text-[#F5F1EA]/65 tabular-nums-strict">
              {launchCount} Kembang Api Diluncurkan
            </p>
          </div>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleSnapshot}
            title="Simpan Foto Langit Malam (PNG)"
            className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#070B18]/70 px-3.5 py-2 text-[11px] font-medium tracking-[0.14em] text-[#F5F1EA] uppercase backdrop-blur-md transition-all hover:border-[#E7C687]/70 hover:text-[#E7C687]"
          >
            <Camera className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Foto Langit</span>
          </button>

          <button
            type="button"
            onClick={onToggleAudio}
            aria-label={audioEnabled ? 'Matikan suara kembang api' : 'Nyalakan suara kembang api'}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-[#070B18]/70 backdrop-blur-md transition-all hover:border-[#E7C687]/70"
          >
            {audioEnabled ? (
              <Volume2 className="h-4 w-4 text-[#E7C687]" />
            ) : (
              <VolumeX className="h-4 w-4 text-white/70" />
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11px] font-semibold tracking-[0.16em] text-[#F5F1EA] uppercase backdrop-blur-md transition-all hover:bg-white/20"
          >
            <X className="h-3.5 w-3.5" />
            <span>Tutup</span>
          </button>
        </div>
      </div>

      {/* Gentle Floating Center Hint (fades out after first click) */}
      {showHint && (
        <div className="pointer-events-none fixed inset-x-0 top-24 z-10 flex justify-center px-4">
          <div className="rounded-full border border-[#E7C687]/35 bg-[#070B18]/65 px-5 py-2 text-center text-xs tracking-[0.14em] text-[#F5F1EA]/90 backdrop-blur-md">
            Klik atau tahan & geser di langit malam untuk meluncurkan kembang api ✨
          </div>
        </div>
      )}

      {/* Bottom Glassmorphic Control Dock */}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4">
        <div className="pointer-events-auto flex max-w-4xl flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-white/14 bg-[#070B18]/78 px-4 py-3 shadow-[0_20px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:rounded-full sm:px-5">
          {/* Firework Style Selector */}
          <div className="flex flex-wrap items-center justify-center gap-1">
            {FIREWORK_STYLES.map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setSelectedStyle(st.id);
                  setShowHint(false);
                  launchRocketRef.current?.(
                    window.innerWidth * (0.35 + Math.random() * 0.3),
                    window.innerHeight * (0.24 + Math.random() * 0.14),
                    st.id === 'mix' ? undefined : st.id
                  );
                }}
                className={`rounded-full px-3 py-1.5 text-[11px] font-medium tracking-[0.1em] uppercase transition-all ${
                  selectedStyle === st.id
                    ? 'bg-[#E7C687] text-[#141210] shadow-[0_0_16px_rgba(231,198,135,0.45)]'
                    : 'text-[#F5F1EA]/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          <span className="hidden h-5 w-[1px] bg-white/15 md:block" />

          {/* Color Palette Swatches */}
          <div className="flex items-center gap-1.5" aria-label="Palet warna kembang api">
            {COLOR_PALETTES.map((pal) => {
              const active = selectedPaletteId === pal.id;
              return (
                <button
                  key={pal.id}
                  type="button"
                  title={`Warna: ${pal.label}`}
                  onClick={() => setSelectedPaletteId(pal.id)}
                  className={`flex h-7 items-center gap-0.5 rounded-full border px-2 transition-all ${
                    active
                      ? 'border-[#E7C687] bg-white/15 scale-105'
                      : 'border-white/12 bg-white/5 opacity-75 hover:opacity-100'
                  }`}
                >
                  {pal.swatch.map((hex, i) => (
                    <span
                      key={i}
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </button>
              );
            })}
          </div>

          <span className="hidden h-5 w-[1px] bg-white/15 md:block" />

          {/* Auto-Show Toggle + Grand Finale Button */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setAutoShow((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-medium tracking-[0.12em] uppercase transition-all ${
                autoShow
                  ? 'border-[#E7C687]/60 bg-[#E7C687]/15 text-[#E7C687]'
                  : 'border-white/15 bg-white/5 text-white/70 hover:text-white'
              }`}
            >
              {autoShow ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
              <span>Auto</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setShowHint(false);
                triggerFinaleRef.current?.();
              }}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#D49A4A] via-[#E7C687] to-[#F7E1B2] px-4 py-1.5 text-[11px] font-bold tracking-[0.14em] text-[#141210] uppercase shadow-[0_0_24px_rgba(231,198,135,0.45)] transition-transform hover:scale-105"
            >
              <Flame className="h-3.5 w-3.5" />
              <span>Grand Finale</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
