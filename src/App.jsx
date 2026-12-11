import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import CinematicStage from './components/CinematicStage';
import ParticleField3D from './components/ParticleField3D';
import CinemaHUD from './components/CinemaHUD';
import StoryBeat from './components/StoryOverlay';
import EditorialInterlude from './components/EditorialInterlude';
import FireworksPlayground from './components/FireworksPlayground';
import MusicPlayer from './components/MusicPlayer';
import { SCENES } from './config/experience';
import { soundEngine } from './utils/soundEngine';

gsap.registerPlugin(ScrollTrigger);

const ACT_1_SCENES = SCENES.slice(0, 4);
const ACT_2_SCENES = SCENES.slice(4);

export default function App() {
  const [loadProgress, setLoadProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [isLightSurface, setIsLightSurface] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isFireworksOpen, setIsFireworksOpen] = useState(false);

  // High-frequency animation refs (never trigger React re-renders per frame)
  const sceneFloatRef = useRef(0);
  const velocityRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const isParticlesHiddenRef = useRef(false);
  const lenisRef = useRef(null);
  const particlesRef = useRef(null);
  const musicPlayerRef = useRef(null);
  const act2EnteredOnceRef = useRef(false);

  const handleLoadProgress = useCallback((pct) => {
    setLoadProgress(pct);
  }, []);

  const handleReady = useCallback(() => {
    // Brief grace period so progress reaches 100% smoothly before revealing stage
    setTimeout(() => setIsReady(true), 280);
  }, []);

  // Mouse / trackpad subtle camera parallax
  useEffect(() => {
    const onPointerMove = (e) => {
      pointerRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  // Lenis Smooth Scroll + GSAP ScrollTrigger Master Choreography
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      velocityRef.current = e.velocity || 0;

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.max(0, Math.min(1, window.scrollY / maxScroll)));
    });

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // Act I: Scrub scenes 0 -> 3 smoothly across the 4-chapter runway
      ScrollTrigger.create({
        trigger: '#act-1',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const val = self.progress * 3.0;
          sceneFloatRef.current = val;
          setActiveChapter(Math.min(3, Math.round(val)));
        },
      });

      // Editorial Interlude: adapt HUD contrast + pause background 3D particles when fully covered
      ScrollTrigger.create({
        trigger: '#editorial-interlude',
        start: 'top 64px',
        end: 'bottom 64px',
        onEnter: () => setIsLightSurface(true),
        onLeave: () => setIsLightSurface(false),
        onEnterBack: () => setIsLightSurface(true),
        onLeaveBack: () => setIsLightSurface(false),
      });

      ScrollTrigger.create({
        trigger: '#editorial-interlude',
        start: 'top top',
        end: 'bottom bottom',
        onEnter: () => {
          isParticlesHiddenRef.current = true;
        },
        onLeave: () => {
          isParticlesHiddenRef.current = false;
        },
        onEnterBack: () => {
          isParticlesHiddenRef.current = true;
        },
        onLeaveBack: () => {
          isParticlesHiddenRef.current = false;
        },
      });

      // Transition from Editorial Interlude into Act II (Clockwork -> Fireworks)
      ScrollTrigger.create({
        trigger: '#act-2',
        start: 'top bottom',
        end: 'top top',
        scrub: true,
        onUpdate: (self) => {
          sceneFloatRef.current = 3.0 + self.progress * 1.0;
          if (self.progress > 0.5) {
            setActiveChapter(4);
            if (!act2EnteredOnceRef.current) {
              act2EnteredOnceRef.current = true;
              particlesRef.current?.launchSalvo();
            }
          }
        },
      });

      // Act II: Scrub Fireworks (4.0) -> First Sunrise 2027 (5.0)
      ScrollTrigger.create({
        trigger: '#act-2',
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const val = 4.0 + self.progress * 1.0;
          sceneFloatRef.current = val;
          setActiveChapter(val >= 4.55 ? 5 : 4);
        },
      });

      // Story Beats typographic choreography
      const beats = gsap.utils.toArray('.story-beat');
      beats.forEach((beat, idx) => {
        const inner = beat.querySelector('.story-beat-inner');
        if (!inner) return;

        if (idx === 0) {
          // Hero is visible immediately, gently rises & fades as user scrolls forward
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

          // Subtle upward drift on exit (except the final Welcome 2027 beat)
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
    });

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleToggleAudio = useCallback(() => {
    const shouldTurnOn = !(isMusicPlaying || audioEnabled);
    if (shouldTurnOn) {
      musicPlayerRef.current?.play();
      soundEngine.setEnabled(true);
      setAudioEnabled(true);
    } else {
      musicPlayerRef.current?.pause();
      soundEngine.setEnabled(false);
      setAudioEnabled(false);
    }
  }, [isMusicPlaying, audioEnabled]);

  const handleToggleMusicOnly = useCallback(() => {
    musicPlayerRef.current?.toggle();
  }, []);

  const handleMusicPlayingChange = useCallback((playing) => {
    setIsMusicPlaying(playing);
    if (playing) {
      soundEngine.setEnabled(true);
      setAudioEnabled(true);
    }
  }, []);

  const handleJumpToChapter = useCallback((idx) => {
    const targetScene = SCENES[idx];
    if (!targetScene) return;
    const el = document.getElementById(`chapter-${targetScene.id}`);
    if (el && lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.5 });
    } else if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleJumpToCapsule = useCallback(() => {
    const el = document.getElementById('time-capsule');
    if (el && lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64, duration: 1.4 });
    } else if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleContinueToFinale = useCallback(() => {
    const el = document.getElementById('chapter-fireworks');
    if (el && lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.5 });
    }
  }, []);

  const handleLaunchFireworks = useCallback((e) => {
    e?.stopPropagation?.();
    setIsFireworksOpen(true);
  }, []);

  const handleCloseFireworks = useCallback(() => {
    setIsFireworksOpen(false);
  }, []);

  // Pause Lenis scrolling & background particles while fullscreen fireworks playground is open
  useEffect(() => {
    if (isFireworksOpen) {
      lenisRef.current?.stop();
      document.body.style.overflow = 'hidden';
      isParticlesHiddenRef.current = true;
    } else {
      lenisRef.current?.start();
      document.body.style.overflow = '';
      isParticlesHiddenRef.current = false;
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFireworksOpen]);

  const handleAct2Click = useCallback((e) => {
    if (e.target.closest('button, a, input, textarea')) return;
    const nx = (e.clientX / window.innerWidth) * 2 - 1;
    const ny = -(e.clientY / window.innerHeight) * 2 + 1;
    particlesRef.current?.launchBurst(nx, ny);
  }, []);

  return (
    <div className="relative min-h-screen bg-[#070709] text-[#F5F1EA]">
      {/* Cinematic Preloader Curtain */}
      <div
        className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#070709] transition-all duration-700 ${
          isReady ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
        aria-hidden={isReady}
      >
        <p className="text-[10px] tracking-[0.38em] text-[#E7C687]/80 uppercase">
          PREPARING PASSAGE TO 2027
        </p>
        <h1 className="mt-3 font-display text-3xl font-extrabold tracking-[0.18em] text-[#F5F1EA] uppercase sm:text-4xl">
          ODYSSEY 2027
        </h1>
        <div className="mt-7 h-[2px] w-48 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full bg-gradient-to-r from-[#D49A4A] to-[#F7DFAA] transition-all duration-300"
            style={{ width: `${Math.max(8, loadProgress)}%` }}
          />
        </div>
        <span className="mt-3 text-xs tracking-[0.26em] text-[#E7C687] tabular-nums-strict">
          {String(loadProgress).padStart(2, '0')}%
        </span>
      </div>

      {/* Layer 1: Scroll-Driven Cinematic Canvas Stage */}
      <CinematicStage
        sceneFloatRef={sceneFloatRef}
        velocityRef={velocityRef}
        pointerRef={pointerRef}
        onLoadProgress={handleLoadProgress}
        onReady={handleReady}
      />

      {/* Layer 2: Interactive Three.js 3D Particle & Fireworks Field */}
      <ParticleField3D
        ref={particlesRef}
        sceneFloatRef={sceneFloatRef}
        velocityRef={velocityRef}
        pointerRef={pointerRef}
        isHiddenRef={isParticlesHiddenRef}
      />

      {/* Layer 3: Subtle Cinema Film Grain */}
      <div className="film-grain fixed inset-0 z-15" aria-hidden="true" />

      {/* Layer 4: Persistent Adaptive Luxury HUD */}
      <CinemaHUD
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        isLightSurface={isLightSurface}
        audioEnabled={isMusicPlaying || audioEnabled}
        onToggleAudio={handleToggleAudio}
        onJumpToChapter={handleJumpToChapter}
        onJumpToCapsule={handleJumpToCapsule}
      />

      {/* Main Scrollytelling Content */}
      <main className="relative z-20">
        {/* ACT I: Twilight -> Skyline -> Lanterns -> Midnight Clockwork */}
        <div id="act-1" className="relative">
          {ACT_1_SCENES.map((scene, idx) => (
            <StoryBeat
              key={scene.id}
              scene={scene}
              isHero={idx === 0}
              isMusicPlaying={isMusicPlaying}
              onToggleMusic={handleToggleMusicOnly}
            />
          ))}
        </div>

        {/* EDITORIAL INTERLUDE: Warm Alabaster Sheet (Countdown, 4 Pillars, 2027 Time Capsule) */}
        <EditorialInterlude onContinueToFinale={handleContinueToFinale} />

        {/* ACT II: Midnight Fireworks -> First Sunrise of 2027 */}
        <div
          id="act-2"
          onClick={handleAct2Click}
          className="relative cursor-crosshair"
        >
          {ACT_2_SCENES.map((scene, idx) => (
            <StoryBeat
              key={scene.id}
              scene={scene}
              isFinale={idx === ACT_2_SCENES.length - 1}
              onLaunchFireworks={handleLaunchFireworks}
              onJumpToCapsule={handleJumpToCapsule}
              onReplay={() => handleJumpToChapter(0)}
            />
          ))}

          {/* Minimal Cinematic Footer */}
          <footer className="relative z-20 border-t border-white/10 bg-[#070709]/65 px-6 py-8 backdrop-blur-md md:px-14">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 text-[11px] tracking-[0.2em] text-[#F5F1EA]/55 uppercase sm:flex-row">
              <span>ODYSSEY 2027 · SCROLLYTELLING EXPERIENCE</span>
              <span>BUILT WITH CANVAS · THREE.JS · GSAP · LENIS</span>
            </div>
          </footer>
        </div>
      </main>

      {/* Fullscreen Interactive Night-Sky Fireworks Playground */}
      <FireworksPlayground
        isOpen={isFireworksOpen}
        onClose={handleCloseFireworks}
        audioEnabled={isMusicPlaying || audioEnabled}
        onToggleAudio={handleToggleAudio}
      />

      {/* Official YouTube IFrame Background Music Player — ABBA: Dancing Queen */}
      <MusicPlayer
        ref={musicPlayerRef}
        isLightSurface={isLightSurface}
        hideWidget={isFireworksOpen}
        onPlayingChange={handleMusicPlayingChange}
      />
    </div>
  );
}
