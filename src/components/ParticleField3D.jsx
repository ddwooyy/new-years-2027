import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import * as THREE from 'three';
import { soundEngine } from '../utils/soundEngine';

function createGlowTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 252, 240, 1)');
  grad.addColorStop(0.28, 'rgba(245, 212, 145, 0.85)');
  grad.addColorStop(0.65, 'rgba(218, 155, 68, 0.25)');
  grad.addColorStop(1, 'rgba(218, 155, 68, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

const ParticleField3D = forwardRef(function ParticleField3D(
  { sceneFloatRef, velocityRef, pointerRef, isHiddenRef },
  ref
) {
  const mountRef = useRef(null);
  const triggerBurstFnRef = useRef(null);

  useImperativeHandle(ref, () => ({
    launchBurst(nx = (Math.random() - 0.5) * 1.1, ny = (Math.random() - 0.2) * 0.7) {
      triggerBurstFnRef.current?.(nx, ny);
    },
    launchSalvo() {
      const points = [
        [-0.45, 0.25],
        [0.42, 0.32],
        [0.0, 0.4],
        [-0.22, 0.12],
        [0.26, 0.18],
      ];
      points.forEach(([x, y], idx) => {
        setTimeout(() => {
          triggerBurstFnRef.current?.(x, y);
        }, idx * 210);
      });
    },
  }));

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        powerPreference: 'high-performance',
      });
    } catch {
      // Fallback gracefully if WebGL context is unavailable
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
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

    const glowTex = createGlowTexture();

    // --- 1. Ambient & Scroll-Responsive 3D Particle Field ---
    const COUNT = 650;
    const positions = new Float32Array(COUNT * 3);
    const colors = new Float32Array(COUNT * 3);
    const seeds = new Float32Array(COUNT * 3);

    const palette = [
      new THREE.Color('#FFF6DF'),
      new THREE.Color('#F3D392'),
      new THREE.Color('#E3AC56'),
      new THREE.Color('#F7E3C1'),
      new THREE.Color('#D58F3D'),
    ];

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

    const ambientPoints = new THREE.Points(ambientGeo, ambientMat);
    scene.add(ambientPoints);

    // --- 2. Interactive 3D Fireworks Pool ---
    const MAX_BURSTS = 8;
    const PARTICLES_PER_BURST = 96;
    const TOTAL_FW = MAX_BURSTS * PARTICLES_PER_BURST;
    const fwPos = new Float32Array(TOTAL_FW * 3);
    const fwVel = new Float32Array(TOTAL_FW * 3);
    const fwCol = new Float32Array(TOTAL_FW * 3);
    const fwLife = new Float32Array(TOTAL_FW); // 0 = inactive, >0 = alive

    for (let i = 0; i < TOTAL_FW; i++) {
      fwPos[i * 3 + 2] = -999;
      fwLife[i] = 0;
    }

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

    const fwPoints = new THREE.Points(fwGeo, fwMat);
    scene.add(fwPoints);

    let nextBurstSlot = 0;

    const spawnBurst = (nx = 0, ny = 0.15) => {
      const slot = nextBurstSlot;
      nextBurstSlot = (nextBurstSlot + 1) % MAX_BURSTS;
      const start = slot * PARTICLES_PER_BURST;

      // Convert normalized screen coords (-1..1) to world coordinates at z = 0
      const worldX = nx * 8.2;
      const worldY = ny * 4.8;
      const worldZ = (Math.random() - 0.5) * 3.5;

      const burstPalettes = [
        ['#FFF9E8', '#F7D78E', '#E5A847'],
        ['#FFF5EE', '#F4C6A3', '#E0925B'],
        ['#FFFFFF', '#FBE2A0', '#C9973E'],
      ];
      const chosen = burstPalettes[Math.floor(Math.random() * burstPalettes.length)].map(
        (hex) => new THREE.Color(hex)
      );

      for (let k = 0; k < PARTICLES_PER_BURST; k++) {
        const idx = start + k;
        const i3 = idx * 3;

        // Fibonacci-like spherical shell + subtle randomness for luxury willow burst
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

      soundEngine.playFireworkBurst();
    };

    triggerBurstFnRef.current = spawnBurst;

    // --- 3. Animation Loop ---
    let rafId = 0;
    let lastTime = performance.now();
    let autoFireworkTimer = 0;

    const animate = (now) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (isHiddenRef?.current) return;

      const t = now * 0.001;
      const sf = sceneFloatRef.current || 0; // 0.0 -> 5.0
      const scrollVel = Math.max(-25, Math.min(25, velocityRef.current || 0));
      const ptr = pointerRef.current || { x: 0, y: 0 };

      // Smooth camera parallax
      camera.position.x += (ptr.x * 0.9 - camera.position.x) * 0.05;
      camera.position.y += (-ptr.y * 0.6 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, -2);

      // Determine active behavior weights based on sceneFloat (0..5)
      const isWarp = sf > 0.6 && sf < 2.2;
      const isLanterns = sf >= 1.8 && sf < 3.2;
      const isVortex = sf >= 2.8 && sf < 4.2;
      const isFireworks = sf >= 3.85;

      const posArr = ambientGeo.attributes.position.array;
      for (let i = 0; i < COUNT; i++) {
        const i3 = i * 3;
        const phase = seeds[i3];
        const speed = seeds[i3 + 1];

        // Forward travel boosted by scroll velocity
        let dz = (0.35 + Math.abs(scrollVel) * 0.14) * speed * dt;
        let dy = Math.sin(t * 0.6 + phase) * 0.18 * dt;
        let dx = Math.cos(t * 0.45 + phase) * 0.14 * dt;

        if (isWarp) {
          dz += 2.6 * speed * dt;
        }
        if (isLanterns) {
          dy += 0.95 * speed * dt;
          dx += Math.sin(t * 0.9 + phase) * 0.35 * dt;
        }
        if (isVortex) {
          const x = posArr[i3];
          const y = posArr[i3 + 1];
          const angle = 0.55 * speed * dt;
          const cosA = Math.cos(angle);
          const sinA = Math.sin(angle);
          posArr[i3] = x * cosA - y * sinA;
          posArr[i3 + 1] = x * sinA + y * cosA;
          dz += 1.4 * speed * dt;
        }
        if (isFireworks) {
          dy += 0.45 * speed * dt;
        }

        posArr[i3] += dx;
        posArr[i3 + 1] += dy;
        posArr[i3 + 2] += dz;

        // Wrap boundaries seamlessly
        if (posArr[i3 + 2] > 11) posArr[i3 + 2] = -14;
        if (posArr[i3 + 2] < -15) posArr[i3 + 2] = 10;
        if (posArr[i3 + 1] > 10) posArr[i3 + 1] = -10;
        if (posArr[i3 + 1] < -10) posArr[i3 + 1] = 10;
        if (posArr[i3] > 15) posArr[i3] = -15;
        if (posArr[i3] < -15) posArr[i3] = 15;
      }
      ambientGeo.attributes.position.needsUpdate = true;
      ambientMat.size = isLanterns ? 0.32 : isWarp ? 0.22 : 0.25;

      // Auto-trigger subtle celebratory fireworks when user is in Chapter 5 (Ignition)
      if (sf >= 3.9 && sf <= 5.05) {
        autoFireworkTimer += dt;
        if (autoFireworkTimer > 1.85) {
          autoFireworkTimer = 0;
          spawnBurst((Math.random() - 0.5) * 1.15, 0.05 + Math.random() * 0.45);
        }
      }

      // Update active firework bursts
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

        // Air drag + gentle golden willow gravity
        fwVel[i3] *= 0.975;
        fwVel[i3 + 1] = fwVel[i3 + 1] * 0.975 - 2.15 * dt;
        fwVel[i3 + 2] *= 0.975;

        fwPosArr[i3] += fwVel[i3] * dt;
        fwPosArr[i3 + 1] += fwVel[i3 + 1] * dt;
        fwPosArr[i3 + 2] += fwVel[i3 + 2] * dt;

        // Smooth fade brightness as life decreases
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
    };

    rafId = requestAnimationFrame(animate);

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      ambientGeo.dispose();
      ambientMat.dispose();
      fwGeo.dispose();
      fwMat.dispose();
      glowTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [sceneFloatRef, velocityRef, pointerRef, isHiddenRef]);

  return (
    <div
      ref={mountRef}
      className="pointer-events-none fixed inset-0 z-10"
      aria-hidden="true"
    />
  );
});

export default ParticleField3D;
