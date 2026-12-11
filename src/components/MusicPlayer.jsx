import { forwardRef, useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { ExternalLink, Music, Pause, Play, Upload, Volume2, VolumeX } from 'lucide-react';

const YOUTUBE_VIDEO_ID = 'xFrGuyw1V8s';
const YOUTUBE_URL = `https://youtu.be/${YOUTUBE_VIDEO_ID}`;

// Safely load YouTube IFrame API once across React StrictMode mounts
let ytApiPromise = null;
function loadYouTubeAPI() {
  if (typeof window === 'undefined') return Promise.reject();
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytApiPromise) return ytApiPromise;

  ytApiPromise = new Promise((resolve) => {
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prevReady === 'function') prevReady();
      resolve(window.YT);
    };

    if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
      const tag = document.createElement('script');
      tag.src = 'https://www.youtube.com/iframe_api';
      tag.async = true;
      document.head.appendChild(tag);
    }
  });

  return ytApiPromise;
}

const MusicPlayer = forwardRef(function MusicPlayer(
  { isLightSurface = false, hideWidget = false, onPlayingChange },
  ref
) {
  const ytContainerRef = useRef(null);
  const ytPlayerRef = useRef(null);
  const localAudioRef = useRef(null);
  const fileInputRef = useRef(null);
  const userPausedRef = useRef(false);
  const userMutedRef = useRef(false);
  const isPlayingRef = useRef(false);
  const usingLocalRef = useRef(false);
  const volumeRef = useRef(65);

  const [isReady, setIsReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [needsUnmuteGesture, setNeedsUnmuteGesture] = useState(false);
  const [volume, setVolume] = useState(65);
  const [embedBlocked, setEmbedBlocked] = useState(false);
  const [localTrackName, setLocalTrackName] = useState('');
  const [showVolume, setShowVolume] = useState(false);

  const updatePlayingState = useCallback(
    (playing) => {
      isPlayingRef.current = playing;
      setIsPlaying(playing);
      onPlayingChange?.(playing);
    },
    [onPlayingChange]
  );

  const unmuteMusic = useCallback(() => {
    userMutedRef.current = false;
    setIsMuted(false);
    setNeedsUnmuteGesture(false);

    if (usingLocalRef.current && localAudioRef.current) {
      localAudioRef.current.muted = false;
      localAudioRef.current.volume = (volumeRef.current || 65) / 100;
      return;
    }

    const player = ytPlayerRef.current;
    if (player && typeof player.unMute === 'function') {
      try {
        player.unMute();
        player.setVolume(volumeRef.current || 65);
        if (!isPlayingRef.current && !userPausedRef.current) {
          player.playVideo();
        }
      } catch {
        // ignore
      }
    }
  }, []);

  const muteMusic = useCallback(() => {
    userMutedRef.current = true;
    setIsMuted(true);
    setNeedsUnmuteGesture(false);

    if (usingLocalRef.current && localAudioRef.current) {
      localAudioRef.current.muted = true;
      return;
    }

    const player = ytPlayerRef.current;
    if (player && typeof player.mute === 'function') {
      try {
        player.mute();
      } catch {
        // ignore
      }
    }
  }, []);

  const toggleMute = useCallback(() => {
    if (isMuted || needsUnmuteGesture) {
      unmuteMusic();
    } else {
      muteMusic();
    }
  }, [isMuted, needsUnmuteGesture, unmuteMusic, muteMusic]);

  const playMusic = useCallback(() => {
    userPausedRef.current = false;
    userMutedRef.current = false;
    setIsMuted(false);
    setNeedsUnmuteGesture(false);

    if (usingLocalRef.current && localAudioRef.current) {
      localAudioRef.current.muted = false;
      localAudioRef.current.volume = (volumeRef.current || 65) / 100;
      localAudioRef.current
        .play()
        .then(() => updatePlayingState(true))
        .catch(() => {});
      return;
    }

    const player = ytPlayerRef.current;
    if (player && typeof player.playVideo === 'function') {
      try {
        player.unMute();
        player.setVolume(volumeRef.current || 65);
        player.playVideo();
      } catch {
        // ignore player not ready
      }
    }
  }, [updatePlayingState]);

  const pauseMusic = useCallback(() => {
    userPausedRef.current = true;
    setNeedsUnmuteGesture(false);

    if (usingLocalRef.current && localAudioRef.current) {
      localAudioRef.current.pause();
      updatePlayingState(false);
      return;
    }

    const player = ytPlayerRef.current;
    if (player && typeof player.pauseVideo === 'function') {
      try {
        player.pauseVideo();
        updatePlayingState(false);
      } catch {
        // ignore
      }
    }
  }, [updatePlayingState]);

  const toggleMusic = useCallback(() => {
    if (isPlayingRef.current) {
      if (needsUnmuteGesture) {
        unmuteMusic();
      } else {
        pauseMusic();
      }
    } else {
      playMusic();
    }
  }, [needsUnmuteGesture, unmuteMusic, pauseMusic, playMusic]);

  useImperativeHandle(
    ref,
    () => ({
      play: playMusic,
      pause: pauseMusic,
      toggle: toggleMusic,
      mute: muteMusic,
      unmute: unmuteMusic,
      toggleMute,
    }),
    [playMusic, pauseMusic, toggleMusic, muteMusic, unmuteMusic, toggleMute]
  );

  // Initialize official YouTube IFrame Player with immediate autoplay
  useEffect(() => {
    let destroyed = false;
    let fallbackTimer = null;

    loadYouTubeAPI()
      .then((YT) => {
        if (destroyed || !ytContainerRef.current) return;

        const mountEl = document.createElement('div');
        ytContainerRef.current.innerHTML = '';
        ytContainerRef.current.appendChild(mountEl);

        const player = new YT.Player(mountEl, {
          height: '200',
          width: '200',
          videoId: YOUTUBE_VIDEO_ID,
          playerVars: {
            autoplay: 1,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            loop: 1,
            modestbranding: 1,
            playsinline: 1,
            playlist: YOUTUBE_VIDEO_ID,
            rel: 0,
            origin: window.location.origin,
          },
          events: {
            onReady: (event) => {
              if (destroyed) return;
              setIsReady(true);

              // Step 1: Try immediate unmuted autoplay
              try {
                event.target.unMute();
                event.target.setVolume(volumeRef.current);
                event.target.playVideo();
              } catch {
                // ignore
              }

              // Step 2: If browser policy blocked unmuted autoplay, immediately start muted
              // so the track runs seamlessly and unmutes on the very first scroll/click
              fallbackTimer = setTimeout(() => {
                if (destroyed || userPausedRef.current) return;
                try {
                  const st = event.target.getPlayerState?.();
                  if (st !== YT.PlayerState.PLAYING && st !== YT.PlayerState.BUFFERING) {
                    event.target.mute();
                    event.target.playVideo();
                    setIsMuted(true);
                    setNeedsUnmuteGesture(true);
                  }
                } catch {
                  // ignore
                }
              }, 850);
            },
            onStateChange: (event) => {
              if (destroyed) return;
              const state = event.data;
              if (state === YT.PlayerState.PLAYING) {
                setEmbedBlocked(false);
                updatePlayingState(true);
                try {
                  const currentlyMuted = event.target.isMuted?.();
                  if (!currentlyMuted) {
                    setIsMuted(false);
                    setNeedsUnmuteGesture(false);
                  }
                } catch {
                  // ignore
                }
              } else if (
                state === YT.PlayerState.PAUSED ||
                state === YT.PlayerState.CUED
              ) {
                updatePlayingState(false);
              } else if (state === YT.PlayerState.ENDED) {
                event.target.playVideo();
              }
            },
            onError: (event) => {
              if (destroyed) return;
              if (event.data === 101 || event.data === 150 || event.data === 100) {
                setEmbedBlocked(true);
                updatePlayingState(false);
              }
            },
          },
        });

        ytPlayerRef.current = player;
      })
      .catch(() => {
        if (!destroyed) setEmbedBlocked(true);
      });

    return () => {
      destroyed = true;
      if (fallbackTimer) clearTimeout(fallbackTimer);
      try {
        ytPlayerRef.current?.destroy?.();
      } catch {
        // ignore
      }
      ytPlayerRef.current = null;
    };
  }, [updatePlayingState]);

  // If browser forced muted autoplay, automatically unmute on very first gesture
  useEffect(() => {
    if (!isReady || embedBlocked) return;

    const unlockAudioOnFirstGesture = (e) => {
      if (e.target?.closest?.('[data-music-control="true"]')) return;
      if (userPausedRef.current || userMutedRef.current) return;
      unmuteMusic();
    };

    window.addEventListener('pointerdown', unlockAudioOnFirstGesture, {
      once: true,
      passive: true,
    });
    window.addEventListener('keydown', unlockAudioOnFirstGesture, {
      once: true,
      passive: true,
    });
    window.addEventListener('wheel', unlockAudioOnFirstGesture, {
      once: true,
      passive: true,
    });

    return () => {
      window.removeEventListener('pointerdown', unlockAudioOnFirstGesture);
      window.removeEventListener('keydown', unlockAudioOnFirstGesture);
      window.removeEventListener('wheel', unlockAudioOnFirstGesture);
    };
  }, [isReady, embedBlocked, unmuteMusic]);

  // Keep volume synced
  useEffect(() => {
    volumeRef.current = volume;
    if (volume === 0) {
      setIsMuted(true);
    } else if (!userMutedRef.current && !needsUnmuteGesture) {
      setIsMuted(false);
    }

    if (usingLocalRef.current && localAudioRef.current) {
      localAudioRef.current.volume = volume / 100;
      localAudioRef.current.muted = volume === 0;
      return;
    }
    const player = ytPlayerRef.current;
    if (player && typeof player.setVolume === 'function') {
      try {
        player.setVolume(volume);
        if (volume > 0 && !userMutedRef.current && !needsUnmuteGesture) {
          player.unMute();
        }
      } catch {
        // ignore
      }
    }
  }, [volume, needsUnmuteGesture]);

  // Optional local MP3 fallback if YouTube restricts embedding on user's network/region
  const handleLocalFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    usingLocalRef.current = true;
    setEmbedBlocked(false);
    setLocalTrackName(file.name.replace(/\.[^/.]+$/, ''));

    if (!localAudioRef.current) {
      const audio = new Audio();
      audio.loop = true;
      localAudioRef.current = audio;
    }
    localAudioRef.current.src = url;
    localAudioRef.current.volume = volume / 100;
    localAudioRef.current
      .play()
      .then(() => updatePlayingState(true))
      .catch(() => {});
  };

  useEffect(() => {
    return () => {
      if (localAudioRef.current) {
        localAudioRef.current.pause();
        localAudioRef.current = null;
      }
    };
  }, []);

  const surfaceClasses = isLightSurface
    ? 'border-[#141210]/15 bg-[#FAF8F4]/90 text-[#141210] shadow-[0_12px_36px_rgba(20,18,16,0.12)]'
    : 'border-[#E7C687]/30 bg-[#07080F]/75 text-[#F5F1EA] shadow-[0_12px_40px_rgba(0,0,0,0.5)]';

  const mutedText = isLightSurface ? 'text-[#6E675D]' : 'text-[#F5F1EA]/65';

  return (
    <>
      {/* Hidden (off-screen, non-zero size) official YouTube Player container */}
      <div
        ref={ytContainerRef}
        className="pointer-events-none fixed -bottom-80 -right-80 h-[200px] w-[200px] opacity-0"
        aria-hidden="true"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="audio/*"
        onChange={handleLocalFileChange}
        className="hidden"
      />

      {/* Sleek Floating Bottom-Left Music Controller */}
      <div
        data-music-control="true"
        onMouseEnter={() => setShowVolume(true)}
        onMouseLeave={() => setShowVolume(false)}
        className={`fixed bottom-5 left-5 z-45 flex items-center gap-3 rounded-full border px-3.5 py-2 backdrop-blur-xl transition-all duration-300 md:bottom-7 md:left-8 ${surfaceClasses} ${
          hideWidget ? 'pointer-events-none translate-y-4 opacity-0' : 'opacity-100'
        }`}
      >
        {!embedBlocked ? (
          <>
            <button
              type="button"
              onClick={toggleMusic}
              title={isPlaying && !needsUnmuteGesture ? 'Matikan / Jeda Musik' : 'Putar Musik'}
              aria-label={isPlaying && !needsUnmuteGesture ? 'Jeda Dancing Queen' : 'Putar Dancing Queen'}
              className={`relative flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-all ${
                isPlaying && !isMuted
                  ? 'bg-[#E7C687] text-[#141210] shadow-[0_0_20px_rgba(231,198,135,0.5)]'
                  : 'bg-[#E7C687]/20 text-[#E7C687] hover:bg-[#E7C687] hover:text-[#141210]'
              }`}
            >
              {(needsUnmuteGesture || (!isPlaying && isReady)) && (
                <span className="absolute inset-0 animate-ping rounded-full bg-[#E7C687]/35" />
              )}
              {isPlaying && !needsUnmuteGesture ? (
                <Pause className="relative h-3.5 w-3.5 fill-current" />
              ) : (
                <Play className="relative ml-0.5 h-3.5 w-3.5 fill-current" />
              )}
            </button>

            <div className="flex flex-col pr-0.5">
              <div className="flex items-center gap-2">
                <span className="max-w-[130px] truncate text-xs font-semibold tracking-[0.04em] sm:max-w-[165px]">
                  {localTrackName || 'Dancing Queen'}
                </span>
                {/* Animated equalizer bars when playing with sound */}
                {isPlaying && !isMuted && (
                  <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                    <span className="h-2 w-[2px] animate-bounce rounded-full bg-[#E7C687] [animation-duration:0.65s]" />
                    <span className="h-3 w-[2px] animate-bounce rounded-full bg-[#E7C687] [animation-delay:0.15s] [animation-duration:0.55s]" />
                    <span className="h-1.5 w-[2px] animate-bounce rounded-full bg-[#E7C687] [animation-delay:0.3s] [animation-duration:0.75s]" />
                  </span>
                )}
              </div>
              <span className={`text-[10px] tracking-[0.14em] uppercase ${mutedText}`}>
                {needsUnmuteGesture
                  ? 'Autoplay (Mute) · Klik / Scroll'
                  : isMuted
                    ? 'ABBA · Muted'
                    : isPlaying
                      ? localTrackName
                        ? 'Lokal Audio · Playing'
                        : 'ABBA · Now Playing'
                      : isReady
                        ? 'ABBA · Dijeda'
                        : 'Memulai Musik...'}
              </span>
            </div>

            {/* Always-visible Quick Mute / Unmute Button + Expandable Volume Slider */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMute}
                title={isMuted ? 'Nyalakan Suara (Unmute)' : 'Bisukan (Mute)'}
                aria-label={isMuted ? 'Unmute musik' : 'Mute musik'}
                className={`flex h-7 w-7 items-center justify-center rounded-full border border-current/15 transition-all hover:border-[#E7C687] ${
                  isMuted ? 'opacity-65' : 'text-[#E7C687]'
                }`}
              >
                {isMuted || volume === 0 ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>

              <div
                className={`hidden items-center overflow-hidden transition-all duration-300 sm:flex ${
                  showVolume ? 'w-18 opacity-100' : 'w-0 opacity-0'
                }`}
              >
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const nextVol = Number(e.target.value);
                    setVolume(nextVol);
                    if (nextVol > 0 && (isMuted || needsUnmuteGesture)) {
                      unmuteMusic();
                    }
                  }}
                  aria-label="Volume musik"
                  className="h-1 w-16 cursor-pointer accent-[#E7C687]"
                />
              </div>
            </div>

            <a
              href={YOUTUBE_URL}
              target="_blank"
              rel="noreferrer"
              title="Buka Dancing Queen di YouTube"
              className={`hidden h-7 w-7 items-center justify-center rounded-full border border-current/15 opacity-60 transition-opacity hover:opacity-100 sm:flex`}
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          </>
        ) : (
          /* Graceful fallback if YouTube copyright blocks embedding on user's network */
          <div className="flex items-center gap-2.5 px-1">
            <Music className="h-4 w-4 text-[#E7C687]" />
            <div className="flex flex-col">
              <span className="text-[11px] font-semibold">Dancing Queen (Embed Dibatasi YT)</span>
              <span className={`text-[10px] ${mutedText}`}>
                Pilih file MP3 lokal atau buka YouTube
              </span>
            </div>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1 rounded-full bg-[#E7C687] px-3 py-1 text-[10px] font-bold tracking-[0.1em] text-[#141210] uppercase hover:bg-[#F3D9A6]"
            >
              <Upload className="h-3 w-3" />
              <span>MP3</span>
            </button>
            <a
              href={YOUTUBE_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-current/20 px-2.5 py-1 text-[10px] font-medium uppercase hover:border-[#E7C687]"
            >
              <ExternalLink className="h-3 w-3" />
              <span>YT</span>
            </a>
          </div>
        )}
      </div>
    </>
  );
});

export default MusicPlayer;
