import { useEffect, useRef } from 'react';
import { ENGINE_CONFIG, SCENES } from '../config/experience';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Draws an image into a canvas with CSS object-fit: cover behavior plus
 * cinematic virtual camera dolly zoom, pan, micro-rotation, and parallax.
 */
function drawSceneWithCamera(ctx, img, vw, vh, cam, localT, alpha, pointer, velBoost) {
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
  const panX = lerp(cam.panXStart, cam.panXEnd, eased) * vw + pointer.x * -18;
  const panY = lerp(cam.panYStart, cam.panYEnd, eased) * vh + pointer.y * -12;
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

export default function CinematicStage({
  sceneFloatRef,
  velocityRef,
  pointerRef,
  onLoadProgress,
  onReady,
}) {
  const canvasRef = useRef(null);
  const imagesRef = useRef([]);

  useEffect(() => {
    let cancelled = false;

    const loadImages = async () => {
      if (ENGINE_CONFIG.mode === 'frames') {
        const { frameCount, pathPrefix, extension, padLength } = ENGINE_CONFIG.videoSequence;
        const loaded = new Array(frameCount);
        let done = 0;

        await Promise.all(
          Array.from({ length: frameCount }, (_, idx) => {
            return new Promise((resolve) => {
              const img = new Image();
              const num = String(idx + 1).padStart(padLength, '0');
              img.src = `${pathPrefix}${num}.${extension}`;
              img.onload = () => {
                loaded[idx] = img;
                done += 1;
                if (!cancelled) onLoadProgress?.(Math.round((done / frameCount) * 100));
                resolve();
              };
              img.onerror = () => {
                done += 1;
                if (!cancelled) onLoadProgress?.(Math.round((done / frameCount) * 100));
                resolve();
              };
            });
          })
        );
        if (!cancelled) {
          imagesRef.current = loaded;
          onReady?.();
        }
        return;
      }

      // Hybrid mode: preload & decode all 6 ultra-HD scenes into GPU-ready memory
      const loaded = new Array(SCENES.length);
      let done = 0;

      await Promise.all(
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
                  // ignore decode errors on older engines
                }
                loaded[idx] = img;
                done += 1;
                if (!cancelled) onLoadProgress?.(Math.round((done / SCENES.length) * 100));
                resolve();
              };
              img.onerror = () => {
                done += 1;
                if (!cancelled) onLoadProgress?.(Math.round((done / SCENES.length) * 100));
                resolve();
              };
            })
        )
      );

      if (!cancelled) {
        imagesRef.current = loaded;
        onReady?.();
      }
    };

    loadImages();
    return () => {
      cancelled = true;
    };
  }, [onLoadProgress, onReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let vw = window.innerWidth;
    let vh = window.innerHeight;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      vw = window.innerWidth;
      vh = window.innerHeight;
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(vh * dpr);
      canvas.style.width = `${vw}px`;
      canvas.style.height = `${vh}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let smoothedFloat = 0;
    let smoothedPtrX = 0;
    let smoothedPtrY = 0;
    let smoothedVel = 0;
    let rafId = 0;

    const render = () => {
      rafId = requestAnimationFrame(render);

      const targetFloat = sceneFloatRef.current || 0;
      const targetPtr = pointerRef.current || { x: 0, y: 0 };
      const targetVel = Math.min(Math.abs(velocityRef.current || 0), 30);

      // Silky cinema damping
      smoothedFloat += (targetFloat - smoothedFloat) * 0.12;
      smoothedPtrX += (targetPtr.x - smoothedPtrX) * 0.06;
      smoothedPtrY += (targetPtr.y - smoothedPtrY) * 0.06;
      smoothedVel += (targetVel - smoothedVel) * 0.1;

      const imgs = imagesRef.current;
      ctx.fillStyle = '#070709';
      ctx.fillRect(0, 0, vw, vh);

      if (!imgs || imgs.length === 0) return;

      const ptr = { x: smoothedPtrX, y: smoothedPtrY };
      const velZoomBoost = smoothedVel * 0.0022;

      if (ENGINE_CONFIG.mode === 'frames') {
        const normalized = Math.max(0, Math.min(1, smoothedFloat / (SCENES.length - 1)));
        const idx = Math.min(imgs.length - 1, Math.floor(normalized * (imgs.length - 1)));
        const img = imgs[idx];
        if (img) {
          drawSceneWithCamera(
            ctx,
            img,
            vw,
            vh,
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
        }
        return;
      }

      // Hybrid Cinematic Camera Engine across 6 scenes (smoothedFloat in 0 .. SCENES.length - 1)
      const clamped = Math.max(0, Math.min(SCENES.length - 1, smoothedFloat));
      const baseIdx = Math.floor(clamped);
      const nextIdx = Math.min(SCENES.length - 1, baseIdx + 1);
      const frac = clamped - baseIdx;

      // Cross-dissolve happens gracefully in the last 36% of each scene segment
      const blendStart = 0.62;
      const blendT = frac <= blendStart ? 0 : (frac - blendStart) / (1 - blendStart);
      const smoothBlend = easeInOutCubic(blendT);

      const currentScene = SCENES[baseIdx];
      const nextScene = SCENES[nextIdx];

      // Draw current scene flying deeper in
      drawSceneWithCamera(
        ctx,
        imgs[baseIdx],
        vw,
        vh,
        currentScene.camera,
        frac,
        1,
        ptr,
        velZoomBoost + smoothBlend * 0.07
      );

      // Blend incoming next scene smoothly over current
      if (nextIdx !== baseIdx && smoothBlend > 0.002) {
        drawSceneWithCamera(
          ctx,
          imgs[nextIdx],
          vw,
          vh,
          nextScene.camera,
          smoothBlend * 0.22,
          smoothBlend,
          ptr,
          velZoomBoost * 0.5
        );

        // Luminous warm champagne optical flare at transition peak
        const flareIntensity = Math.sin(smoothBlend * Math.PI) * 0.22;
        if (flareIntensity > 0.005) {
          const grad = ctx.createRadialGradient(
            vw * 0.5,
            vh * 0.5,
            0,
            vw * 0.5,
            vh * 0.5,
            Math.max(vw, vh) * 0.65
          );
          grad.addColorStop(0, `rgba(255, 232, 180, ${flareIntensity})`);
          grad.addColorStop(0.45, `rgba(222, 165, 82, ${flareIntensity * 0.35})`);
          grad.addColorStop(1, 'rgba(7, 7, 9, 0)');
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, vw, vh);
          ctx.restore();
        }
      }

      // Subtle cinematic vignette for crisp typography contrast
      const vig = ctx.createRadialGradient(
        vw * 0.5,
        vh * 0.48,
        Math.min(vw, vh) * 0.24,
        vw * 0.5,
        vh * 0.5,
        Math.max(vw, vh) * 0.78
      );
      vig.addColorStop(0, 'rgba(7, 7, 9, 0)');
      vig.addColorStop(0.68, 'rgba(7, 7, 9, 0.22)');
      vig.addColorStop(1, 'rgba(7, 7, 9, 0.68)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, vw, vh);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [sceneFloatRef, velocityRef, pointerRef]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 h-full w-full"
      aria-label="Odyssey 2027 Cinematic Canvas"
    />
  );
}
